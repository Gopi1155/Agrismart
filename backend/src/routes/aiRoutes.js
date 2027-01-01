const express = require('express');
const router = express.Router();
const { recommendCrop, detectDisease, scanProduct, getPredictiveAnalytics, askVoiceAssistant, synthesizeSpeech } = require('../controllers/aiController');
const {
  getCropHealthMonitors,
  logCropHealthCheckIn,
  resolveCropHealthMonitor,
  deleteCropHealthMonitor
} = require('../controllers/cropHealthController');
const { getSellingIntelligence } = require('../controllers/sellingIntelligenceController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);
router.get('/tts', synthesizeSpeech);
router.post('/tts', synthesizeSpeech);
router.post('/crop-recommendation', recommendCrop);
router.post('/disease-detection', upload.single('image'), detectDisease);
router.post('/scan-product', upload.single('image'), scanProduct);
router.post('/predictive-analytics', getPredictiveAnalytics);
router.post('/voice-assistant', askVoiceAssistant);
router.post('/selling-intelligence', getSellingIntelligence);
router.get('/crop-health', getCropHealthMonitors);
router.post('/crop-health', logCropHealthCheckIn);
router.patch('/crop-health/:id/resolve', resolveCropHealthMonitor);
router.delete('/crop-health/:id', deleteCropHealthMonitor);

module.exports = router;
