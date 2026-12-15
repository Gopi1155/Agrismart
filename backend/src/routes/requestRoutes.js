const express = require('express');
const router = express.Router();
const {
  createRequest,
  getRequests,
  getRequestById,
  updateRequestStatus,
  getAvailableFarmerProducts,
  trackFarmerProductView
} = require('../controllers/requestController');
const { protect } = require('../middleware/auth');

router.get('/available-crops', getAvailableFarmerProducts);

router.use(protect);

router.post('/crop-view/:id', trackFarmerProductView);
router.post('/', createRequest);
router.get('/', getRequests);
router.get('/:id', getRequestById);
router.put('/:id/status', updateRequestStatus);

module.exports = router;
