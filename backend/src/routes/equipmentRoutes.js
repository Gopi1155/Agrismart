const express = require('express');
const router = express.Router();
const { getEquipment, getEquipmentById, createEquipment } = require('../controllers/equipmentController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', getEquipment);
router.get('/:id', getEquipmentById);
router.post('/', authorize('EQUIPMENT_PROVIDER', 'ADMIN'), createEquipment);

module.exports = router;
