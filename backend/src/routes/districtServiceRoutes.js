const express = require('express');
const router = express.Router();
const {
  getDistrictSupport,
  getAllDistrictServices,
  sendDistrictSupportMessage,
  getDistrictNodalOfficer
} = require('../controllers/districtServiceController');
const { protect } = require('../middleware/auth');

router.get('/nodal-officer', getDistrictNodalOfficer);

router.use(protect);
router.get('/support', getDistrictSupport);
router.get('/all', getAllDistrictServices);
router.post('/send-message', sendDistrictSupportMessage);

module.exports = router;
