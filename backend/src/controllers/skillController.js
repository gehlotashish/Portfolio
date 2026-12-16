import Skill from '../models/Skill.js';
import { createCrudHandlers } from '../utils/crudFactory.js';
import { createReorderHandler } from '../utils/reorderHelper.js';

const handlers = createCrudHandlers(
  Skill,
  'Skill',
  { order: 1, createdAt: 1 },
  ['name', 'category', 'iconKey', 'accentColor', 'order']
);

export const getSkills = handlers.getAll;
export const createSkill = handlers.create;
export const updateSkill = handlers.update;
export const deleteSkill = handlers.remove;
export const reorderSkills = createReorderHandler(Skill, 'Skill');
