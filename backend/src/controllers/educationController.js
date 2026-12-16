import Education from '../models/Education.js';
import { createCrudHandlers } from '../utils/crudFactory.js';
import { createReorderHandler } from '../utils/reorderHelper.js';

const handlers = createCrudHandlers(
  Education,
  'Education',
  { order: 1, createdAt: 1 },
  ['degree', 'institution', 'university', 'passingYear', 'duration', 'score', 'description', 'order']
);

export const getEducations = async (req, res, next) => {
  try {
    const items = await Education.find().sort({ order: 1, createdAt: 1 }).lean();
    const enriched = items.map((item) => {
      if (/b\.?\s*tech|bachelor/i.test(item.degree || '')) {
        return {
          ...item,
          institution: item.institution || process.env.COLLEGE_NAME || '',
          university: item.university || process.env.UNIVERSITY_NAME || '',
          passingYear: item.passingYear || process.env.PASSING_YEAR || '',
        };
      }
      return item;
    });
    res.json({ success: true, data: enriched });
  } catch (error) {
    next(error);
  }
};

export const createEducation = handlers.create;
export const updateEducation = handlers.update;
export const deleteEducation = handlers.remove;
export const reorderEducations = createReorderHandler(Education, 'Education');
