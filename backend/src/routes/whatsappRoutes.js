const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  verifyMetaWebhook,
  receiveWebhook,
  testBotCommand,
  getWhatsAppStatusAndLogs,
  updateWhatsAppPreferences,
  triggerDailyMandiBroadcast,
  triggerDailyRoleUpdates
} = require('../controllers/whatsappController');

// Public Webhooks for Meta WhatsApp Cloud API & Twilio WhatsApp
router.get('/webhook', verifyMetaWebhook);
router.post('/webhook', receiveWebhook);

// Authenticated User WhatsApp Control & Status Endpoints
router.get('/logs', protect, getWhatsAppStatusAndLogs);
router.post('/test-bot', protect, testBotCommand);
router.put('/preferences', protect, updateWhatsAppPreferences);
router.post('/send-daily-mandi', protect, authorize('ADMIN'), triggerDailyMandiBroadcast);
router.post('/send-daily-role-updates', protect, authorize('ADMIN'), triggerDailyRoleUpdates);

module.exports = router;
