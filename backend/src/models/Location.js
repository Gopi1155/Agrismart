const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
  state: { type: String, required: true },
  district: { type: String, required: true },
  mandal: { type: String, required: true },
  village: { type: String, required: true },
  pincode: { type: String, default: '' }
}, { timestamps: true });

locationSchema.index({ state: 1, district: 1, mandal: 1, village: 1 }, { unique: true });

module.exports = mongoose.model('Location', locationSchema);
