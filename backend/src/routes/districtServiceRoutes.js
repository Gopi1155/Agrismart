const express = require('express');
const router = express.Router();
const {
  getDistrictSupport,
  getAllDistrictServices,
  sendDistrictSupportMessage,
  getDistrictNodalOfficer
} = require('../controllers/districtServiceController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/nodal-officer', getDistrictNodalOfficer);
router.get('/support', getDistrictSupport);
router.get('/all', getAllDistrictServices);
router.post('/send-message', sendDistrictSupportMessage);

module.exports = router;
