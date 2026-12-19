const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    required: true,
    enum: [
      'FARMER',
      'CONSUMER',
      'AGRI_SHOP',
      'EQUIPMENT_PROVIDER',
      'SERVICE_PROVIDER',
      'DELIVERY_PARTNER',
      'AQUACULTURE_PROVIDER',
      'AQUACULTURE',
      'ADMIN',
      'SUPER_ADMIN'
    ]
  },
  verificationStatus: {
    type: String,
    enum: ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'],
    default: 'PENDING'
  },
  rejectionReason: {
    type: String,
    default: ''
  },
  verificationDoc: {
    type: String,
    default: ''
  },
  state: { type: String, required: true },
  district: { type: String, required: true },
  mandal: { type: String, default: '' },
  village: { type: String, default: '' },
  address: { type: String, default: '' },
  landArea: { type: Number, default: 0 },
  passbookNumber: { type: String, default: '' },
  shopName: { type: String, default: '' },
  licenseNumber: { type: String, default: '' },
  businessName: { type: String, default: '' },
  vehicleType: { type: String, default: '' },
  vehicleNumber: { type: String, default: '' },
  drivingLicenseNumber: { type: String, default: '' },
  isDistrictAdmin: { type: Boolean, default: false },
  managedDistrict: { type: String, default: '' },
  whatsappNumber: { type: String, default: '', trim: true },
  whatsappOptIn: { type: Boolean, default: true },
  whatsappServices: { type: [String], default: [] },
  dailyUpdatesSubscribed: { type: Boolean, default: false },
  dailyMandiSubscribed: { type: Boolean, default: false },
  dailyMandiPromptPending: { type: Boolean, default: false },
  lastDailyMandiSentDate: { type: String, default: '' },
  lastDailyDigestDate: { type: String, default: '' },
  lastInactivityReminderDate: { type: String, default: '' },
  lastWhatsAppInboundAt: { type: Date, default: null },
  lastLoginAt: { type: Date, default: Date.now },
  preferredLanguage: { type: String, default: 'en' },
  avatarUrl: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true, bufferCommands: false });

module.exports = mongoose.model('User', userSchema);
