const mongoose = require('mongoose');

const kycFileSchema = new mongoose.Schema(
  {
    filename: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    originalName: {
      type: String,
      default: ''
    },
    mimeType: {
      type: String,
      default: 'application/octet-stream'
    },
    size: {
      type: Number,
      default: 0
    },
    data: {
      type: Buffer,
      required: true
    }
  },
  { timestamps: true, bufferCommands: false }
);

module.exports = mongoose.model('KycFile', kycFileSchema);
