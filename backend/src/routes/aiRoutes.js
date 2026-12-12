const express = require('express');
const router = express.Router();
const { recommendCrop, detectDisease } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);
router.post('/crop-recommendation', recommendCrop);
router.post('/disease-detection', upload.single('image'), detectDisease);

module.exports = router;
