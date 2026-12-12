const mongoose = require('mongoose');

const districtServiceSchema = new mongoose.Schema({
  district: { type: String, required: true, unique: true },
  state: { type: String, required: true },
  serviceNumber: { type: String, required: true },
  operatingHours: { type: String, default: '8:00 AM - 8:00 PM (Mon-Sat)' },
  serviceTeamLead: { type: String, default: 'AgriSmart District Coordinator' },
  email: { type: String, default: '' },
  officeAddress: { type: String, default: '' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('DistrictService', districtServiceSchema);
