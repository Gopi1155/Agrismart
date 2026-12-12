const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.Mixed, required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: {
    type: String,
    enum: [
      'REGISTRATION',
      'VERIFICATION',
      'REQUEST_UPDATE',
      'PROVIDER_ASSIGNED',
      'DELIVERY_UPDATE',
      'PAYMENT',
      'WEATHER_ALERT',
      'AGRICULTURAL_ADVISORY',
      'ADMIN_MESSAGE'
    ],
    default: 'REQUEST_UPDATE'
  },
  isRead: { type: Boolean, default: false },
  link: { type: String, default: '' }
}, { timestamps: true, bufferCommands: false });

const auditLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.Mixed },
  userRole: { type: String, default: 'SYSTEM' },
  action: { type: String, required: true }, // e.g. "USER_VERIFIED", "REQUEST_ASSIGNED", "STATUS_UPDATED"
  entity: { type: String, required: true }, // e.g. "User", "Request", "Product"
  entityId: { type: String, default: '' },
  metadata: { type: Object, default: {} },
  ipAddress: { type: String, default: '' }
}, { timestamps: true, bufferCommands: false });

module.exports = {
  Notification: mongoose.model('Notification', notificationSchema),
  AuditLog: mongoose.model('AuditLog', auditLogSchema)
};
