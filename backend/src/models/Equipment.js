const mongoose = require('mongoose');

const equipmentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  equipmentType: {
    type: String,
    required: true,
    enum: ['TRACTOR', 'HARVESTER', 'ROTAVATOR', 'CULTIVATOR', 'SEEDER', 'SPRAYER', 'DRONE', 'OTHER']
  },
  modelNumber: { type: String, default: '' },
  specifications: { type: String, default: '' }, // HP, capacity, working width, etc.
  ratePerHpOrHour: { type: String, required: true }, // e.g. "₹800/hour", "₹1200/acre"
  isAvailable: { type: Boolean, default: true },
  imageUrl: { type: String, default: '' },
  providerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  operatingDistrict: { type: String, required: true },
  approvedByAdmin: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Equipment', equipmentSchema);
