const mongoose = require('mongoose');
const User = require('../models/User');
const { memoryStore } = require('../config/db');
const {
  normalizePhone10,
  toE164,
  getConfiguredProvider,
  getMetaDiagnostics,
  formatMetaErrorHint,
  recordWhatsAppLog,
  getRoleConfig,
  getRoleDailyTopics,
  resolveFreshUser,
  buildRoleWelcomeMessage,
  sendWhatsAppMessage,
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

    if (statusUpdate) {
      const wamid = statusUpdate.id;
      const errInfo = statusUpdate.errors?.[0];
      const errCode = errInfo?.code || null;
      const errMsg = errInfo?.title || errInfo?.message || errInfo?.error_data?.details || '';
      const mappedHint = typeof formatMetaErrorHint === 'function' ? formatMetaErrorHint(errCode, errMsg) : errMsg;

      const existingLog = Array.isArray(memoryStore.whatsappLogs)
        ? memoryStore.whatsappLogs.find((l) => l.providerMessageId && l.providerMessageId === wamid)
        : null;

      if (existingLog) {
        existingLog.webhookStatus = statusUpdate.status;
        if (statusUpdate.status === 'failed') {
          existingLog.status = 'DELIVERY_FAILED';
          existingLog.errorCode = errCode;
          existingLog.errorDetail = mappedHint;
        } else if (statusUpdate.status === 'delivered' || statusUpdate.status === 'read') {
          existingLog.status = `META_${String(statusUpdate.status).toUpperCase()}`;
        }
      } else if (statusUpdate.status === 'failed') {
        recordWhatsAppLog({
          direction: 'OUTBOUND',
          provider: 'meta',
          status: 'DELIVERY_FAILED',
          eventType: 'WEBHOOK_DELIVERY_STATUS',
          phone10: String(statusUpdate.recipient_id || '').slice(-10),
          to: statusUpdate.recipient_id ? `+${String(statusUpdate.recipient_id).replace(/^\+/, '')}` : '',
          message: `Meta delivery failed for message ${wamid || ''}`.trim(),
          providerMessageId: wamid || null,
          errorCode: errCode,
          errorDetail: mappedHint
        });
      }

      if (statusUpdate.status === 'failed') {
        console.warn(
          '⚠️ Meta WhatsApp async delivery failure:',
          statusUpdate.recipient_id,
          errCode,
          mappedHint
        );

        // If Meta rejected free-form text asynchronously due to 24h window (#131047), auto-send template ping once
        if (
          Number(errCode) === 131047 &&
          process.env.WHATSAPP_TEMPLATE_FALLBACK !== 'false' &&
          statusUpdate.recipient_id &&
          !existingLog?.templateFallbackSent &&
          existingLog?.eventType !== 'AUTO_TEMPLATE_REENGAGE' &&
          existingLog?.eventType !== 'LIVE_TEST_TEMPLATE'
        ) {
          sendWhatsAppMessage({
            to: `+${String(statusUpdate.recipient_id).replace(/^\+/, '')}`,
            message: 'AgriSmart WhatsApp template ping sent after 24h window notice (#131047). Reply "hi" to receive your role welcome & updates.',
            userId: existingLog?.userId || null,
            eventType: 'AUTO_TEMPLATE_REENGAGE',
            lang: existingLog?.lang || 'en',
            forceTemplate: true
          }).catch(() => {});
        }
      }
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
        text: textBody,
        isWebhookInbound: true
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
    const roleDailyTopics = getRoleDailyTopics(freshUser?.role);
    const whatsappServices = Array.isArray(freshUser?.whatsappServices) ? freshUser.whatsappServices : [];

    return res.json({
      success: true,
      provider: getConfiguredProvider(),
      whatsappNumber: toE164(freshUser?.whatsappNumber || freshUser?.phone || ''),
      whatsappOptIn: freshUser?.whatsappOptIn !== false,
      whatsappServices,
      dailyUpdatesSubscribed: Boolean(freshUser?.dailyUpdatesSubscribed || freshUser?.dailyMandiSubscribed || whatsappServices.length > 0),
      preferredLanguage: userLang,
      district: freshUser?.district || '',
      dailyMandiSubscribed: Boolean(freshUser?.dailyMandiSubscribed || whatsappServices.includes('mandi')),
      dailyMandiPromptPending: Boolean(freshUser?.dailyMandiPromptPending),
      businessNumber: process.env.WHATSAPP_PUBLIC_NUMBER || '',
      roleLabel: roleConfig.label,
      roleServices: roleConfig.services,
      roleDailyTopics,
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
    const { whatsappNumber, whatsappOptIn, whatsappServices, preferredLanguage, resendWelcome } = req.body;
    const uid = req.user?.id || req.user?._id;
    let updatedUser = null;
    const cleanServices = Array.isArray(whatsappServices)
      ? Array.from(new Set(whatsappServices.map((s) => String(s).trim().toLowerCase()).filter(Boolean)))
      : undefined;

    if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(uid)) {
      const updateFields = {};
      if (whatsappNumber !== undefined) updateFields.whatsappNumber = String(whatsappNumber).trim();
      if (whatsappOptIn !== undefined) updateFields.whatsappOptIn = Boolean(whatsappOptIn);
      if (preferredLanguage) updateFields.preferredLanguage = String(preferredLanguage).trim().toLowerCase();
      if (cleanServices !== undefined) {
        updateFields.whatsappServices = cleanServices;
        updateFields.dailyUpdatesSubscribed = cleanServices.length > 0;
        updateFields.dailyMandiSubscribed = cleanServices.includes('mandi');
        updateFields.dailyMandiPromptPending = false;
      }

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
      if (cleanServices !== undefined) {
        memUser.whatsappServices = cleanServices;
        memUser.dailyUpdatesSubscribed = cleanServices.length > 0;
        memUser.dailyMandiSubscribed = cleanServices.includes('mandi');
        memUser.dailyMandiPromptPending = false;
      }
      if (!updatedUser) updatedUser = memUser;
    }

    if (!updatedUser) {
      updatedUser = {
        ...req.user,
        whatsappNumber: whatsappNumber !== undefined ? String(whatsappNumber).trim() : req.user?.whatsappNumber,
        whatsappOptIn: whatsappOptIn !== undefined ? Boolean(whatsappOptIn) : req.user?.whatsappOptIn,
        whatsappServices: cleanServices !== undefined ? cleanServices : (req.user?.whatsappServices || []),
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
      whatsappServices: Array.isArray(updatedUser.whatsappServices) ? updatedUser.whatsappServices : [],
      dailyMandiSubscribed: Boolean(updatedUser.dailyMandiSubscribed),
      dailyUpdatesSubscribed: Boolean(updatedUser.dailyUpdatesSubscribed),
      preferredLanguage: updatedUser.preferredLanguage || 'en',
      welcomeResult
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Inspect live Meta WhatsApp Cloud API phone number, token health & recent failures
 * GET /api/whatsapp/diagnostics
 */
exports.getWhatsAppDiagnostics = async (req, res) => {
  try {
    const diagnostics = await getMetaDiagnostics();
    const recentFailures = (memoryStore.whatsappLogs || [])
      .filter((l) => l.status === 'FAILED_META' || l.status === 'DELIVERY_FAILED' || l.status === 'FAILED_TWILIO')
      .slice(0, 10);

    return res.json({
      success: true,
      ...diagnostics,
      recentFailures
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Send a live WhatsApp test message (hello_world template or role welcome) to verify real phone delivery
 * POST /api/whatsapp/send-test
 */
exports.sendRealWhatsAppTest = async (req, res) => {
  try {
    const freshUser = (await resolveFreshUser({ user: req.user })) || req.user;
    const isAdmin = req.user && ['ADMIN', 'SUPER_ADMIN'].includes(req.user.role);
    const requestedPhone = isAdmin && req.body?.phone ? String(req.body.phone).trim() : '';
    const targetPhone = requestedPhone || freshUser?.whatsappNumber || freshUser?.phone || '';

    if (!targetPhone) {
      return res.status(400).json({
        success: false,
        message: 'No phone or WhatsApp number provided.'
      });
    }

    const mode = String(req.body?.mode || 'template').toLowerCase();
    const lang = freshUser?.preferredLanguage || 'en';

    if (mode === 'template') {
      const templateName = String(req.body?.templateName || process.env.WHATSAPP_TEMPLATE_NAME || 'hello_world').trim();
      const templateLang = String(req.body?.templateLang || process.env.WHATSAPP_TEMPLATE_LANG || 'en_US').trim();
      const result = await sendWhatsAppMessage({
        to: targetPhone,
        message: `Meta Template Test (${templateName}) sent to ${targetPhone}. Reply "hi" on WhatsApp to open 24h AgriSmart bot menu.`,
        userId: freshUser?._id || freshUser?.id || null,
        eventType: 'LIVE_TEST_TEMPLATE',
        lang,
        templateName,
        templateLang,
        forceTemplate: true
      });
      return res.json({ success: true, ...result });
    }

    const customMessage = String(req.body?.message || '').trim();
    const message = customMessage || buildRoleWelcomeMessage(freshUser, lang);
    const result = await sendWhatsAppMessage({
      to: targetPhone,
      message,
      userId: freshUser?._id || freshUser?.id || null,
      eventType: mode === 'welcome' ? 'LIVE_TEST_WELCOME' : 'LIVE_TEST_TEXT',
      lang
    });
    return res.json({ success: true, ...result });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
