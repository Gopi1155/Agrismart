const mongoose = require('mongoose');
const User = require('../models/User');
const { memoryStore } = require('../config/db');
const {
  normalizePhone10,
  toE164,
  getConfiguredProvider,
  getRoleConfig,
  resolveFreshUser,
  buildRoleWelcomeMessage,
  sendWelcomeWhatsApp,
  handleIncomingWhatsAppCommand,
  sendDailyMandiBroadcasts,
  sendDailyRoleUpdatesAndReminders
} = require('../utils/whatsappService');

/**
 * Meta WhatsApp Cloud API Webhook Verification
 * GET /api/whatsapp/webhook
 */
exports.verifyMetaWebhook = (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN || 'agrismart_whatsapp_verify_2026';

  if (mode === 'subscribe' && token === verifyToken) {
    return res.status(200).send(challenge);
  }
  return res.status(403).json({ success: false, message: 'Webhook verification failed' });
};

/**
 * Incoming WhatsApp Webhook (supports both Meta WhatsApp Cloud API & Twilio WhatsApp)
 * POST /api/whatsapp/webhook
 */
exports.receiveWebhook = async (req, res) => {
  try {
    // 1) Twilio WhatsApp webhook format (Body & From)
    if (req.body && req.body.From && req.body.Body !== undefined) {
      const result = await handleIncomingWhatsAppCommand({
        fromPhone: req.body.From,
        text: req.body.Body
      });
      const escaped = String(result.replyText || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      res.set('Content-Type', 'text/xml');
      return res.status(200).send(`<Response><Message>${escaped}</Message></Response>`);
    }

    // 2) Meta WhatsApp Cloud API webhook format
    const entry = req.body?.entry?.[0];
    const change = entry?.changes?.[0]?.value;
    const msg = change?.messages?.[0];
    const statusUpdate = change?.statuses?.[0];

    if (statusUpdate && statusUpdate.status === 'failed') {
      const errInfo = statusUpdate.errors?.[0];
      console.warn(
        '⚠️ Meta WhatsApp async delivery failure:',
        statusUpdate.recipient_id,
        errInfo?.code,
        errInfo?.title || errInfo?.message
      );
    }

    if (msg && msg.from) {
      const textBody =
        msg.text?.body ||
        msg.button?.text ||
        msg.interactive?.button_reply?.title ||
        msg.interactive?.list_reply?.title ||
        'hlo';

      await handleIncomingWhatsAppCommand({
        fromPhone: msg.from,
        text: textBody
      });
    }

    return res.status(200).json({ success: true, received: true });
  } catch (error) {
    console.error('❌ WhatsApp Webhook Error:', error);
    return res.status(200).json({ success: false, error: error.message });
  }
};

/**
 * Preview / Interactive WhatsApp Control endpoint for logged-in users
 * POST /api/whatsapp/test-bot
 */
exports.testBotCommand = async (req, res) => {
  try {
    const { message } = req.body;
    const text = String(message || 'hlo').trim();

    const freshUser = await resolveFreshUser({ user: req.user });
    let userPhone = freshUser?.whatsappNumber || freshUser?.phone || req.user?.whatsappNumber || req.user?.phone;
    const isAdmin = req.user && ['ADMIN', 'SUPER_ADMIN'].includes(req.user.role);
    if (isAdmin && req.body.phone) {
      userPhone = req.body.phone;
    }

    if (!userPhone) {
      return res.status(400).json({
        success: false,
        message: 'No registered mobile/WhatsApp number found on your account.'
      });
    }

    const result = await handleIncomingWhatsAppCommand({
      fromPhone: userPhone,
      text
    });

    return res.json({
      success: true,
      provider: getConfiguredProvider(),
      reply: result.replyText,
      user: result.user
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Trigger Daily Mandi Prices WhatsApp Broadcast to subscribed Farmers & Aquaculture users
 * POST /api/whatsapp/send-daily-mandi
 */
exports.triggerDailyMandiBroadcast = async (req, res) => {
  try {
    const force = Boolean(req.body?.force);
    const summary = await sendDailyMandiBroadcasts({ force });
    return res.json({
      success: true,
      message: `Daily Mandi broadcast processed (${summary.sentCount}/${summary.subscriberCount} sent).`,
      ...summary
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Trigger Daily Role-Based Updates & Missed-Login Reminders across all roles
 * POST /api/whatsapp/send-daily-role-updates
 */
exports.triggerDailyRoleUpdates = async (req, res) => {
  try {
    const force = Boolean(req.body?.force);
    const summary = await sendDailyRoleUpdatesAndReminders({ force });
    return res.json({
      success: true,
      message: `Daily role digests (${summary.digestsSent}) and missed-login reminders (${summary.remindersSent}) processed.`,
      ...summary
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get WhatsApp configuration, role controls, and notification history for current user
 * GET /api/whatsapp/logs
 */
exports.getWhatsAppStatusAndLogs = async (req, res) => {
  try {
    const freshUser = (await resolveFreshUser({ user: req.user })) || req.user;
    const p10 = normalizePhone10(freshUser?.whatsappNumber || freshUser?.phone || '');
    const uid = String(freshUser?._id || freshUser?.id || '');
    const userLang = freshUser?.preferredLanguage || 'en';

    const logs = (memoryStore.whatsappLogs || [])
      .filter((l) => (uid && l.userId === uid) || (p10 && l.phone10 === p10))
      .slice(0, 50);

    const roleConfig = getRoleConfig(freshUser?.role, userLang);

    return res.json({
      success: true,
      provider: getConfiguredProvider(),
      whatsappNumber: toE164(freshUser?.whatsappNumber || freshUser?.phone || ''),
      whatsappOptIn: freshUser?.whatsappOptIn !== false,
      preferredLanguage: userLang,
      district: freshUser?.district || '',
      dailyMandiSubscribed: Boolean(freshUser?.dailyMandiSubscribed),
      dailyMandiPromptPending: Boolean(freshUser?.dailyMandiPromptPending),
      businessNumber: process.env.WHATSAPP_PUBLIC_NUMBER || '',
      roleLabel: roleConfig.label,
      roleServices: roleConfig.services,
      welcomePreview: buildRoleWelcomeMessage(freshUser, userLang),
      logs
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Update user's WhatsApp number, language & opt-in preference and optionally resend welcome menu
 * PUT /api/whatsapp/preferences
 */
exports.updateWhatsAppPreferences = async (req, res) => {
  try {
    const { whatsappNumber, whatsappOptIn, preferredLanguage, resendWelcome } = req.body;
    const uid = req.user?.id || req.user?._id;
    let updatedUser = null;

    if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(uid)) {
      const updateFields = {};
      if (whatsappNumber !== undefined) updateFields.whatsappNumber = String(whatsappNumber).trim();
      if (whatsappOptIn !== undefined) updateFields.whatsappOptIn = Boolean(whatsappOptIn);
      if (preferredLanguage) updateFields.preferredLanguage = String(preferredLanguage).trim().toLowerCase();

      updatedUser = await User.findByIdAndUpdate(uid, updateFields, {
        new: true,
        runValidators: true
      }).select('-password');
    }

    const memUser = (memoryStore.users || []).find(
      (u) => String(u._id || u.id) === String(uid)
    );
    if (memUser) {
      if (whatsappNumber !== undefined) memUser.whatsappNumber = String(whatsappNumber).trim();
      if (whatsappOptIn !== undefined) memUser.whatsappOptIn = Boolean(whatsappOptIn);
      if (preferredLanguage) memUser.preferredLanguage = String(preferredLanguage).trim().toLowerCase();
      if (!updatedUser) updatedUser = memUser;
    }

    if (!updatedUser) {
      updatedUser = {
        ...req.user,
        whatsappNumber: whatsappNumber !== undefined ? String(whatsappNumber).trim() : req.user?.whatsappNumber,
        whatsappOptIn: whatsappOptIn !== undefined ? Boolean(whatsappOptIn) : req.user?.whatsappOptIn,
        preferredLanguage: preferredLanguage || req.user?.preferredLanguage || 'en'
      };
    }

    let welcomeResult = null;
    if (resendWelcome && updatedUser.whatsappOptIn !== false) {
      welcomeResult = await sendWelcomeWhatsApp(updatedUser);
    }

    return res.json({
      success: true,
      message: 'WhatsApp preferences updated successfully.',
      whatsappNumber: toE164(updatedUser.whatsappNumber || updatedUser.phone || ''),
      whatsappOptIn: updatedUser.whatsappOptIn !== false,
      preferredLanguage: updatedUser.preferredLanguage || 'en',
      welcomeResult
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Trigger Daily Mandi Prices WhatsApp Broadcast to subscribed Farmers & Aquaculture users
 * POST /api/whatsapp/send-daily-mandi
 */
exports.triggerDailyMandiBroadcast = async (req, res) => {
  try {
    const force = Boolean(req.body?.force);
    const summary = await sendDailyMandiBroadcasts({ force });
    return res.json({
      success: true,
      message: `Daily Mandi broadcast processed (${summary.sentCount}/${summary.subscriberCount} sent).`,
      ...summary
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Trigger Daily Role-Based Updates & Missed-Login Reminders across all roles
 * POST /api/whatsapp/send-daily-role-updates
 */
exports.triggerDailyRoleUpdates = async (req, res) => {
  try {
    const force = Boolean(req.body?.force);
    const summary = await sendDailyRoleUpdatesAndReminders({ force });
    return res.json({
      success: true,
      message: `Daily role digests (${summary.digestsSent}) and missed-login reminders (${summary.remindersSent}) processed.`,
      ...summary
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
