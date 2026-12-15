import Experience from '../models/Experience.js';
import { createCrudHandlers } from '../utils/crudFactory.js';

const handlers = createCrudHandlers(
  Experience,
  'Experience',
  { order: 1, createdAt: -1 },
  ['company', 'position', 'duration', 'location', 'description', 'responsibilities', 'technologies', 'order']
);

export const getExperiences = handlers.getAll;
export const createExperience = handlers.create;
export const updateExperience = handlers.update;
export const deleteExperience = handlers.remove;
