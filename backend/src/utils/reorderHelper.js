import mongoose from 'mongoose';
import { logAuditEvent } from './auditLogger.js';

export const createReorderHandler = (Model, entityName) => async (req, res, next) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'orderedIds must be a non-empty array',
      });
    }

    const uniqueIds = [...new Set(orderedIds.map((id) => String(id).trim()).filter(Boolean))];
    if (uniqueIds.length !== orderedIds.length) {
      return res.status(400).json({
        success: false,
        message: 'orderedIds contains duplicate or empty values',
      });
    }

    if (uniqueIds.some((id) => !mongoose.Types.ObjectId.isValid(id))) {
      return res.status(400).json({
        success: false,
        message: 'orderedIds contains an invalid identifier',
      });
    }

    const operations = uniqueIds.map((id, idx) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { order: idx + 1 } },
      },
    }));

    await Model.bulkWrite(operations);
    await logAuditEvent(req, {
      action: 'reorder',
      entity: entityName,
      summary: `Reordered ${uniqueIds.length} ${entityName} item(s)`,
    });

    res.json({ success: true, message: `${entityName} order updated` });
  } catch (error) {
    next(error);
  }
};
