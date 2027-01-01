const express = require('express');
const router = express.Router();
const {
  getLogisticsPools,
  createLogisticsPool,
  joinLogisticsPool,
  updatePoolMilestone
} = require('../controllers/logisticsPoolController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getLogisticsPools);
router.post('/', createLogisticsPool);
router.post('/:id/join', joinLogisticsPool);
router.put('/:id/milestone', authorize('DELIVERY_PARTNER', 'ADMIN', 'SUPER_ADMIN'), updatePoolMilestone);

module.exports = router;
