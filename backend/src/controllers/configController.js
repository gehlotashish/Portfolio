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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, '../../uploads');

export const getOrCreateConfig = async () => {
  let config = await SiteConfig.findOne({ key: 'primary' });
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

export const getPublicConfig = async (req, res, next) => {
  try {
    const [config, projectCount, skillCount] = await Promise.all([
      getOrCreateConfig(),
      Project.countDocuments(),
      Skill.countDocuments(),
    ]);

    res.json({
      success: true,
      data: {
        email: config.email || process.env.CONTACT_EMAIL || '',
        phone: config.phone || process.env.CONTACT_PHONE || '',
        location: config.location || 'Indore, Madhya Pradesh, India',
        githubUrl: config.githubUrl || process.env.GITHUB_URL || '',
        linkedinUrl: config.linkedinUrl || process.env.LINKEDIN_URL || '',
        yearsOfLearning: config.yearsOfLearning || process.env.YEARS_OF_LEARNING || '',
        internshipExperience: config.internshipExperience || '5 Months',
        projectsCount: config.projectsCountOverride || String(projectCount),
        technologiesCount: config.technologiesCountOverride || String(skillCount),
        cvUrl: config.cvUrl || '',
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateConfig = async (req, res, next) => {
  try {
    const config = await getOrCreateConfig();
    const editableFields = [
      'email',
      'phone',
      'location',
      'githubUrl',
      'linkedinUrl',
      'yearsOfLearning',
      'internshipExperience',
      'projectsCountOverride',
      'technologiesCountOverride',
      'cvUrl',
    ];

    editableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        config[field] = String(req.body[field]).trim();
      }
    });

    if (req.file) {
      const prevCvUrl = config.cvUrl;
      config.cvUrl = `/uploads/${req.file.filename}`;
      if (prevCvUrl && prevCvUrl !== config.cvUrl) {
        removeLocalUploadIfManaged(prevCvUrl);
      }
    }

    await config.save();
    res.json({ success: true, data: config });
  } catch (error) {
    next(error);
  }
};

export const downloadCv = async (req, res, next) => {
  try {
    const config = await getOrCreateConfig();

    if (config.cvUrl && config.cvUrl.startsWith('/uploads/')) {
      const filePath = path.join(uploadsDir, path.basename(config.cvUrl));
      if (fs.existsSync(filePath)) {
        return res.download(filePath, 'Ashish_Gehlot_CV.pdf');
      }
    }

    const [projects, skills, experiences, educations] = await Promise.all([
      Project.find().sort({ featured: -1, order: 1 }),
      Skill.find().sort({ order: 1 }),
      Experience.find().sort({ order: 1 }),
      Education.find().sort({ order: 1 }),
    ]);

    buildCvPdfStream(res, { config, projects, skills, experiences, educations });
  } catch (error) {
    next(error);
  }
};
