import { pickAllowedFields, parseNonNegativeOrder } from './validation.js';

export const createCrudHandlers = (
  Model,
  resourceName,
  defaultSort = { order: 1, createdAt: -1 },
  allowedFields = null
) => {
  const preparePayload = (body = {}) => {
    const payload = allowedFields ? pickAllowedFields(body, allowedFields) : { ...body };
    if (payload.order !== undefined) {
      payload.order = parseNonNegativeOrder(payload.order);
    }
    return payload;
  };

  return {
    getAll: async (req, res, next) => {
      try {
        const items = await Model.find().sort(defaultSort);
        res.json({ success: true, data: items });
      } catch (error) {
        next(error);
      }
    },

    create: async (req, res, next) => {
      try {
        const item = await Model.create(preparePayload(req.body));
        res.status(201).json({ success: true, data: item });
      } catch (error) {
        next(error);
      }
    },

    update: async (req, res, next) => {
      try {
        const item = await Model.findByIdAndUpdate(req.params.id, preparePayload(req.body), {
          new: true,
          runValidators: true,
        });
        if (!item) {
          return res.status(404).json({ success: false, message: `${resourceName} not found` });
        }
        res.json({ success: true, data: item });
      } catch (error) {
        next(error);
      }
    },

    remove: async (req, res, next) => {
      try {
        const item = await Model.findByIdAndDelete(req.params.id);
        if (!item) {
          return res.status(404).json({ success: false, message: `${resourceName} not found` });
        }
        res.json({ success: true, message: `${resourceName} deleted` });
      } catch (error) {
        next(error);
      }
    },
  };
};
