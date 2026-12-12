const express = require('express');
const router = express.Router();
const {
  getAdminStats,
  getUsers,
  updateUserVerification,
  toggleDistrictAdminAccess,
  createDistrictAdmin,
  getDistrictAdmins,
  reassignDistrictAdmin,
  deleteDistrictAdmin,
  upsertDistrictService,
  deleteDistrictService,
  getAuditLogs
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('ADMIN'));

router.get('/stats', getAdminStats);
router.get('/users', getUsers);
router.put('/users/:id/verify', updateUserVerification);
router.put('/users/:id/district-admin', toggleDistrictAdminAccess);
router.post('/create-admin', createDistrictAdmin);
router.get('/district-admins', getDistrictAdmins);
router.put('/district-admins/:id/reassign', reassignDistrictAdmin);
router.delete('/district-admins/:id', deleteDistrictAdmin);
router.post('/district-services', upsertDistrictService);
router.delete('/district-services/:district', deleteDistrictService);
router.get('/audit-logs', getAuditLogs);

module.exports = router;
