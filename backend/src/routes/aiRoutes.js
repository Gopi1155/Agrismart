const express = require('express');
const router = express.Router();
const { recommendCrop, detectDisease, scanProduct } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);
router.post('/crop-recommendation', recommendCrop);
router.post('/disease-detection', upload.single('image'), detectDisease);
router.post('/scan-product', upload.single('image'), scanProduct);

module.exports = router;
