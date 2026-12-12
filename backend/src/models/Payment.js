const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  paymentId: { type: String, required: true, unique: true },
  requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'Request', required: true },
  requestNumber: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  paymentMethod: {
    type: String,
    enum: ['ONLINE', 'OFFLINE'],
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['PENDING', 'PAYMENT_INITIATED', 'PAID', 'FAILED', 'OFFLINE_PAYMENT', 'REFUNDED'],
    default: 'PENDING'
  },
  transactionReference: { type: String, default: '' },
  recordedByAdminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
