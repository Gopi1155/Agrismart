const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema({
  status: { type: String, required: true },
  updatedBy: { type: mongoose.Schema.Types.Mixed },
  updatedByName: { type: String, default: 'AgriSmart Service Team' },
  note: { type: String, default: '' },
  timestamp: { type: Date, default: Date.now }
}, { _id: false, bufferCommands: false });

const requestSchema = new mongoose.Schema({
  requestId: { type: String, required: true, unique: true },
  requesterId: { type: mongoose.Schema.Types.Mixed, required: true },
  requesterName: { type: String, required: true },
  requesterPhone: { type: String, required: true },
  requesterRole: { type: String, required: true },
  
  requestType: {
    type: String,
    required: true,
    enum: ['FERTILIZER', 'EQUIPMENT_RENTAL', 'SERVICE_BOOKING', 'CROP_SELLING', 'CONSUMER_PURCHASE', 'INPUT_PURCHASE', 'CROP_SALE']
  },

  // Cart / Items details for Fertilizers or Consumer Purchases
  items: [{
    productId: { type: mongoose.Schema.Types.Mixed },
    title: String,
    category: String,
    brand: String,
    quantity: Number,
    packSize: String,
    unitPrice: Number
  }],

  // Equipment request specific details
  equipmentDetails: {
    equipmentId: { type: mongoose.Schema.Types.Mixed },
    name: String,
    equipmentType: String,
    startDate: Date,
    durationHours: Number,
    landAreaAcres: Number,
    requirementNotes: String
  },

  // Service request specific details
  serviceDetails: {
    serviceId: { type: mongoose.Schema.Types.Mixed },
    title: String,
    category: String,
    preferredDate: Date,
    landAreaAcres: Number,
    notes: String
  },

  // Crop selling details
  cropDetails: {
    cropName: String,
    quantity: Number,
    unit: String, // Quintal, Ton, Bag
    grade: String, // Grade A, Grade B
    expectedPrice: Number,
    harvestDate: Date,
    photos: [String],
    notes: String
  },

  location: {
    village: String,
    mandal: String,
    district: { type: String, required: true },
    state: String,
    address: String
  },

  assignedTeamMemberId: { type: mongoose.Schema.Types.Mixed },
  assignedTeamMemberName: { type: String, default: '' },
  
  assignedProviderId: { type: mongoose.Schema.Types.Mixed },
  assignedProviderName: { type: String, default: '' },

  assignedDeliveryPartnerId: { type: mongoose.Schema.Types.Mixed },
  assignedDeliveryPartnerName: { type: String, default: '' },

  status: {
    type: String,
    enum: [
      'REQUESTED',
      'UNDER_REVIEW',
      'PROCESSING',
      'SHOP_CONTACTED',
      'AVAILABILITY_CONFIRMED',
      'PRICE_CONFIRMED',
      'PAYMENT_PENDING',
      'PAYMENT_CONFIRMED',
      'DELIVERY_ASSIGNED',
      'OUT_FOR_DELIVERY',
      'DELIVERED',
      'COMPLETED',
      'CANCELLED'
    ],
    default: 'REQUESTED'
  },

  paymentStatus: {
    type: String,
    enum: ['PENDING', 'PAYMENT_INITIATED', 'PAID', 'FAILED', 'OFFLINE_PAYMENT', 'REFUNDED'],
    default: 'PENDING'
  },

  paymentMethod: {
    type: String,
    enum: ['ONLINE', 'OFFLINE', 'UNASSIGNED'],
    default: 'UNASSIGNED'
  },

  totalAmount: { type: Number, default: 0 },
  userNotes: { type: String, default: '' },
  adminNotes: { type: String, default: '' },
  viewedByConsumerIds: [{ type: String }],
  notifiedConsumerCount: { type: Number, default: 0 },

  statusHistory: [statusHistorySchema]
}, { timestamps: true, bufferCommands: false });

module.exports = mongoose.model('Request', requestSchema);
