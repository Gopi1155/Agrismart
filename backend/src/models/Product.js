const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: {
    type: String,
    required: true,
    enum: ['FERTILIZER', 'SEED', 'PESTICIDE', 'CROP_PROTECTION', 'FARMING_TOOL', 'IRRIGATION', 'OTHER']
  },
  brand: { type: String, required: true },
  description: { type: String, default: '' },
  suitableCrops: [String],
  packSize: { type: String, required: true }, // e.g. "50 kg bag", "1 Litre"
  price: { type: Number, required: true },
  isAvailable: { type: Boolean, default: true },
  imageUrl: { type: String, default: '' },
  shopId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // Owner Agri Shop
  approvedByAdmin: { type: Boolean, default: true },
  stockCount: { type: Number, default: 100 }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
