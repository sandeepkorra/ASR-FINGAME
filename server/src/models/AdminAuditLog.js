import mongoose from 'mongoose';

const adminAuditLogSchema = new mongoose.Schema(
  {
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      immutable: true,
      index: true,
    },
    action: {
      type: String,
      enum: ['user.status.updated', 'user.role.updated', 'scenario.status.updated'],
      required: true,
      immutable: true,
      index: true,
    },
    targetType: {
      type: String,
      enum: ['user', 'scenario'],
      required: true,
      immutable: true,
      index: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      immutable: true,
      index: true,
    },
    changes: {
      field: { type: String, required: true, immutable: true },
      from: { type: String, required: true, immutable: true },
      to: { type: String, required: true, immutable: true },
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

adminAuditLogSchema.index({ createdAt: -1 });

const AdminAuditLog = mongoose.model('AdminAuditLog', adminAuditLogSchema);
export default AdminAuditLog;
