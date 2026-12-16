import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    actorEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    action: {
      type: String,
      required: true,
      enum: [
        'login',
        'password_update',
        'create',
        'update',
        'delete',
        'reorder',
        'toggle_featured',
        'settings_update',
      ],
    },
    entity: {
      type: String,
      required: true,
      enum: ['Admin', 'Project', 'Skill', 'Experience', 'Education', 'ContactMessage', 'SiteConfig'],
    },
    entityId: {
      type: String,
      default: '',
    },
    summary: {
      type: String,
      required: true,
      trim: true,
      maxlength: 240,
    },
    ipAddress: {
      type: String,
      default: '',
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);
export default AuditLog;
