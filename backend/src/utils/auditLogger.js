import AuditLog from '../models/AuditLog.js';

export const logAuditEvent = async (
  req,
  { action, entity, entityId = '', summary, actorEmail = '' }
) => {
  try {
    const resolvedEmail =
      actorEmail || req?.admin?.email || req?.body?.email || 'system@portfolio';
    await AuditLog.create({
      actorEmail: String(resolvedEmail).toLowerCase().trim(),
      action,
      entity,
      entityId: entityId ? String(entityId) : '',
      summary: String(summary || `${action} ${entity}`).slice(0, 240),
      ipAddress: req?.ip || '',
    });
  } catch (err) {
    console.warn('Audit log write skipped:', err.message);
  }
};
