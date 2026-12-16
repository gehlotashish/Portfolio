import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import SiteConfig from '../models/SiteConfig.js';
import Project from '../models/Project.js';
import Skill from '../models/Skill.js';
import Experience from '../models/Experience.js';
import Education from '../models/Education.js';
import { buildCvPdfStream } from '../services/cvService.js';
import { removeLocalUploadIfManaged } from '../utils/fileCleanup.js';
import { sanitizeUrlField } from '../utils/validation.js';
import { logAuditEvent } from '../utils/auditLogger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, '../../uploads');

const isValidPdfFile = (file) => {
  if (!file) return false;
  if (file.buffer) {
    return file.buffer.subarray(0, 5).toString('utf8') === '%PDF-';
  }
  const fd = fs.openSync(file.path, 'r');
  try {
    const header = Buffer.alloc(5);
    fs.readSync(fd, header, 0, 5, 0);
    return header.toString('utf8') === '%PDF-';
  } finally {
    fs.closeSync(fd);
  }
};

export const getOrCreateConfig = async ({ includeCvData = false } = {}) => {
  const query = SiteConfig.findOne({ key: 'primary' });
  if (includeCvData) {
    query.select('+cvData');
  }
  let config = await query;
  if (!config) {
    config = await SiteConfig.create({
      key: 'primary',
      email: process.env.CONTACT_EMAIL || '',
      phone: process.env.CONTACT_PHONE || '',
      location: 'Indore, Madhya Pradesh, India',
      githubUrl: process.env.GITHUB_URL || '',
      linkedinUrl: process.env.LINKEDIN_URL || '',
      yearsOfLearning: process.env.YEARS_OF_LEARNING || '',
      internshipExperience: '5 Months',
    });
  }
  return config;
};

const mergeConfigWithEnv = (config = {}) => ({
  email: config.email || process.env.CONTACT_EMAIL || '',
  phone: config.phone || process.env.CONTACT_PHONE || '',
  location: config.location || 'Indore, Madhya Pradesh, India',
  githubUrl: config.githubUrl || process.env.GITHUB_URL || '',
  linkedinUrl: config.linkedinUrl || process.env.LINKEDIN_URL || '',
  portfolioUrl: config.portfolioUrl || 'https://portfolio-frontend-zeta-jet.vercel.app',
  yearsOfLearning: config.yearsOfLearning || process.env.YEARS_OF_LEARNING || '',
  internshipExperience: config.internshipExperience || '5 Months',
  projectsCountOverride: config.projectsCountOverride || '',
  technologiesCountOverride: config.technologiesCountOverride || '',
  cvUrl: config.cvUrl || '',
  hasCustomCv: Boolean(config.cvUrl),
  resumeSummary: config.resumeSummary || '',
  resumeCertificationsText: config.resumeCertificationsText || '',
  resumeHobbiesText: config.resumeHobbiesText || '',
});

export const getPublicConfig = async (req, res, next) => {
  try {
    const [config, projectCount, skillCount] = await Promise.all([
      getOrCreateConfig(),
      Project.countDocuments(),
      Skill.countDocuments(),
    ]);

    const resolved = mergeConfigWithEnv(config);

    res.json({
      success: true,
      data: {
        email: resolved.email,
        phone: resolved.phone,
        location: resolved.location,
        githubUrl: resolved.githubUrl,
        linkedinUrl: resolved.linkedinUrl,
        portfolioUrl: resolved.portfolioUrl,
        yearsOfLearning: resolved.yearsOfLearning,
        internshipExperience: resolved.internshipExperience,
        projectsCount: resolved.projectsCountOverride || String(projectCount),
        technologiesCount: resolved.technologiesCountOverride || String(skillCount),
        cvUrl: resolved.cvUrl,
        hasCustomCv: resolved.hasCustomCv,
        resumeSummary: resolved.resumeSummary,
        resumeCertificationsText: resolved.resumeCertificationsText,
        resumeHobbiesText: resolved.resumeHobbiesText,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateConfig = async (req, res, next) => {
  try {
    const config = await getOrCreateConfig({ includeCvData: true });
    const urlFields = new Set(['githubUrl', 'linkedinUrl', 'portfolioUrl']);
    const editableFields = [
      'email',
      'phone',
      'location',
      'githubUrl',
      'linkedinUrl',
      'portfolioUrl',
      'yearsOfLearning',
      'internshipExperience',
      'projectsCountOverride',
      'technologiesCountOverride',
      'resumeSummary',
      'resumeCertificationsText',
      'resumeHobbiesText',
    ];

    editableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        const val = String(req.body[field]).trim();
        config[field] = urlFields.has(field)
          ? sanitizeUrlField(val, { fieldName: field })
          : val;
      }
    });

    if (req.body.clearCv === true || req.body.clearCv === 'true') {
      removeLocalUploadIfManaged(config.cvUrl);
      config.cvUrl = '';
      config.cvData = '';
    }

    if (req.file) {
      if (!isValidPdfFile(req.file)) {
        if (req.file.filename) {
          removeLocalUploadIfManaged(`/uploads/${req.file.filename}`);
        }
        const err = new Error('Uploaded CV must be a valid PDF file');
        err.statusCode = 400;
        throw err;
      }

      const prevCvUrl = config.cvUrl;
      if (req.file.buffer) {
        config.cvData = req.file.buffer.toString('base64');
        config.cvUrl = '/api/config/cv';
      } else {
        config.cvData = '';
        config.cvUrl = `/uploads/${req.file.filename}`;
      }
      if (prevCvUrl && prevCvUrl !== config.cvUrl) {
        removeLocalUploadIfManaged(prevCvUrl);
      }
    }

    await config.save();
    await logAuditEvent(req, {
      action: 'settings_update',
      entity: 'SiteConfig',
      entityId: config._id,
      summary: req.file
        ? 'Updated portfolio settings & custom CV PDF'
        : req.body.clearCv === true || req.body.clearCv === 'true'
          ? 'Updated settings & removed custom CV'
          : 'Updated portfolio profile & resume settings',
    });
    const safeConfig = config.toObject();
    delete safeConfig.cvData;
    safeConfig.hasCustomCv = Boolean(safeConfig.cvUrl);
    res.json({ success: true, data: safeConfig });
  } catch (error) {
    if (req.file?.filename) {
      removeLocalUploadIfManaged(`/uploads/${req.file.filename}`);
    }
    next(error);
  }
};

export const downloadCv = async (req, res, next) => {
  try {
    const config = await getOrCreateConfig({ includeCvData: true });
    const inline = req.query.inline === '1' || req.query.inline === 'true';
    const forceGenerated = req.query.source === 'generated';
    const disposition = inline ? 'inline' : 'attachment';
    res.setHeader('Cache-Control', 'no-store');

    if (!forceGenerated && config.cvData) {
      const pdfBuffer = Buffer.from(config.cvData, 'base64');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `${disposition}; filename="Ashish_Gehlot_CV.pdf"`);
      return res.send(pdfBuffer);
    }

    if (!forceGenerated && config.cvUrl && config.cvUrl.startsWith('/uploads/')) {
      const filePath = path.join(uploadsDir, path.basename(config.cvUrl));
      if (fs.existsSync(filePath)) {
        if (inline) {
          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader('Content-Disposition', 'inline; filename="Ashish_Gehlot_CV.pdf"');
          return res.sendFile(filePath);
        }
        return res.download(filePath, 'Ashish_Gehlot_CV.pdf');
      }
    }

    const [projects, skills, experiences, rawEducations] = await Promise.all([
      Project.find().sort({ featured: -1, order: 1 }).lean(),
      Skill.find().sort({ order: 1 }).lean(),
      Experience.find().sort({ order: 1 }).lean(),
      Education.find().sort({ order: 1, createdAt: 1 }).lean(),
    ]);

    const educations = rawEducations.map((item) =>
      /b\.?\s*tech|bachelor/i.test(item.degree || '')
        ? {
            ...item,
            institution: item.institution || process.env.COLLEGE_NAME || '',
            university: item.university || process.env.UNIVERSITY_NAME || '',
            passingYear: item.passingYear || process.env.PASSING_YEAR || '',
          }
        : item
    );

    await buildCvPdfStream(
      res,
      {
        config: mergeConfigWithEnv(config),
        projects,
        skills,
        experiences,
        educations,
      },
      { inline }
    );
  } catch (error) {
    next(error);
  }
};
