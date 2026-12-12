const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: {
    type: String,
    required: true,
    enum: [
      'SOIL_TESTING',
      'DRONE_SPRAYING',
      'CROP_SPRAYING',
      'PEST_CONTROL',
      'IRRIGATION_SETUP',
      'HARVESTING_ASSISTANCE',
      'FARM_LABOR',
      'EQUIPMENT_REPAIR',
      'FARM_MAINTENANCE',
      'AGRICULTURAL_TECHNICAL_ADVICE',
      'OTHER'
    ]
  },
  description: { type: String, required: true },
  estimatedPrice: { type: String, required: true }, // e.g. "₹500 / sample", "₹400 / acre"
  providerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  operatingDistrict: { type: String, required: true },
  isAvailable: { type: Boolean, default: true },
  imageUrl: { type: String, default: '' },
  approvedByAdmin: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);
