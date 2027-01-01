const mongoose = require('mongoose');

const poolParticipantSchema = new mongoose.Schema({
  farmerId: { type: mongoose.Schema.Types.Mixed, required: true },
  farmerName: { type: String, required: true },
  village: { type: String, default: '' },
  mandal: { type: String, default: '' },
  cropName: { type: String, required: true },
  quantityQuintals: { type: Number, required: true, min: 0.5 },
  soloCostEstimate: { type: Number, default: 0 },
  sharedCostShare: { type: Number, default: 0 },
  savingsAmount: { type: Number, default: 0 },
  joinedAt: { type: Date, default: Date.now }
}, { _id: true });

const poolMilestoneSchema = new mongoose.Schema({
  stage: { type: String, required: true },
  label: { type: String, required: true },
  note: { type: String, default: '' },
  updatedByRole: { type: String, default: 'SYSTEM' },
  timestamp: { type: Date, default: Date.now }
}, { _id: true });

const logisticsPoolSchema = new mongoose.Schema({
  poolCode: { type: String, required: true, unique: true },
  createdByUserId: { type: mongoose.Schema.Types.Mixed, required: true },
  createdByName: { type: String, default: 'AgriSmart Member' },
  createdByRole: { type: String, default: 'FARMER' },
  state: { type: String, required: true },
  district: { type: String, required: true },
  mandal: { type: String, default: '' },
  destinationApmcYard: { type: String, required: true },
  dispatchDate: { type: String, required: true },
  vehicleType: { type: String, default: 'Pickup Truck' },
  vehicleNumber: { type: String, default: '' },
  totalCapacityQuintals: { type: Number, default: 40, min: 5 },
  usedQuintals: { type: Number, default: 0 },
  baseTripFreight: { type: Number, default: 2800, min: 100 },
  costPerQuintalShared: { type: Number, default: 0 },
  assignedDeliveryPartnerId: { type: mongoose.Schema.Types.Mixed, default: null },
  assignedDeliveryPartnerName: { type: String, default: '' },
  status: {
    type: String,
    enum: [
      'OPEN_POOLING',
      'DRIVER_CLAIMED',
      'AT_PICKUP_VILLAGE',
      'PICKED_UP',
      'IN_TRANSIT',
      'AT_APMC_YARD',
      'DELIVERED'
    ],
    default: 'OPEN_POOLING'
  },
  participants: { type: [poolParticipantSchema], default: [] },
  milestones: { type: [poolMilestoneSchema], default: [] }
}, { timestamps: true, bufferCommands: false });

module.exports = mongoose.model('LogisticsPool', logisticsPoolSchema);
