import express from 'express';
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  toggleFeaturedProject,
  deleteProject,
  reorderProjects,
} from '../controllers/projectController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';
import { uploadProjectImage } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', getProjects);
router.patch('/reorder', protectAdmin, reorderProjects);
router.get('/:id', getProjectById);
router.post('/', protectAdmin, uploadProjectImage.single('image'), createProject);
router.put('/:id', protectAdmin, uploadProjectImage.single('image'), updateProject);
router.patch('/:id/featured', protectAdmin, toggleFeaturedProject);
router.delete('/:id', protectAdmin, deleteProject);

export default router;
