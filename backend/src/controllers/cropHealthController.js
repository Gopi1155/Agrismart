const mongoose = require('mongoose');
const CropHealthMonitor = require('../models/CropHealthMonitor');
const { memoryStore } = require('../config/db');

const clampSeverity = (score, level) => {
  const num = Number(score);
  if (Number.isFinite(num)) return Math.min(100, Math.max(0, Math.round(num)));
  const up = String(level || '').toUpperCase();
  if (up === 'HEALTHY') return 5;
  if (up === 'MILD') return 25;
  if (up === 'SEVERE') return 75;
  if (up === 'CRITICAL') return 90;
  return 50;
};

const getRecommendedIntervalDays = (severityLevel, severityScore) => {
  const up = String(severityLevel || '').toUpperCase();
  if (up === 'CRITICAL' || severityScore >= 80) return 2;
  if (up === 'SEVERE' || severityScore >= 60) return 3;
  if (up === 'MODERATE' || severityScore >= 30) return 4;
  if (up === 'MILD' || severityScore > 12) return 5;
  return 7;
};

const computeProgression = (baselineScore, previousScore, currentScore, severityLevel, checkInCount) => {
  const up = String(severityLevel || '').toUpperCase();
  const healthScore = Math.max(0, Math.min(100, 100 - currentScore));

  if (checkInCount <= 1 || previousScore === null || previousScore === undefined) {
    return {
      severityDelta: 0,
      progressionTrend: 'NEW',
      status: up === 'HEALTHY' || currentScore <= 10 ? 'RESOLVED' : 'ACTIVE',
      healthScore
    };
  }

  const deltaFromPrevious = currentScore - previousScore;
  const deltaFromBaseline = currentScore - baselineScore;

  let progressionTrend = 'STABLE';
  if (deltaFromPrevious <= -5 || deltaFromBaseline <= -8) {
    progressionTrend = 'IMPROVING';
  } else if (deltaFromPrevious >= 5 || deltaFromBaseline >= 8) {
    progressionTrend = 'WORSENING';
  }

  let status = 'ACTIVE';
  if (up === 'HEALTHY' || currentScore <= 10) {
    status = 'RESOLVED';
  } else if (progressionTrend === 'IMPROVING') {
    status = 'RECOVERING';
  } else if (progressionTrend === 'WORSENING') {
    status = 'WORSENING';
  }

  return {
    severityDelta: deltaFromPrevious,
    progressionTrend,
    status,
    healthScore
  };
};

const buildSummary = (monitors = []) => {
  const now = Date.now();
  const active = monitors.filter((m) => m.status !== 'RESOLVED');
  const avgHealthScore = monitors.length
    ? Math.round(monitors.reduce((sum, m) => sum + (Number(m.healthScore) || 0), 0) / monitors.length)
    : 100;

  return {
    totalPlots: monitors.length,
    activePlots: active.length,
    recoveringPlots: monitors.filter((m) => m.status === 'RECOVERING').length,
    worseningPlots: monitors.filter((m) => m.status === 'WORSENING').length,
    resolvedPlots: monitors.filter((m) => m.status === 'RESOLVED').length,
    dueCheckIns: active.filter((m) => m.nextCheckInDate && new Date(m.nextCheckInDate).getTime() <= now + 24 * 60 * 60 * 1000).length,
    avgHealthScore
  };
};

const sanitizeThumbnail = (val) => {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed || trimmed.length > 250000) return '';
  return /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(trimmed) ? trimmed : '';
};

const getMemMonitors = () => {
  if (!Array.isArray(memoryStore.cropHealthMonitors)) {
    memoryStore.cropHealthMonitors = [];
  }
  return memoryStore.cropHealthMonitors;
};

// @desc    Get user's continuous crop health monitors & summary
// @route   GET /api/ai/crop-health
// @access  Private
exports.getCropHealthMonitors = async (req, res) => {
  try {
    const userId = String(req.user.id);
    let monitors = [];

    if (mongoose.connection.readyState === 1) {
      try {
        monitors = await CropHealthMonitor.find({ userId }).sort({ updatedAt: -1 }).limit(30).lean();
      } catch (dbErr) {
        console.warn('⚠️ CropHealthMonitor query fallback:', dbErr.message);
      }
    }

    const memMonitors = getMemMonitors().filter((m) => String(m.userId) === userId);
    const seen = new Set(monitors.map((m) => String(m._id)));
    for (const memItem of memMonitors) {
      if (!seen.has(String(memItem._id))) {
        monitors.push(memItem);
      }
    }

    monitors.sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime());

    return res.json({
      success: true,
      summary: buildSummary(monitors),
      monitors
    });
  } catch (error) {
    console.error('Get crop health monitors error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Log a new crop health scan or follow-up check-in
// @route   POST /api/ai/crop-health
// @access  Private
exports.logCropHealthCheckIn = async (req, res) => {
  try {
    const userId = String(req.user.id);
    const {
      monitorId,
      plotName,
      cropName,
      district = '',
      state = '',
      growthStage = '',
      diseaseName,
      pathogenType = '',
      confidence = '',
      severityLevel = 'MODERATE',
      severityScore,
      spreadRisk = 'MEDIUM',
      notes = '',
      chemicalTreatment = '',
      organicTreatment = '',
      recommendedAction = '',
      weatherSummary = '',
      imageThumbnail = '',
      progressionSummary = '',
      treatmentApplied = ''
    } = req.body || {};

    if (!diseaseName || !String(diseaseName).trim()) {
      return res.status(400).json({ success: false, message: 'Disease or plant health diagnosis name is required.' });
    }

    const cleanScore = clampSeverity(severityScore, severityLevel);
    const intervalDays = getRecommendedIntervalDays(severityLevel, cleanScore);
    const nextCheckInDate = new Date(Date.now() + intervalDays * 24 * 60 * 60 * 1000);
    const cleanThumb = sanitizeThumbnail(imageThumbnail);

    const checkInEntry = {
      scanDate: new Date(),
      growthStage: String(growthStage || '').trim(),
      diseaseName: String(diseaseName).trim(),
      pathogenType: String(pathogenType || '').trim(),
      confidence: String(confidence || '').trim(),
      severityLevel: String(severityLevel || 'MODERATE').toUpperCase(),
      severityScore: cleanScore,
      spreadRisk: String(spreadRisk || 'MEDIUM').toUpperCase(),
      notes: String(notes || '').trim(),
      chemicalTreatment: String(chemicalTreatment || '').trim(),
      organicTreatment: String(organicTreatment || '').trim(),
      recommendedAction: String(recommendedAction || '').trim(),
      weatherSummary: String(weatherSummary || '').trim(),
      imageThumbnail: cleanThumb,
      progressionSummary: String(progressionSummary || '').trim(),
      treatmentApplied: String(treatmentApplied || '').trim()
    };

    let savedMonitor = null;

    if (mongoose.connection.readyState === 1) {
      try {
        if (monitorId) {
          const existing = await CropHealthMonitor.findOne({ _id: monitorId, userId });
          if (existing) {
            const prevScore = existing.latestSeverityScore;
            existing.checkIns.push(checkInEntry);
            if (existing.checkIns.length > 25) {
              existing.checkIns = existing.checkIns.slice(-25);
            }
            const prog = computeProgression(
              existing.baselineSeverityScore,
              prevScore,
              cleanScore,
              checkInEntry.severityLevel,
              existing.checkIns.length
            );
            existing.cropName = String(cropName || existing.cropName || 'Crop').trim();
            existing.currentDisease = checkInEntry.diseaseName;
            existing.pathogenType = checkInEntry.pathogenType || existing.pathogenType;
            existing.latestSeverityScore = cleanScore;
            existing.severityDelta = prog.severityDelta;
            existing.progressionTrend = prog.progressionTrend;
            existing.status = prog.status;
            existing.healthScore = prog.healthScore;
            existing.checkInIntervalDays = intervalDays;
            existing.nextCheckInDate = nextCheckInDate;
            existing.resolvedAt = prog.status === 'RESOLVED' ? new Date() : null;
            savedMonitor = await existing.save();
          }
        }

        if (!savedMonitor) {
          const prog = computeProgression(cleanScore, null, cleanScore, checkInEntry.severityLevel, 1);
          savedMonitor = await CropHealthMonitor.create({
            userId,
            plotName: String(plotName || `${cropName || 'Crop'} Field Plot`).trim(),
            cropName: String(cropName || 'General Crop').trim(),
            district: String(district || '').trim(),
            state: String(state || '').trim(),
            status: prog.status,
            currentDisease: checkInEntry.diseaseName,
            pathogenType: checkInEntry.pathogenType,
            baselineSeverityScore: cleanScore,
            latestSeverityScore: cleanScore,
            severityDelta: 0,
            progressionTrend: 'NEW',
            healthScore: prog.healthScore,
            checkInIntervalDays: intervalDays,
            nextCheckInDate,
            resolvedAt: prog.status === 'RESOLVED' ? new Date() : null,
            checkIns: [checkInEntry]
          });
        }
      } catch (dbErr) {
        console.warn('⚠️ CropHealthMonitor save fallback:', dbErr.message);
        savedMonitor = null;
      }
    }

    if (!savedMonitor) {
      const memList = getMemMonitors();
      if (monitorId) {
        const memExisting = memList.find((m) => String(m._id) === String(monitorId) && String(m.userId) === userId);
        if (memExisting) {
          const prevScore = memExisting.latestSeverityScore;
          memExisting.checkIns.push({ _id: `chk_${Date.now()}`, ...checkInEntry });
          if (memExisting.checkIns.length > 25) memExisting.checkIns = memExisting.checkIns.slice(-25);
          const prog = computeProgression(
            memExisting.baselineSeverityScore,
            prevScore,
            cleanScore,
            checkInEntry.severityLevel,
            memExisting.checkIns.length
          );
          memExisting.cropName = String(cropName || memExisting.cropName || 'Crop').trim();
          memExisting.currentDisease = checkInEntry.diseaseName;
          memExisting.pathogenType = checkInEntry.pathogenType || memExisting.pathogenType;
          memExisting.latestSeverityScore = cleanScore;
          memExisting.severityDelta = prog.severityDelta;
          memExisting.progressionTrend = prog.progressionTrend;
          memExisting.status = prog.status;
          memExisting.healthScore = prog.healthScore;
          memExisting.checkInIntervalDays = intervalDays;
          memExisting.nextCheckInDate = nextCheckInDate;
          memExisting.resolvedAt = prog.status === 'RESOLVED' ? new Date() : null;
          memExisting.updatedAt = new Date();
          savedMonitor = memExisting;
        }
      }

      if (!savedMonitor) {
        const prog = computeProgression(cleanScore, null, cleanScore, checkInEntry.severityLevel, 1);
        savedMonitor = {
          _id: `mon_${Date.now()}`,
          userId,
          plotName: String(plotName || `${cropName || 'Crop'} Field Plot`).trim(),
          cropName: String(cropName || 'General Crop').trim(),
          district: String(district || '').trim(),
          state: String(state || '').trim(),
          status: prog.status,
          currentDisease: checkInEntry.diseaseName,
          pathogenType: checkInEntry.pathogenType,
          baselineSeverityScore: cleanScore,
          latestSeverityScore: cleanScore,
          severityDelta: 0,
          progressionTrend: 'NEW',
          healthScore: prog.healthScore,
          checkInIntervalDays: intervalDays,
          nextCheckInDate,
          resolvedAt: prog.status === 'RESOLVED' ? new Date() : null,
          checkIns: [{ _id: `chk_${Date.now()}`, ...checkInEntry }],
          createdAt: new Date(),
          updatedAt: new Date()
        };
        memList.unshift(savedMonitor);
      }
    }

    return res.status(201).json({
      success: true,
      monitor: savedMonitor
    });
  } catch (error) {
    console.error('Log crop health check-in error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Mark a crop health monitoring case as resolved / healthy
// @route   PATCH /api/ai/crop-health/:id/resolve
// @access  Private
exports.resolveCropHealthMonitor = async (req, res) => {
  try {
    const userId = String(req.user.id);
    const { id } = req.params;
    let updated = null;

    if (mongoose.connection.readyState === 1) {
      try {
        updated = await CropHealthMonitor.findOneAndUpdate(
          { _id: id, userId },
          { status: 'RESOLVED', resolvedAt: new Date() },
          { new: true }
        );
      } catch (e) {
        updated = null;
      }
    }

    const memItem = getMemMonitors().find((m) => String(m._id) === String(id) && String(m.userId) === userId);
    if (memItem) {
      memItem.status = 'RESOLVED';
      memItem.resolvedAt = new Date();
      memItem.updatedAt = new Date();
      if (!updated) updated = memItem;
    }

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Monitoring plot not found.' });
    }

    return res.json({ success: true, monitor: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a crop health monitoring plot
// @route   DELETE /api/ai/crop-health/:id
// @access  Private
exports.deleteCropHealthMonitor = async (req, res) => {
  try {
    const userId = String(req.user.id);
    const { id } = req.params;
    let deleted = false;

    if (mongoose.connection.readyState === 1) {
      try {
        const resDel = await CropHealthMonitor.findOneAndDelete({ _id: id, userId });
        if (resDel) deleted = true;
      } catch (e) {}
    }

    const memList = getMemMonitors();
    const idx = memList.findIndex((m) => String(m._id) === String(id) && String(m.userId) === userId);
    if (idx >= 0) {
      memList.splice(idx, 1);
      deleted = true;
    }

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Monitoring plot not found.' });
    }

    return res.json({ success: true, message: 'Monitoring plot removed.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
