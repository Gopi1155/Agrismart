const express = require('express');
const router = express.Router();
const { recommendCrop, detectDisease, scanProduct, getPredictiveAnalytics, transcribeAudio } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public size-capped audio transcription fallback for cross-browser voice input
router.post('/transcribe-audio', transcribeAudio);

router.use(protect);
router.post('/crop-recommendation', recommendCrop);
router.post('/disease-detection', upload.single('image'), detectDisease);
router.post('/scan-product', upload.single('image'), scanProduct);
router.post('/predictive-analytics', getPredictiveAnalytics);

module.exports = router;
