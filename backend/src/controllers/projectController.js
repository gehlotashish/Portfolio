import Project from '../models/Project.js';
import { removeLocalUploadIfManaged } from '../utils/fileCleanup.js';
import { parseNonNegativeOrder, pickAllowedFields, sanitizeUrlField } from '../utils/validation.js';
import { logAuditEvent } from '../utils/auditLogger.js';
import { createReorderHandler } from '../utils/reorderHelper.js';

const PROJECT_ALLOWED_FIELDS = [
  'title',
  'category',
  'description',
  'technologies',
  'features',
  'imageUrl',
  'videoUrl',
  'liveUrl',
  'githubUrl',
  'featured',
  'order',
];

const parseListField = (value) => {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return [];
};

const getUploadedImageUrl = (file) => {
  if (!file) return '';
  if (file.buffer) {
    return `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
  }
  return `/uploads/${file.filename}`;
};

export const getProjects = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.featured === 'true') {
      filter.featured = true;
    }
    const projects = await Project.find(filter).sort({ featured: -1, order: 1, createdAt: -1 });
    res.json({ success: true, data: projects });
  } catch (error) {
    next(error);
  }
};

export const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }
    res.json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
};

export const createProject = async (req, res, next) => {
  try {
    const payload = {
      title: req.body.title,
      category: req.body.category,
      description: req.body.description,
      technologies: parseListField(req.body.technologies),
      features: parseListField(req.body.features),
      imageUrl: req.file
        ? getUploadedImageUrl(req.file)
        : sanitizeUrlField(req.body.imageUrl, {
            fieldName: 'Image URL',
            allowRelativeMedia: true,
            allowDataImage: true,
          }),
      videoUrl: sanitizeUrlField(req.body.videoUrl, {
        fieldName: 'Video URL',
        allowRelativeMedia: true,
      }),
      liveUrl: sanitizeUrlField(req.body.liveUrl, { fieldName: 'Live Demo URL' }),
      githubUrl: sanitizeUrlField(req.body.githubUrl, { fieldName: 'GitHub URL' }),
      featured: req.body.featured === true || req.body.featured === 'true',
      order: parseNonNegativeOrder(req.body.order),
    };

    const project = await Project.create(payload);
    await logAuditEvent(req, {
      action: 'create',
      entity: 'Project',
      entityId: project._id,
      summary: `Created project: ${project.title}`,
    });
    res.status(201).json({ success: true, data: project });
  } catch (error) {
    if (req.file?.filename) {
      removeLocalUploadIfManaged(`/uploads/${req.file.filename}`);
    }
    next(error);
  }
};

export const updateProject = async (req, res, next) => {
  try {
    const existing = await Project.findById(req.params.id);
    if (!existing) {
      if (req.file?.filename) {
        removeLocalUploadIfManaged(`/uploads/${req.file.filename}`);
      }
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const updates = pickAllowedFields(req.body, PROJECT_ALLOWED_FIELDS);
    if (req.body.technologies !== undefined) {
      updates.technologies = parseListField(req.body.technologies);
    }
    if (req.body.features !== undefined) {
      updates.features = parseListField(req.body.features);
    }
    if (req.body.featured !== undefined) {
      updates.featured = req.body.featured === true || req.body.featured === 'true';
    }
    if (req.body.order !== undefined) {
      updates.order = parseNonNegativeOrder(req.body.order);
    }
    if (req.body.liveUrl !== undefined) {
      updates.liveUrl = sanitizeUrlField(req.body.liveUrl, { fieldName: 'Live Demo URL' });
    }
    if (req.body.videoUrl !== undefined) {
      updates.videoUrl = sanitizeUrlField(req.body.videoUrl, {
        fieldName: 'Video URL',
        allowRelativeMedia: true,
      });
    }
    if (req.body.githubUrl !== undefined) {
      updates.githubUrl = sanitizeUrlField(req.body.githubUrl, { fieldName: 'GitHub URL' });
    }
    if (req.file) {
      updates.imageUrl = getUploadedImageUrl(req.file);
    } else if (req.body.imageUrl !== undefined) {
      updates.imageUrl = sanitizeUrlField(req.body.imageUrl, {
        fieldName: 'Image URL',
        allowRelativeMedia: true,
        allowDataImage: true,
      });
    }

    const project = await Project.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (
      existing.imageUrl &&
      updates.imageUrl !== undefined &&
      existing.imageUrl !== updates.imageUrl
    ) {
      removeLocalUploadIfManaged(existing.imageUrl);
    }

    await logAuditEvent(req, {
      action: 'update',
      entity: 'Project',
      entityId: project._id,
      summary: `Updated project: ${project.title}`,
    });

    res.json({ success: true, data: project });
  } catch (error) {
    if (req.file?.filename) {
      removeLocalUploadIfManaged(`/uploads/${req.file.filename}`);
    }
    next(error);
  }
};

export const toggleFeaturedProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }
    project.featured = !project.featured;
    await project.save();
    await logAuditEvent(req, {
      action: 'toggle_featured',
      entity: 'Project',
      entityId: project._id,
      summary: `${project.featured ? 'Featured' : 'Unfeatured'} project: ${project.title}`,
    });
    res.json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }
    removeLocalUploadIfManaged(project.imageUrl);
    await logAuditEvent(req, {
      action: 'delete',
      entity: 'Project',
      entityId: project._id,
      summary: `Deleted project: ${project.title}`,
    });
    res.json({ success: true, message: 'Project deleted' });
  } catch (error) {
    next(error);
  }
};

export const reorderProjects = createReorderHandler(Project, 'Project');
