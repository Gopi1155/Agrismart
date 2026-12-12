const express = require('express');
const router = express.Router();
const { getDistrictSupport, getAllDistrictServices, sendDistrictSupportMessage } = require('../controllers/districtServiceController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/support', getDistrictSupport);
router.get('/all', getAllDistrictServices);
router.post('/send-message', sendDistrictSupportMessage);

module.exports = router;
