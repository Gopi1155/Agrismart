const express = require('express');
const router = express.Router();
const { recommendCrop, detectDisease, scanProduct, getPredictiveAnalytics, askVoiceAssistant, synthesizeSpeech } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/tts', synthesizeSpeech);
router.post('/tts', synthesizeSpeech);

router.use(protect);
router.post('/crop-recommendation', recommendCrop);
router.post('/disease-detection', upload.single('image'), detectDisease);
router.post('/scan-product', upload.single('image'), scanProduct);
router.post('/predictive-analytics', getPredictiveAnalytics);
router.post('/voice-assistant', askVoiceAssistant);

module.exports = router;
