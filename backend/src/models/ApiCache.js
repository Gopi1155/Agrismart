const mongoose = require('mongoose');

const apiCacheSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    namespace: {
      type: String,
      default: 'general',
      index: true
    },
    payload: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },
    expiresAt: {
      type: Date,
      required: true
    }
  },
  { timestamps: true, bufferCommands: false }
);

// MongoDB TTL index automatically deletes expired cache documents
apiCacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('ApiCache', apiCacheSchema);
