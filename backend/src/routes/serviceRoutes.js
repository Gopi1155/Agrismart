const express = require('express');
const router = express.Router();
const { getServices, getServiceById, createService } = require('../controllers/serviceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getServices);
router.get('/:id', getServiceById);
router.post('/', authorize('SERVICE_PROVIDER', 'ADMIN'), createService);

module.exports = router;
