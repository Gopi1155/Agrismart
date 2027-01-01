const mongoose = require('mongoose');

const cropCheckInSchema = new mongoose.Schema({
  scanDate: { type: Date, default: Date.now },
  growthStage: { type: String, default: '' },
  diseaseName: { type: String, required: true },
  pathogenType: { type: String, default: '' },
  confidence: { type: String, default: '' },
  severityLevel: { type: String, default: 'MODERATE' },
  severityScore: { type: Number, default: 50, min: 0, max: 100 },
  spreadRisk: { type: String, default: 'MEDIUM' },
  notes: { type: String, default: '' },
  chemicalTreatment: { type: String, default: '' },
  organicTreatment: { type: String, default: '' },
  recommendedAction: { type: String, default: '' },
  weatherSummary: { type: String, default: '' },
  imageThumbnail: { type: String, default: '' },
  progressionSummary: { type: String, default: '' },
  treatmentApplied: { type: String, default: '' }
}, { _id: true });

const cropHealthMonitorSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.Mixed, required: true, index: true },
  plotName: { type: String, required: true, trim: true },
  cropName: { type: String, required: true, trim: true },
  district: { type: String, default: '' },
  state: { type: String, default: '' },
  status: {
    type: String,
    enum: ['ACTIVE', 'RECOVERING', 'WORSENING', 'RESOLVED'],
    default: 'ACTIVE'
  },
  currentDisease: { type: String, default: '' },
  pathogenType: { type: String, default: '' },
  baselineSeverityScore: { type: Number, default: 50, min: 0, max: 100 },
  latestSeverityScore: { type: Number, default: 50, min: 0, max: 100 },
  severityDelta: { type: Number, default: 0 },
  progressionTrend: {
    type: String,
    enum: ['NEW', 'IMPROVING', 'STABLE', 'WORSENING'],
    default: 'NEW'
  },
  healthScore: { type: Number, default: 50, min: 0, max: 100 },
  checkInIntervalDays: { type: Number, default: 3 },
  nextCheckInDate: { type: Date, default: () => new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) },
  resolvedAt: { type: Date, default: null },
  checkIns: { type: [cropCheckInSchema], default: [] }
}, { timestamps: true, bufferCommands: false });

module.exports = mongoose.model('CropHealthMonitor', cropHealthMonitorSchema);
