const axios = require('axios');
const mongoose = require('mongoose');
const User = require('../models/User');
const Request = require('../models/Request');
const { Notification } = require('../models/NotificationAudit');
const { memoryStore } = require('../config/db');
const mandiController = require('../controllers/mandiController');
const weatherController = require('../controllers/weatherController');
const { getDistrictSupport } = require('../controllers/districtServiceController');
const {
  normalizeLang,
  getLocalizedRoleLabel,
  getLocalizedServiceTitle,
  formatWaTemplate
} = require('./whatsappTranslations');

/**
 * Invoke an existing Express controller handler internally without duplicating logic.
 */
const callController = (fn, req) =>
  new Promise((resolve, reject) => {
    const res = {
      statusCode: 200,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(payload) {
        resolve({ status: this.statusCode, data: payload });
      }
    };
    Promise.resolve(fn(req, res)).catch(reject);
  });

/**
 * Normalize phone number to last 10 digits for reliable matching across formats.
 */
const normalizePhone10 = (raw = '') => {
  const digits = String(raw || '').replace(/^whatsapp:/i, '').replace(/\D/g, '');
  if (digits.length > 10) return digits.slice(-10);
  return digits;
};

/**
 * Format phone to E.164 (defaults Indian 10-digit numbers to +91).
 */
const toE164 = (raw = '') => {
  const cleaned = String(raw || '').replace(/^whatsapp:/i, '').trim();
  const digits = cleaned.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `+91${digits}`;
  if (cleaned.startsWith('+')) return `+${digits}`;
  return `+${digits}`;
};

const ROLE_CONFIG = {
  FARMER: {
    label: 'Farmer',
    emoji: '👨‍🌾',
    services: [
      { key: 'mandi', title: 'Live Mandi Prices (All India & District)', cmd: 'MANDI' },
      { key: 'weather', title: 'Local Live Weather & Crop Advisory', cmd: 'WEATHER' },
      { key: 'fertilizers', title: 'Fertilizers, Seeds & Pesticides Booking', cmd: 'BOOK FERTILIZER' },
      { key: 'equipment', title: 'Tractor, Harvester & Drone Rentals', cmd: 'BOOK EQUIPMENT' },
      { key: 'services', title: 'Soil Testing, Spraying & Farm Services', cmd: 'BOOK SERVICE' },
      { key: 'requests', title: 'My Requests & Live Status Tracking', cmd: 'REQUESTS' }
    ]
  },
  CONSUMER: {
    label: 'Consumer',
    emoji: '🛒',
    services: [
      { key: 'market', title: 'Fresh Farm Produce Prices (Mandi Live)', cmd: 'MANDI' },
      { key: 'book_produce', title: 'Order Fresh Vegetables, Fruits & Grains', cmd: 'BOOK PRODUCE' },
      { key: 'requests', title: 'My Orders & Delivery Tracking', cmd: 'REQUESTS' },
      { key: 'weather', title: 'Local District Weather Update', cmd: 'WEATHER' },
      { key: 'support', title: 'District AgriSmart Support Hotline', cmd: 'SUPPORT' }
    ]
  },
  AGRI_SHOP: {
    label: 'Agri Shop Partner',
    emoji: '🏪',
    services: [
      { key: 'requests', title: 'Incoming Shop Orders & Farmer Requests', cmd: 'REQUESTS' },
      { key: 'accept', title: 'Accept Assigned Order (ACCEPT <REQ_ID>)', cmd: 'ACCEPT' },
      { key: 'dispatch', title: 'Mark Order Dispatched (COMPLETE <REQ_ID>)', cmd: 'COMPLETE' },
      { key: 'mandi', title: 'District Crop & Commodity Rates', cmd: 'MANDI' },
      { key: 'support', title: 'District Admin Support Hotline', cmd: 'SUPPORT' }
    ]
  },
  EQUIPMENT_PROVIDER: {
    label: 'Equipment Provider',
    emoji: '🚜',
    services: [
      { key: 'requests', title: 'Incoming Tractor / Harvester Bookings', cmd: 'REQUESTS' },
      { key: 'accept', title: 'Accept Rental Booking (ACCEPT <REQ_ID>)', cmd: 'ACCEPT' },
      { key: 'complete', title: 'Complete Rental Job (COMPLETE <REQ_ID>)', cmd: 'COMPLETE' },
      { key: 'weather', title: 'Field Weather & Rain Forecast', cmd: 'WEATHER' },
      { key: 'support', title: 'District Admin Support Hotline', cmd: 'SUPPORT' }
    ]
  },
  AQUACULTURE_PROVIDER: {
    label: 'Aquaculture & Fisheries',
    emoji: '🐟',
    services: [
      { key: 'mandi', title: 'Live Fish, Carp & Shrimp Mandi Rates', cmd: 'MANDI FISH' },
      { key: 'weather', title: 'Pond Weather & Temperature Advisory', cmd: 'WEATHER' },
      { key: 'aqua_lab', title: 'Water Quality Lab & Disease Testing', cmd: 'BOOK WATER TEST' },
      { key: 'aqua_feed', title: 'Shrimp/Fish Feeds, PL Seed & Aerators', cmd: 'BOOK AQUA FEED' },
      { key: 'requests', title: 'My Aquaculture Bookings & Status', cmd: 'REQUESTS' },
      { key: 'support', title: 'Coastal Fisheries Support Hotline', cmd: 'SUPPORT' }
    ]
  },
  AQUACULTURE: {
    label: 'Aquaculture & Fisheries',
    emoji: '🐟',
    services: [
      { key: 'mandi', title: 'Live Fish, Carp & Shrimp Mandi Rates', cmd: 'MANDI FISH' },
      { key: 'weather', title: 'Pond Weather & Temperature Advisory', cmd: 'WEATHER' },
      { key: 'aqua_lab', title: 'Water Quality Lab & Disease Testing', cmd: 'BOOK WATER TEST' },
      { key: 'aqua_feed', title: 'Shrimp/Fish Feeds, PL Seed & Aerators', cmd: 'BOOK AQUA FEED' },
      { key: 'requests', title: 'My Aquaculture Bookings & Status', cmd: 'REQUESTS' },
      { key: 'support', title: 'Coastal Fisheries Support Hotline', cmd: 'SUPPORT' }
    ]
  },
  SERVICE_PROVIDER: {
    label: 'Technical Service Provider',
    emoji: '🛠️',
    services: [
      { key: 'requests', title: 'Assigned Soil, Drone & Repair Jobs', cmd: 'REQUESTS' },
      { key: 'accept', title: 'Accept Service Job (ACCEPT <REQ_ID>)', cmd: 'ACCEPT' },
      { key: 'complete', title: 'Mark Service Completed (COMPLETE <REQ_ID>)', cmd: 'COMPLETE' },
      { key: 'weather', title: 'Spraying Wind & Weather Check', cmd: 'WEATHER' },
      { key: 'support', title: 'District Admin Support Hotline', cmd: 'SUPPORT' }
    ]
  },
  DELIVERY_PARTNER: {
    label: 'Delivery Partner',
    emoji: '🚚',
    services: [
      { key: 'requests', title: 'Assigned Pickups & Delivery Queue', cmd: 'REQUESTS' },
      { key: 'pickup', title: 'Confirm Pickup (PICKUP <REQ_ID>)', cmd: 'PICKUP' },
      { key: 'deliver', title: 'Confirm Delivery Done (DELIVER <REQ_ID>)', cmd: 'DELIVER' },
      { key: 'weather', title: 'Route Weather & Rain Alert', cmd: 'WEATHER' },
      { key: 'support', title: 'District Logistics Hotline', cmd: 'SUPPORT' }
    ]
  }
};

const getRoleConfig = (role = 'FARMER', lang = 'en') => {
  const key = String(role || 'FARMER').toUpperCase();
  const base = ROLE_CONFIG[key] || ROLE_CONFIG.FARMER;
  return {
    emoji: base.emoji,
    label: getLocalizedRoleLabel(key, lang),
    services: base.services.map((s) => ({
      ...s,
      title: getLocalizedServiceTitle(s.key, s.title, lang)
    }))
  };
};

const ROLE_DAILY_TOPICS = {
  FARMER: [
    { key: 'mandi', label: 'Daily Mandi Prices', cmd: 'DAILY MANDI' },
    { key: 'weather', label: 'Daily Weather & Spray Alert', cmd: 'DAILY WEATHER' },
    { key: 'requests', label: 'Crop Sale & Service Updates', cmd: 'DAILY REQUESTS' }
  ],
  CONSUMER: [
    { key: 'fresh_crops', label: 'Daily Fresh Farm Crops', cmd: 'DAILY CROPS' },
    { key: 'mandi', label: 'Daily Produce & Mandi Rates', cmd: 'DAILY MANDI' },
    { key: 'requests', label: 'Order & Delivery Updates', cmd: 'DAILY REQUESTS' }
  ],
  AGRI_SHOP: [
    { key: 'requests', label: 'Daily Fertilizer & Seed Orders', cmd: 'DAILY REQUESTS' },
    { key: 'mandi', label: 'District Crop & Input Trends', cmd: 'DAILY MANDI' },
    { key: 'weather', label: 'Local Farming Weather', cmd: 'DAILY WEATHER' }
  ],
  EQUIPMENT_PROVIDER: [
    { key: 'requests', label: 'Daily Tractor & Drone Rental Requests', cmd: 'DAILY REQUESTS' },
    { key: 'weather', label: 'Field Weather & Rain Alert', cmd: 'DAILY WEATHER' }
  ],
  AQUACULTURE_PROVIDER: [
    { key: 'mandi', label: 'Daily Fish & Shrimp Rates', cmd: 'DAILY MANDI' },
    { key: 'weather', label: 'Coastal Weather & Pond Alert', cmd: 'DAILY WEATHER' },
    { key: 'requests', label: 'Aqua Feed & Service Bookings', cmd: 'DAILY REQUESTS' }
  ],
  AQUACULTURE: [
    { key: 'mandi', label: 'Daily Fish & Shrimp Rates', cmd: 'DAILY MANDI' },
    { key: 'weather', label: 'Coastal Weather & Pond Alert', cmd: 'DAILY WEATHER' },
    { key: 'requests', label: 'Aqua Feed & Service Bookings', cmd: 'DAILY REQUESTS' }
  ],
  SERVICE_PROVIDER: [
    { key: 'requests', label: 'Daily Soil, Drone & Repair Jobs', cmd: 'DAILY REQUESTS' },
    { key: 'weather', label: 'Spraying Wind & Weather Check', cmd: 'DAILY WEATHER' }
  ],
  DELIVERY_PARTNER: [
    { key: 'requests', label: 'Daily Pickup & Delivery Queue', cmd: 'DAILY REQUESTS' },
    { key: 'weather', label: 'Route Weather & Rain Alert', cmd: 'DAILY WEATHER' }
  ]
};

const getRoleDailyTopics = (role = 'FARMER') => {
  const key = String(role || 'FARMER').toUpperCase();
  return ROLE_DAILY_TOPICS[key] || ROLE_DAILY_TOPICS.FARMER;
};

/**
 * Resolve fresh user record from MongoDB or memoryStore by id.
 */
const resolveFreshUser = async ({ user = null, userId = null }) => {
  const uid = userId || user?._id || user?.id;
  let dbUser = null;

  if (uid && mongoose.connection.readyState === 1 && mongoose.isValidObjectId(uid)) {
    try {
      dbUser = await User.findById(uid).select('-password');
    } catch (e) {
      dbUser = null;
    }
  }
  if (dbUser) return dbUser;

  if (uid) {
    const memUser = (memoryStore.users || []).find(
      (u) => String(u._id || u.id) === String(uid)
    );
    if (memUser) return memUser;
  }

  return user;
};

const isMandiOptInRole = (role = '') =>
  ['FARMER', 'AQUACULTURE', 'AQUACULTURE_PROVIDER'].includes(String(role || '').toUpperCase());

const isAquaRole = (role = '') =>
  ['AQUACULTURE', 'AQUACULTURE_PROVIDER'].includes(String(role || '').toUpperCase());

const getTodayDateKey = () => new Date().toISOString().split('T')[0];

const persistUserWhatsAppFields = async (user, fields = {}) => {
  const uid = user?._id || user?.id;
  Object.assign(user, fields);

  if (uid && mongoose.connection.readyState === 1 && mongoose.isValidObjectId(uid)) {
    try {
      await User.findByIdAndUpdate(uid, fields);
    } catch (e) {}
  }

  const memIdx = (memoryStore.users || []).findIndex(
    (u) => String(u._id || u.id) === String(uid) || normalizePhone10(u.phone) === normalizePhone10(user?.phone)
  );
  if (memIdx >= 0) {
    Object.assign(memoryStore.users[memIdx], fields);
  }
};

/**
 * Build the personalized, district-scoped, localized role welcome & menu WhatsApp message.
 */
const buildRoleWelcomeMessage = (user, langOverride = null) => {
  const lang = normalizeLang(langOverride || user?.preferredLanguage || 'en');
  const cfg = getRoleConfig(user?.role, lang);
  const name = user?.name || 'Member';
  const district = user?.district || 'All India';
  const statePart = user?.state ? `, ${user.state}` : '';
  const location = user?.district ? ` (${district}${statePart})` : '';

  const serviceLines = cfg.services
    .map((s, idx) => {
      const tag = formatWaTemplate(lang, 'replyTag', { num: idx + 1, cmd: s.cmd });
      return `${idx + 1}. ${s.title}  [${tag}]`;
    })
    .join('\n');

  const lines = [
    formatWaTemplate(lang, 'welcome', { name, location, emoji: cfg.emoji, role: cfg.label }),
    formatWaTemplate(lang, 'districtLine', { district, statePart }),
    ``,
    formatWaTemplate(lang, 'servicesHeader', { role: cfg.label }),
    serviceLines,
    ``,
    formatWaTemplate(lang, 'footer', { district })
  ];

  const dailyTopics = getRoleDailyTopics(user?.role);
  const selectedKeys = Array.isArray(user?.whatsappServices) ? user.whatsappServices : [];
  if (isMandiOptInRole(user?.role) && user?.dailyMandiSubscribed !== true && !selectedKeys.includes('mandi')) {
    const askKey = isAquaRole(user?.role) ? 'dailyMandiAskAqua' : 'dailyMandiAskFarmer';
    lines.push('', formatWaTemplate(lang, askKey, { district }));
  } else if (user?.dailyUpdatesSubscribed !== true && selectedKeys.length === 0) {
    const topicNames = dailyTopics.map((t) => `*${t.cmd}* (${t.label})`).join(', ');
    lines.push('', `🔔 Reply *YES* for Daily *${cfg.label}* updates in ${district}, or choose: ${topicNames}.`);
  } else if (selectedKeys.length > 0) {
    const activeLabels = dailyTopics.filter((t) => selectedKeys.includes(t.key)).map((t) => t.label);
    if (activeLabels.length > 0) {
      lines.push('', `✅ Active Daily WhatsApp Alerts: *${activeLabels.join(', ')}*`);
    }
  }

  return lines.join('\n');
};

const getMetaConfig = () => {
  const token = String(process.env.WHATSAPP_TOKEN || '')
    .trim()
    .replace(/^Bearer\s+/i, '')
    .replace(/^["']|["']$/g, '');
  const phoneNumberId = String(process.env.WHATSAPP_PHONE_NUMBER_ID || '')
    .trim()
    .replace(/^["']|["']$/g, '');
  const apiVersion = String(process.env.WHATSAPP_API_VERSION || 'v20.0').trim();
  return { token, phoneNumberId, apiVersion };
};

const formatMetaErrorHint = (code, fallbackMsg = '') => {
  const num = Number(code);
  if (num === 131030) {
    return `[#131030] Recipient number is not in your Meta Test Number allowed list. Add it under Meta Developers -> WhatsApp -> API Setup -> "To" (Manage phone number list), or connect a verified live number. (${fallbackMsg})`;
  }
  if (num === 131047) {
    return `[#131047] 24-hour customer window closed. Ask the user to send "hi" to your WhatsApp number first, or send an approved Meta template (e.g. hello_world). (${fallbackMsg})`;
  }
  if (num === 131026) {
    return `[#131026] Message undeliverable — check that the recipient has active WhatsApp, valid country code (+91...), and has not blocked business messages. (${fallbackMsg})`;
  }
  if (num === 131042 || num === 131048) {
    return `[#${num}] Meta Business eligibility or payment configuration issue. Check WhatsApp Manager -> Payment settings. (${fallbackMsg})`;
  }
  if (num === 131000 || num === 133010 || num === 131009) {
    return `[#${num}] Sender Phone Number ID is not verified/connected on Cloud API yet. Complete OTP verification & registration in WhatsApp Manager. (${fallbackMsg})`;
  }
  if (num === 190) {
    return `[#190] Meta WHATSAPP_TOKEN is invalid or expired. Generate a permanent System User token in Meta Business Settings. (${fallbackMsg})`;
  }
  return code ? `[#${code}] ${fallbackMsg}` : String(fallbackMsg || 'Unknown Meta delivery error');
};

/**
 * Inspect live Meta Cloud API Phone Number & Token status (without exposing secret token).
 */
const getMetaDiagnostics = async () => {
  const { token, phoneNumberId, apiVersion } = getMetaConfig();
  const provider = getConfiguredProvider();
  const publicNumber = String(process.env.WHATSAPP_PUBLIC_NUMBER || '').trim();
  const verifyTokenSet = Boolean(String(process.env.WHATSAPP_VERIFY_TOKEN || '').trim());

  const result = {
    provider,
    apiVersion,
    env: {
      hasToken: Boolean(token),
      hasPhoneNumberId: Boolean(phoneNumberId),
      hasVerifyToken: verifyTokenSet,
      hasPublicNumber: Boolean(publicNumber),
      phoneNumberId: phoneNumberId || null,
      publicNumber: publicNumber || null
    },
    phoneNumberInfo: null,
    tokenInfo: null,
    canSendLive: false,
    setupHint: ''
  };

  if (provider !== 'meta') {
    result.setupHint =
      provider === 'twilio'
        ? 'Twilio WhatsApp provider is active.'
        : 'WHATSAPP_TOKEN or WHATSAPP_PHONE_NUMBER_ID is missing on this server — running in Preview Mode.';
    return result;
  }

  try {
    const phoneResp = await axios.get(
      `https://graph.facebook.com/${apiVersion}/${phoneNumberId}?fields=display_phone_number,verified_name,code_verification_status,quality_rating,status,name_status,platform_type`,
      { headers: { Authorization: `Bearer ${token}` }, timeout: 6000 }
    );
    result.phoneNumberInfo = phoneResp.data || null;
  } catch (err) {
    const metaErr = err.response?.data?.error;
    result.phoneNumberError = formatMetaErrorHint(metaErr?.code || err.response?.status, metaErr?.message || err.message);
  }

  try {
    const tokResp = await axios.get(
      `https://graph.facebook.com/${apiVersion}/debug_token?input_token=${encodeURIComponent(token)}&access_token=${encodeURIComponent(token)}`,
      { timeout: 6000 }
    );
    const d = tokResp.data?.data || {};
    result.tokenInfo = {
      isValid: Boolean(d.is_valid),
      type: d.type || null,
      application: d.application || null,
      expiresAt: d.expires_at ?? null,
      neverExpires: d.expires_at === 0,
      scopes: Array.isArray(d.scopes) ? d.scopes : []
    };
  } catch (err) {
    const metaErr = err.response?.data?.error;
    result.tokenError = formatMetaErrorHint(metaErr?.code || err.response?.status, metaErr?.message || err.message);
  }

  const info = result.phoneNumberInfo;
  if (info) {
    const isConnected = info.status === 'CONNECTED';
    const isTestNumber = String(info.verified_name || '').toLowerCase() === 'test number';
    result.canSendLive = Boolean(isConnected && result.tokenInfo?.isValid !== false);
    if (!isConnected || info.code_verification_status !== 'VERIFIED') {
      result.setupHint = `Phone ${info.display_phone_number || phoneNumberId} is ${info.status || 'NOT_CONNECTED'} (${info.code_verification_status || 'NOT_VERIFIED'}). Complete OTP verification & Cloud API registration in Meta WhatsApp Manager.`;
    } else if (isTestNumber) {
      result.setupHint = `Meta Test Number (${info.display_phone_number}) is CONNECTED. It can message up to 5 recipient numbers added under Meta App -> WhatsApp -> API Setup -> "To", and those recipients must reply "hi" (or receive "hello_world" template first).`;
    } else {
      result.setupHint = `Live WhatsApp Business number ${info.display_phone_number} (${info.verified_name}) is CONNECTED.`;
    }
  } else if (result.phoneNumberError) {
    result.setupHint = result.phoneNumberError;
  }

  return result;
};

/**
 * Detect which real WhatsApp API provider is configured in environment variables.
 */
const getConfiguredProvider = () => {
  const { token, phoneNumberId } = getMetaConfig();
  if (token && phoneNumberId) {
    return 'meta';
  }
  if (
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_WHATSAPP_FROM
  ) {
    return 'twilio';
  }
  return 'sandbox_preview';
};

/**
 * Log WhatsApp messages in memoryStore (and keep newest 200 entries).
 */
const recordWhatsAppLog = (entry) => {
  if (!Array.isArray(memoryStore.whatsappLogs)) {
    memoryStore.whatsappLogs = [];
  }
  const logItem = {
    _id: `wa_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    createdAt: new Date().toISOString(),
    ...entry
  };
  memoryStore.whatsappLogs.unshift(logItem);
  if (memoryStore.whatsappLogs.length > 200) {
    memoryStore.whatsappLogs.length = 200;
  }
  return logItem;
};

/**
 * Send a WhatsApp message via Meta Cloud API, Twilio WhatsApp, or store in preview feed if keys aren't set yet.
 */
const sendWhatsAppMessage = async ({
  to,
  message,
  userId = null,
  eventType = 'NOTIFICATION',
  lang = 'en',
  templateName = '',
  templateLang = '',
  forceTemplate = false
}) => {
  const e164 = toE164(to);
  const norm10 = normalizePhone10(to);
  if (!e164 || (!message && !forceTemplate)) {
    return { delivered: false, status: 'SKIPPED_INVALID_RECIPIENT', to: e164 };
  }

  const provider = getConfiguredProvider();
  let status = 'LOGGED_PREVIEW';
  let providerMessageId = null;
  let errorDetail = null;
  let errorCode = null;
  let templateFallbackSent = false;
  let effectiveMessage = message || '';

  if (provider === 'meta') {
    const { token, phoneNumberId, apiVersion } = getMetaConfig();
    const url = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`;
    const metaTo = e164.replace(/^\+/, '');
    const metaHeaders = {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
    const resolvedTemplateName = String(templateName || process.env.WHATSAPP_TEMPLATE_NAME || 'hello_world').trim();
    const resolvedTemplateLang = String(templateLang || process.env.WHATSAPP_TEMPLATE_LANG || 'en_US').trim();

    if (forceTemplate) {
      try {
        const tplResp = await axios.post(
          url,
          {
            messaging_product: 'whatsapp',
            to: metaTo,
            type: 'template',
            template: {
              name: resolvedTemplateName,
              language: { code: resolvedTemplateLang }
            }
          },
          { headers: metaHeaders, timeout: 8000 }
        );
        status = 'SENT_META_TEMPLATE';
        templateFallbackSent = true;
        providerMessageId = tplResp.data?.messages?.[0]?.id || null;
        if (!effectiveMessage) {
          effectiveMessage = `[Meta Template: ${resolvedTemplateName} (${resolvedTemplateLang})]`;
        }
      } catch (tplErr) {
        const metaErr = tplErr.response?.data?.error;
        errorCode = metaErr?.code || tplErr.response?.status || null;
        errorDetail = formatMetaErrorHint(errorCode, metaErr?.message || tplErr.message);
        status = 'FAILED_META';
        console.warn('⚠️ Meta WhatsApp template send error:', errorDetail);
      }
    } else {
      try {
        const resp = await axios.post(
          url,
          {
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: metaTo,
            type: 'text',
            text: { preview_url: false, body: message }
          },
          { headers: metaHeaders, timeout: 8000 }
        );
        status = 'SENT_META';
        providerMessageId = resp.data?.messages?.[0]?.id || null;
      } catch (err) {
        const metaErr = err.response?.data?.error;
        errorCode = metaErr?.code || err.response?.status || null;
        const baseMsg = metaErr?.message || err.message;
        errorDetail = formatMetaErrorHint(errorCode, baseMsg);
        status = 'FAILED_META';
        console.warn('⚠️ Meta WhatsApp send error:', errorDetail);

        // If Meta blocks free-form text outside the 24-hour window (#131047), fall back to an approved template
        if (Number(errorCode) === 131047 && process.env.WHATSAPP_TEMPLATE_FALLBACK !== 'false') {
          try {
            const tplResp = await axios.post(
              url,
              {
                messaging_product: 'whatsapp',
                to: metaTo,
                type: 'template',
                template: {
                  name: resolvedTemplateName,
                  language: { code: resolvedTemplateLang }
                }
              },
              { headers: metaHeaders, timeout: 8000 }
            );
            status = 'SENT_META_TEMPLATE';
            templateFallbackSent = true;
            providerMessageId = tplResp.data?.messages?.[0]?.id || null;
            errorDetail = `24h window closed for text (#131047); sent "${resolvedTemplateName}" template so user can reply and unlock chat.`;
          } catch (tplErr) {
            const tplMetaErr = tplErr.response?.data?.error;
            const tplCode = tplMetaErr?.code || tplErr.response?.status || '';
            const tplMsg = tplMetaErr?.message || tplErr.message;
            errorDetail = `${errorDetail} | Template fallback failed: ${formatMetaErrorHint(tplCode, tplMsg)}`;
          }
        }
      }
    }
  } else if (provider === 'twilio') {
    try {
      const sid = process.env.TWILIO_ACCOUNT_SID;
      const auth = process.env.TWILIO_AUTH_TOKEN;
      const from = process.env.TWILIO_WHATSAPP_FROM.startsWith('whatsapp:')
        ? process.env.TWILIO_WHATSAPP_FROM
        : `whatsapp:${process.env.TWILIO_WHATSAPP_FROM}`;
      const params = new URLSearchParams();
      params.append('To', `whatsapp:${e164}`);
      params.append('From', from);
      params.append('Body', message);

      const resp = await axios.post(
        `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
        params.toString(),
        {
          headers: {
            Authorization: `Basic ${Buffer.from(`${sid}:${auth}`).toString('base64')}`,
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          timeout: 8000
        }
      );
      status = 'SENT_TWILIO';
      providerMessageId = resp.data?.sid || null;
    } catch (err) {
      status = 'FAILED_TWILIO';
      errorDetail = err.response?.data?.message || err.message;
      console.warn('⚠️ Twilio WhatsApp send error:', errorDetail);
    }
  }

  const logEntry = recordWhatsAppLog({
    direction: 'OUTBOUND',
    provider,
    status,
    eventType,
    lang: normalizeLang(lang),
    userId: userId ? String(userId) : null,
    phone10: norm10,
    to: e164,
    message: effectiveMessage,
    providerMessageId,
    errorCode,
    errorDetail,
    templateFallbackSent
  });

  return {
    delivered: status.startsWith('SENT_'),
    provider,
    status,
    to: e164,
    message: effectiveMessage,
    errorCode,
    errorDetail,
    templateFallbackSent,
    log: logEntry
  };
};

/**
 * Find user in MongoDB or memoryStore by phone or whatsappNumber (matching last 10 digits).
 */
const findUserByPhone = async (rawPhone) => {
  const p10 = normalizePhone10(rawPhone);
  if (!p10) return null;

  if (mongoose.connection.readyState === 1) {
    try {
      const regex = new RegExp(`${p10}$`);
      const dbUser = await User.findOne({
        $or: [{ phone: regex }, { whatsappNumber: regex }, { phone: rawPhone }, { whatsappNumber: rawPhone }]
      }).select('-password');
      if (dbUser) return dbUser;
    } catch (err) {
      console.warn('⚠️ WhatsApp user lookup warning:', err.message);
    }
  }

  return (
    (memoryStore.users || []).find(
      (u) => normalizePhone10(u.whatsappNumber || u.phone) === p10 || normalizePhone10(u.phone) === p10
    ) || null
  );
};

/**
 * Send raw WhatsApp message to user when opted in (uses latest DB/memoryStore record).
 */
const notifyUserOnWhatsApp = async ({ user = null, userId = null, message, eventType = 'UPDATE' }) => {
  try {
    const targetUser = await resolveFreshUser({ user, userId });
    if (!targetUser) return null;
    if (targetUser.whatsappOptIn === false) return { delivered: false, status: 'OPTED_OUT' };

    const targetNumber = targetUser.whatsappNumber || targetUser.phone;
    if (!targetNumber) return null;

    return await sendWhatsAppMessage({
      to: targetNumber,
      message,
      userId: targetUser._id || targetUser.id,
      eventType,
      lang: targetUser.preferredLanguage || 'en'
    });
  } catch (err) {
    console.warn('⚠️ notifyUserOnWhatsApp error:', err.message);
    return null;
  }
};

/**
 * Send localized WhatsApp notification using user's selected preferredLanguage and district.
 */
const notifyUserWithTemplate = async ({
  user = null,
  userId = null,
  eventType = 'UPDATE',
  templateKey,
  vars = {},
  extraLines = []
}) => {
  try {
    const targetUser = await resolveFreshUser({ user, userId });
    if (!targetUser) return null;
    if (targetUser.whatsappOptIn === false) return { delivered: false, status: 'OPTED_OUT' };

    const targetNumber = targetUser.whatsappNumber || targetUser.phone;
    if (!targetNumber) return null;

    const lang = normalizeLang(targetUser.preferredLanguage || 'en');
    const mergedVars = {
      name: targetUser.name || 'Member',
      district: targetUser.district || 'India',
      role: getLocalizedRoleLabel(targetUser.role, lang),
      ...vars
    };

    const body = [formatWaTemplate(lang, templateKey, mergedVars), ...extraLines.filter(Boolean)].join('\n');

    return await sendWhatsAppMessage({
      to: targetNumber,
      message: body,
      userId: targetUser._id || targetUser.id,
      eventType,
      lang
    });
  } catch (err) {
    console.warn('⚠️ notifyUserWithTemplate error:', err.message);
    return null;
  }
};

const sendWelcomeWhatsApp = async (user) => {
  const fresh = await resolveFreshUser({ user });
  if (!fresh || fresh.whatsappOptIn === false) return null;
  const welcomeText = buildRoleWelcomeMessage(fresh);
  return await notifyUserOnWhatsApp({
    user: fresh,
    message: welcomeText,
    eventType: 'WELCOME_REGISTRATION'
  });
};

/**
 * Build Registration + Pending Admin Approval + Full Role Services message.
 */
const buildRegistrationPendingMessage = (user, langOverride = null) => {
  const lang = normalizeLang(langOverride || user?.preferredLanguage || 'en');
  const cfg = getRoleConfig(user?.role, lang);
  const name = user?.name || 'Member';
  const district = user?.district || 'All India';
  const statePart = user?.state ? `, ${user.state}` : '';

  const serviceLines = cfg.services
    .map((s, idx) => `${idx + 1}. ${s.title}  [*${s.cmd}*]`)
    .join('\n');

  const dailyTopics = getRoleDailyTopics(user?.role);
  const selectedKeys = Array.isArray(user?.whatsappServices) ? user.whatsappServices : [];
  const selectedLabels = dailyTopics
    .filter((t) => selectedKeys.includes(t.key) || (t.key === 'mandi' && user?.dailyMandiSubscribed))
    .map((t) => t.label);

  const lines = [
    `👋 Hi *${name}*, welcome to *AgriSmart*!`,
    `Role: ${cfg.emoji} *${cfg.label}* | Location: *${district}${statePart}*`,
    ``,
    `⏳ *Status: PENDING Admin Approval*`,
    `Your registration details have been received. Once Admin approves your account, you can log in and receive every live update directly on this WhatsApp number.`,
    ``,
    `*Services Available for Your Role (${cfg.label}):*`,
    serviceLines
  ];

  if (selectedLabels.length > 0) {
    lines.push('', `✅ *Selected Daily WhatsApp Updates:* ${selectedLabels.join(', ')}`);
  } else {
    lines.push('', `🔔 Reply *YES* or *DAILY MANDI* / *DAILY WEATHER* / *DAILY REQUESTS* to choose your daily WhatsApp updates once approved.`);
  }

  return lines.join('\n');
};

/**
 * Send immediate Registration + Pending Admin Approval + Full Role Services message on WhatsApp.
 */
const sendRegistrationPendingWelcome = async (user) => {
  const fresh = await resolveFreshUser({ user });
  if (!fresh || fresh.whatsappOptIn === false) return null;

  return await notifyUserOnWhatsApp({
    user: fresh,
    message: buildRegistrationPendingMessage(fresh),
    eventType: 'REGISTRATION_PENDING_WELCOME'
  });
};

const getMandiSummaryText = async (user, extraQuery = '') => {
  const lang = normalizeLang(user?.preferredLanguage || 'en');
  const q = extraQuery.trim();
  const district = user?.district || 'Guntur';
  const isAqua =
    String(user?.role || '').toUpperCase().includes('AQUA') ||
    /fish|carp|prawn|shrimp|rohu|katla|aqua/i.test(q);

  const reqMock = {
    query: {
      state: user?.state || '',
      district,
      category: isAqua ? 'Fish & Aquaculture' : '',
      crop: q && !/fish|aqua/i.test(q) ? q : ''
    }
  };
  const { data } = await callController(mandiController.getMandiPrices, reqMock);
  const rows = (data?.data || data?.prices || data?.rates || []).slice(0, 6);

  const header = formatWaTemplate(lang, 'mandiTitle', { district });
  if (rows.length === 0) {
    return `${header}\n${formatWaTemplate(lang, 'mandiEmpty', { district })}`;
  }

  const lines = rows.map((r, i) => {
    const kgInfo = r.modalPricePerKg ? ` (₹${r.modalPricePerKg}/kg)` : '';
    return `${i + 1}. *${r.commodity}* — ₹${r.modalPrice}/qtl${kgInfo} @ ${r.market || r.district || district}`;
  });

  return `${header}\n${lines.join('\n')}`;
};

const getWeatherSummaryText = async (user, districtOverride = '') => {
  const lang = normalizeLang(user?.preferredLanguage || 'en');
  const targetDistrict = (districtOverride || user?.district || 'Guntur').trim();
  const { data } = await callController(weatherController.getWeather, {
    query: { district: targetDistrict, state: user?.state || '' }
  });
  const w = data?.weather;
  if (!w) {
    return formatWaTemplate(lang, 'weatherUnavailable', { district: targetDistrict });
  }
  const districtLabel = data.district || targetDistrict;
  return [
    formatWaTemplate(lang, 'weatherTitle', { district: districtLabel }),
    `• ${formatWaTemplate(lang, 'temp')}: *${w.temp}°C* | ${formatWaTemplate(lang, 'condition')}: *${w.condition}*`,
    `• ${formatWaTemplate(lang, 'humidity')}: *${w.humidity}%* | ${formatWaTemplate(lang, 'wind')}: *${w.windSpeed} km/h*`,
    w.advisory ? `• ${formatWaTemplate(lang, 'advisory')}: ${w.advisory}` : ''
  ]
    .filter(Boolean)
    .join('\n');
};

const getSupportSummaryText = async (user) => {
  const lang = normalizeLang(user?.preferredLanguage || 'en');
  const district = user?.district || 'Guntur';
  const { data } = await callController(getDistrictSupport, {
    user,
    query: { district }
  });
  const svc = data?.data || data;
  if (!svc) return `📞 AgriSmart 24/7 Helpline: +91 88978 91181`;
  return [
    formatWaTemplate(lang, 'supportTitle', { district: svc.district || district }),
    `• ${formatWaTemplate(lang, 'hotline')}: *${svc.serviceNumber}*`,
    `• ${formatWaTemplate(lang, 'officer')}: ${svc.serviceTeamLead}`,
    `• ${formatWaTemplate(lang, 'hours')}: ${svc.operatingHours}`,
    `• ${formatWaTemplate(lang, 'office')}: ${svc.officeAddress}`
  ].join('\n');
};

const listUserRequestsForWhatsApp = async (user) => {
  const lang = normalizeLang(user?.preferredLanguage || 'en');
  const uid = String(user._id || user.id);
  const role = String(user.role || '').toUpperCase();
  const district = user.district || 'All India';
  const isProvider = ['AGRI_SHOP', 'EQUIPMENT_PROVIDER', 'SERVICE_PROVIDER', 'DELIVERY_PARTNER'].includes(role);

  let list = [];
  if (mongoose.connection.readyState === 1) {
    try {
      const orClauses = [{ requesterId: uid }, { assignedProviderId: uid }, { assignedDeliveryPartnerId: uid }];
      if (isProvider && user.district) {
        orClauses.push({ 'location.district': new RegExp(`^${user.district}$`, 'i') });
      }
      list = await Request.find({ $or: orClauses }).sort({ createdAt: -1 }).limit(8).lean();
    } catch (e) {
      list = [];
    }
  }

  if (list.length === 0) {
    list = (memoryStore.requests || [])
      .filter((r) => {
        const matchUser =
          String(r.requesterId) === uid ||
          String(r.assignedProviderId) === uid ||
          String(r.assignedDeliveryPartnerId) === uid;
        const matchDistrict =
          isProvider &&
          user.district &&
          String(r.location?.district || '').toLowerCase() === String(user.district).toLowerCase();
        return matchUser || matchDistrict;
      })
      .slice(0, 8);
  }

  if (list.length === 0) {
    return formatWaTemplate(lang, 'requestsEmpty', {
      name: user.name,
      role: getLocalizedRoleLabel(role, lang),
      district
    });
  }

  const lines = list.map((r, idx) => {
    const id = r.requestId || r._id;
    return `${idx + 1}. *${id}* | ${r.requestType} | *${r.status}*${r.totalAmount ? ` | ₹${r.totalAmount}` : ''}`;
  });

  return `${formatWaTemplate(lang, 'requestsTitle', { count: list.length, district })}\n${lines.join('\n')}`;
};

const createQuickRequestFromWhatsApp = async (user, detailsText) => {
  const lang = normalizeLang(user?.preferredLanguage || 'en');
  const details = detailsText.trim() || 'General AgriSmart Request';
  let requestType = 'GENERAL_ENQUIRY';
  if (/fertilizer|seed|pesticide|urea|dap/i.test(details)) requestType = 'FERTILIZER_ORDER';
  else if (/tractor|harvester|equipment|drone|rotavator/i.test(details)) requestType = 'EQUIPMENT_RENTAL';
  else if (/fish|shrimp|prawn|water|aqua|feed|pl seed/i.test(details)) requestType = 'AQUACULTURE_SERVICE';
  else if (/soil|spray|service|repair/i.test(details)) requestType = 'SERVICE_BOOKING';
  else if (/produce|tomato|onion|rice|buy|vegetable|fruit/i.test(details)) requestType = 'CONSUMER_ORDER';

  const requestId = `REQ-WA-${Math.floor(100000 + Math.random() * 900000)}`;
  const reqPayload = {
    requestId,
    requesterId: user._id || user.id,
    requesterName: user.name,
    requesterRole: user.role,
    requestType,
    items: [{ title: details, quantity: 1, unitPrice: 0 }],
    location: {
      state: user.state || 'Andhra Pradesh',
      district: user.district || 'Guntur',
      mandal: user.mandal || '',
      village: user.village || ''
    },
    totalAmount: 0,
    userNotes: `Booked via WhatsApp (${lang}): ${details}`,
    status: 'REQUESTED',
    paymentStatus: 'PENDING',
    statusHistory: [
      {
        status: 'REQUESTED',
        updatedBy: user._id || user.id,
        updatedByName: `${user.name} (WhatsApp)`,
        note: `Created via WhatsApp command: ${details}`,
        timestamp: new Date()
      }
    ],
    createdAt: new Date()
  };

  let savedReq = null;
  if (mongoose.connection.readyState === 1) {
    try {
      savedReq = await Request.create(reqPayload);
      await Notification.create({
        userId: user._id || user.id,
        title: `WhatsApp Request #${requestId}`,
        message: `Booked "${details}" via WhatsApp.`,
        type: 'REQUEST_UPDATE',
        link: `/requests/${savedReq._id}`
      });
    } catch (err) {
      console.warn('⚠️ WhatsApp Request.create warning:', err.message);
    }
  }

  const finalReq = savedReq ? (savedReq.toObject ? savedReq.toObject() : savedReq) : { _id: `mem_req_${Date.now()}`, ...reqPayload };
  if (!Array.isArray(memoryStore.requests)) memoryStore.requests = [];
  memoryStore.requests.unshift(finalReq);

  return formatWaTemplate(lang, 'reqCreated', {
    reqId: requestId,
    category: requestType.replace(/_/g, ' '),
    details,
    district: reqPayload.location.district
  });
};

const updateRequestStatusFromWhatsApp = async (user, actionWord, targetReqId) => {
  const role = String(user.role || '').toUpperCase();
  const isProvider = ['AGRI_SHOP', 'EQUIPMENT_PROVIDER', 'SERVICE_PROVIDER', 'DELIVERY_PARTNER', 'ADMIN', 'SUPER_ADMIN'].includes(role);
  if (!isProvider) {
    return `⚠️ Only Service Providers, Agri Shops, Equipment Providers, or Delivery Partners can update job status via WhatsApp.`;
  }

  const reqKey = targetReqId.trim();
  if (!reqKey) {
    return `Please specify a Request ID. Example: *${actionWord.toUpperCase()} REQ-AGR-123456*`;
  }

  let requestDoc = null;
  if (mongoose.connection.readyState === 1) {
    try {
      requestDoc = await Request.findOne({
        $or: [{ requestId: new RegExp(`^${reqKey}$`, 'i') }, ...(mongoose.isValidObjectId(reqKey) ? [{ _id: reqKey }] : [])]
      });
    } catch (e) {
      requestDoc = null;
    }
  }

  if (!requestDoc) {
    requestDoc = (memoryStore.requests || []).find(
      (r) => String(r.requestId || '').toLowerCase() === reqKey.toLowerCase() || String(r._id) === reqKey
    );
  }

  if (!requestDoc) {
    return `❌ Request *${reqKey}* was not found. Reply *REQUESTS* to view valid IDs.`;
  }

  const statusMap = {
    ACCEPT: 'ASSIGNED_PROVIDER',
    DISPATCH: 'IN_PROGRESS',
    PICKUP: 'OUT_FOR_DELIVERY',
    DELIVER: 'COMPLETED',
    COMPLETE: 'COMPLETED'
  };
  const newStatus = statusMap[actionWord.toUpperCase()] || 'IN_PROGRESS';

  requestDoc.status = newStatus;
  if (role === 'DELIVERY_PARTNER') {
    requestDoc.assignedDeliveryPartnerId = user._id || user.id;
    requestDoc.assignedDeliveryPartnerName = user.name;
  } else if (role !== 'ADMIN' && role !== 'SUPER_ADMIN') {
    requestDoc.assignedProviderId = user._id || user.id;
    requestDoc.assignedProviderName = user.name;
  }

  if (!Array.isArray(requestDoc.statusHistory)) requestDoc.statusHistory = [];
  requestDoc.statusHistory.push({
    status: newStatus,
    updatedBy: user._id || user.id,
    updatedByName: `${user.name} (WhatsApp)`,
    note: `Updated via WhatsApp (${actionWord.toUpperCase()})`,
    timestamp: new Date()
  });

  if (mongoose.connection.readyState === 1 && typeof requestDoc.save === 'function') {
    try {
      await requestDoc.save();
    } catch (e) {}
  }

  if (Array.isArray(memoryStore.requests)) {
    const idx = memoryStore.requests.findIndex(
      (r) => String(r._id) === String(requestDoc._id) || r.requestId === requestDoc.requestId
    );
    const plain = requestDoc.toObject ? requestDoc.toObject() : requestDoc;
    if (idx >= 0) memoryStore.requests[idx] = { ...memoryStore.requests[idx], ...plain };
    else memoryStore.requests.unshift(plain);
  }

  const reqDistrict = requestDoc.location?.district || user.district || 'India';
  if (requestDoc.requesterId && String(requestDoc.requesterId) !== String(user._id || user.id)) {
    await notifyUserWithTemplate({
      userId: requestDoc.requesterId,
      eventType: 'REQUEST_STATUS_UPDATE',
      templateKey: 'reqAlertUpdate',
      vars: {
        reqId: requestDoc.requestId,
        district: reqDistrict,
        status: newStatus
      },
      extraLines: [`${user.name} (${getLocalizedRoleLabel(role, user.preferredLanguage || 'en')})`]
    });
  }

  return `✅ *Updated ${requestDoc.requestId}* (${reqDistrict})\nNew Status: *${newStatus}*`;
};

/**
 * 2-Way WhatsApp Bot Command Router (localized across all 13 languages & district-scoped).
 */
const handleIncomingWhatsAppCommand = async ({ fromPhone, text, isWebhookInbound = false }) => {
  const incomingText = String(text || '').trim();
  const norm10 = normalizePhone10(fromPhone);

  recordWhatsAppLog({
    direction: 'INBOUND',
    provider: getConfiguredProvider(),
    status: 'RECEIVED',
    eventType: 'BOT_COMMAND',
    phone10: norm10,
    from: toE164(fromPhone),
    message: incomingText
  });

  const user = await findUserByPhone(fromPhone);
  if (!user) {
    const replyText = formatWaTemplate('en', 'unregistered', {
      phone: toE164(fromPhone) || fromPhone
    });
    return { foundUser: false, user: null, replyText };
  }

  if (isWebhookInbound) {
    await persistUserWhatsAppFields(user, { lastWhatsAppInboundAt: new Date() });
  }

  const lang = normalizeLang(user.preferredLanguage || 'en');
  const cfg = getRoleConfig(user.role, lang);
  const district = user.district || 'Guntur';

  // Gate 2-way WhatsApp services until Admin approves the user's account
  const isAdminAccount = ['ADMIN', 'SUPER_ADMIN'].includes(String(user.role || '').toUpperCase());
  if (!isAdminAccount && user.verificationStatus !== 'APPROVED') {
    const replyText =
      user.verificationStatus === 'PENDING'
        ? buildRegistrationPendingMessage(user, lang)
        : formatWaTemplate(lang, 'accountStatus', {
            name: user.name,
            district,
            status: user.verificationStatus || 'PENDING'
          });

    await sendWhatsAppMessage({
      to: user.whatsappNumber || user.phone || fromPhone,
      message: replyText,
      userId: user._id || user.id,
      eventType: 'APPROVAL_GATE_REPLY',
      lang
    });

    return {
      foundUser: true,
      approvalRequired: true,
      user: {
        id: user._id || user.id,
        name: user.name,
        role: user.role,
        verificationStatus: user.verificationStatus
      },
      replyText
    };
  }

  const trimmed = incomingText.trim();
  const lower = trimmed.toLowerCase();

  const isYesReply = /^(yes|y|yeah|yep|ok|okay|sure|subscribe|ha|haan|అవును|हाँ|हां|ஆம்|ಹೌದು|അതെ|हो|হ্যাঁ|હા|ਹਾਂ|ହଁ|হয়|جی ہاں)$/i.test(trimmed);
  const isNoReply = /^(no|n|nope|stop|unsubscribe|nahi|కాదు|వద్దు|नहीं|இல்லை|ಇಲ್ಲ|ഇല്ല|नाही|না|ના|ਨਹੀਂ|ନା|নহয়|نہیں)$/i.test(trimmed);

  let resolvedCommand = incomingText;
  if (/^[1-9]$/.test(lower)) {
    const selectedService = cfg.services[Number(lower) - 1];
    if (selectedService) {
      resolvedCommand = selectedService.cmd;
    }
  }

  const cmdLower = resolvedCommand.toLowerCase().trim();
  let replyText = '';

  const roleTopics = getRoleDailyTopics(user.role);
  const dailyTopicMatch = cmdLower.match(/^(?:daily|subscribe)\s+(.+)$/i);

  if (dailyTopicMatch) {
    const topicArg = dailyTopicMatch[1].trim().toLowerCase();
    if (/^(off|stop|none|pause)$/i.test(topicArg)) {
      await persistUserWhatsAppFields(user, {
        dailyUpdatesSubscribed: false,
        dailyMandiSubscribed: false,
        dailyMandiPromptPending: false,
        whatsappServices: []
      });
      replyText = `🔕 Daily WhatsApp updates turned OFF for *${user.name}* (${cfg.label}). Reply *YES* anytime to turn them back ON.`;
    } else {
      const existing = Array.isArray(user.whatsappServices) ? [...user.whatsappServices] : [];
      const matchedKeys = [];
      if (/mandi|price|rate|fish|shrimp/i.test(topicArg)) matchedKeys.push('mandi');
      if (/weather|rain|spray|climate/i.test(topicArg)) matchedKeys.push('weather');
      if (/crop|fresh|produce|market/i.test(topicArg)) matchedKeys.push('fresh_crops');
      if (/req|order|job|deliver|rental|book/i.test(topicArg)) matchedKeys.push('requests');
      if (/all|everything/i.test(topicArg)) {
        roleTopics.forEach((t) => matchedKeys.push(t.key));
      }
      const allowedSet = new Set(roleTopics.map((t) => t.key));
      const validAdded = matchedKeys.filter((k) => allowedSet.has(k));
      const nextServices = Array.from(new Set([...existing, ...(validAdded.length > 0 ? validAdded : [roleTopics[0]?.key].filter(Boolean))]));
      const hasMandi = nextServices.includes('mandi');
      await persistUserWhatsAppFields(user, {
        whatsappServices: nextServices,
        dailyUpdatesSubscribed: nextServices.length > 0,
        dailyMandiSubscribed: hasMandi || Boolean(user.dailyMandiSubscribed),
        dailyMandiPromptPending: false,
        ...(hasMandi ? { lastDailyMandiSentDate: getTodayDateKey() } : {})
      });
      const selectedLabels = roleTopics.filter((t) => nextServices.includes(t.key)).map((t) => t.label);
      const previewBlock = nextServices.includes('mandi')
        ? await getMandiSummaryText(user, isAquaRole(user.role) ? 'fish' : '')
        : nextServices.includes('weather')
          ? await getWeatherSummaryText(user, district)
          : await listUserRequestsForWhatsApp(user);
      replyText = `✅ *Daily WhatsApp Alerts Updated (${cfg.label} • ${district}):*\nSelected: *${selectedLabels.join(', ')}*\n\n${previewBlock}`;
    }
  } else if (isYesReply || /^yes\s+mandi$/i.test(cmdLower)) {
    const today = getTodayDateKey();
    const defaultKeys = roleTopics.map((t) => t.key);
    const existingKeys = Array.isArray(user.whatsappServices) && user.whatsappServices.length > 0 ? user.whatsappServices : defaultKeys;
    const hasMandi = isMandiOptInRole(user.role) || existingKeys.includes('mandi');
    await persistUserWhatsAppFields(user, {
      whatsappServices: existingKeys,
      dailyUpdatesSubscribed: true,
      dailyMandiSubscribed: hasMandi,
      dailyMandiPromptPending: false,
      lastDailyMandiSentDate: today
    });
    if (isMandiOptInRole(user.role)) {
      const confirmText = formatWaTemplate(lang, 'dailyMandiSubscribedYes', { district });
      const mandiText = await getMandiSummaryText(user, isAquaRole(user.role) ? 'fish' : '');
      replyText = `${confirmText}\n\n${mandiText}`;
    } else {
      const labels = roleTopics.filter((t) => existingKeys.includes(t.key)).map((t) => t.label);
      const summaryPreview = String(user.role).toUpperCase() === 'CONSUMER'
        ? await getMandiSummaryText(user)
        : await listUserRequestsForWhatsApp(user);
      replyText = `✅ *Daily ${cfg.label} WhatsApp Updates Subscribed (${district})!*\nActive alerts: *${labels.join(', ')}*\n\n${summaryPreview}`;
    }
  } else if (isNoReply || /^no\s+mandi$/i.test(cmdLower)) {
    await persistUserWhatsAppFields(user, {
      dailyUpdatesSubscribed: false,
      dailyMandiSubscribed: false,
      dailyMandiPromptPending: false
    });
    replyText = isMandiOptInRole(user.role)
      ? formatWaTemplate(lang, 'dailyMandiSubscribedNo', { district })
      : `🔕 Daily ${cfg.label} WhatsApp updates paused. Reply *YES* anytime to subscribe again.`;
  } else if (/^(hlo|hi|hello|hey|namaste|menu|help|start|services)$/i.test(cmdLower)) {
    if (isMandiOptInRole(user.role) && user.dailyMandiSubscribed !== true) {
      await persistUserWhatsAppFields(user, { dailyMandiPromptPending: true });
    }
    replyText = buildRoleWelcomeMessage(user, lang);
  } else if (/^mandi\b/i.test(cmdLower)) {
    const extra = resolvedCommand.replace(/^mandi\s*/i, '');
    replyText = await getMandiSummaryText(user, extra);
  } else if (/^weather\b/i.test(cmdLower)) {
    const dist = resolvedCommand.replace(/^weather\s*/i, '');
    replyText = await getWeatherSummaryText(user, dist);
  } else if (/^(requests|orders|status|jobs|deliveries|my requests)$/i.test(cmdLower)) {
    replyText = await listUserRequestsForWhatsApp(user);
  } else if (/^support|hotline|helpdesk/i.test(cmdLower)) {
    replyText = await getSupportSummaryText(user);
  } else if (/^(book|order|request)\b/i.test(cmdLower)) {
    const details = resolvedCommand.replace(/^(book|order|request)\s*/i, '');
    replyText = await createQuickRequestFromWhatsApp(user, details || `${cfg.label} Request`);
  } else if (/^(accept|dispatch|pickup|deliver|complete)\b/i.test(cmdLower)) {
    const parts = resolvedCommand.split(/\s+/);
    const actionWord = parts[0];
    const reqId = parts.slice(1).join(' ');
    replyText = await updateRequestStatusFromWhatsApp(user, actionWord, reqId);
  } else {
    replyText = [
      formatWaTemplate(lang, 'unknownCmd', {
        name: user.name,
        emoji: cfg.emoji,
        role: cfg.label,
        cmd: incomingText
      }),
      ``,
      buildRoleWelcomeMessage(user, lang)
    ].join('\n');
  }

  await sendWhatsAppMessage({
    to: user.whatsappNumber || user.phone || fromPhone,
    message: replyText,
    userId: user._id || user.id,
    eventType: 'BOT_REPLY',
    lang
  });

  return {
    foundUser: true,
    user: {
      id: user._id || user.id,
      name: user.name,
      role: user.role,
      district: user.district,
      state: user.state,
      preferredLanguage: lang,
      dailyMandiSubscribed: Boolean(user.dailyMandiSubscribed),
      dailyMandiPromptPending: Boolean(user.dailyMandiPromptPending)
    },
    replyText
  };
};

/**
 * Send today's real Mandi prices in their selected language & district to all subscribed Farmer & Aquaculture users.
 */
const sendDailyMandiBroadcasts = async ({ force = false } = {}) => {
  const today = getTodayDateKey();
  const subscribers = new Map();

  if (mongoose.connection.readyState === 1) {
    try {
      const dbSubs = await User.find({
        $or: [{ dailyMandiSubscribed: true }, { whatsappServices: 'mandi' }],
        whatsappOptIn: { $ne: false }
      }).select('-password');
      for (const u of dbSubs) {
        const p10 = normalizePhone10(u.whatsappNumber || u.phone);
        if (p10) subscribers.set(p10, u);
      }
    } catch (e) {}
  }

  for (const u of memoryStore.users || []) {
    const wantsMandi = u.dailyMandiSubscribed === true || (Array.isArray(u.whatsappServices) && u.whatsappServices.includes('mandi'));
    if (wantsMandi && u.whatsappOptIn !== false) {
      const p10 = normalizePhone10(u.whatsappNumber || u.phone);
      if (p10 && !subscribers.has(p10)) {
        subscribers.set(p10, u);
      }
    }
  }

  let sentCount = 0;
  for (const sub of subscribers.values()) {
    if (!force && sub.lastDailyMandiSentDate === today) continue;
    const lang = normalizeLang(sub.preferredLanguage || 'en');
    const district = sub.district || 'Guntur';
    const header = formatWaTemplate(lang, 'dailyMandiBroadcastHeader', { district });
    const mandiText = await getMandiSummaryText(sub, isAquaRole(sub.role) ? 'fish' : '');
    await notifyUserOnWhatsApp({
      user: sub,
      eventType: 'DAILY_MANDI_PRICES',
      message: `${header}\n\n${mandiText}`
    });
    await persistUserWhatsAppFields(sub, { lastDailyMandiSentDate: today });
    sentCount += 1;
  }

  return { date: today, subscriberCount: subscribers.size, sentCount };
};

/**
 * Collect deduplicated opted-in users across MongoDB and memoryStore, optionally filtered by role list.
 */
const collectOptedInUsers = async (roles = null) => {
  const usersMap = new Map();
  const roleSet = Array.isArray(roles) && roles.length > 0 ? new Set(roles.map((r) => String(r).toUpperCase())) : null;

  if (mongoose.connection.readyState === 1) {
    try {
      const query = {
        whatsappOptIn: { $ne: false },
        role: roleSet ? { $in: Array.from(roleSet) } : { $nin: ['ADMIN', 'SUPER_ADMIN'] }
      };
      const dbUsers = await User.find(query).select('-password');
      for (const u of dbUsers) {
        const p10 = normalizePhone10(u.whatsappNumber || u.phone);
        if (p10) usersMap.set(p10, u);
      }
    } catch (e) {}
  }

  for (const u of memoryStore.users || []) {
    const r = String(u.role || '').toUpperCase();
    const roleAllowed = roleSet ? roleSet.has(r) : !['ADMIN', 'SUPER_ADMIN'].includes(r);
    if (roleAllowed && u.whatsappOptIn !== false) {
      const p10 = normalizePhone10(u.whatsappNumber || u.phone);
      if (p10 && !usersMap.has(p10)) {
        usersMap.set(p10, u);
      }
    }
  }

  return Array.from(usersMap.values());
};

const getRoleHighlightText = (role = 'FARMER', lang = 'en') => {
  const cfg = getRoleConfig(role, lang);
  return cfg.services[0]?.title || cfg.label;
};

/**
 * Send daily role-based updates AND "Why didn't you log in today?" WhatsApp check-ins across ALL roles.
 */
const sendDailyRoleUpdatesAndReminders = async ({ force = false } = {}) => {
  const today = getTodayDateKey();
  const users = await collectOptedInUsers();
  let digestsSent = 0;
  let remindersSent = 0;

  for (const u of users) {
    const lang = normalizeLang(u.preferredLanguage || 'en');
    const district = u.district || 'Guntur';
    const role = String(u.role || '').toUpperCase();

    // 1. Daily Role Digest (once per calendar day unless forced), tailored to user's selected services
    const selectedServices = Array.isArray(u.whatsappServices) && u.whatsappServices.length > 0 ? u.whatsappServices : null;
    if (force || u.lastDailyDigestDate !== today) {
      let summaryLines = [];
      if (selectedServices) {
        if (selectedServices.includes('mandi')) {
          summaryLines.push(await getMandiSummaryText(u, isAquaRole(role) ? 'fish' : ''));
        }
        if (selectedServices.includes('weather')) {
          summaryLines.push(await getWeatherSummaryText(u, district));
        }
        if (selectedServices.includes('fresh_crops')) {
          const cropsCount = (memoryStore.requests || []).filter((r) => /CROP/i.test(r.requestType || '')).length;
          summaryLines.push(`• ${cropsCount} fresh farmer crop listing(s) on AgriSmart in ${district}.`);
        }
        if (selectedServices.includes('requests')) {
          summaryLines.push(await listUserRequestsForWhatsApp(u));
        }
      } else if (role === 'FARMER') {
        const weatherText = await getWeatherSummaryText(u, district);
        summaryLines.push(weatherText);
        if (u.dailyMandiSubscribed === true) {
          summaryLines.push(await getMandiSummaryText(u));
        }
      } else if (isAquaRole(role)) {
        summaryLines.push(await getWeatherSummaryText(u, district));
        if (u.dailyMandiSubscribed === true) {
          summaryLines.push(await getMandiSummaryText(u, 'fish'));
        }
      } else if (role === 'CONSUMER') {
        const cropsCount = (memoryStore.requests || []).filter((r) => /CROP/i.test(r.requestType || '')).length;
        summaryLines.push(
          `• ${cropsCount} fresh farmer crop listing(s) on AgriSmart.`,
          await getMandiSummaryText(u)
        );
      } else {
        const reqsSummary = await listUserRequestsForWhatsApp(u);
        summaryLines.push(reqsSummary);
      }

      await notifyUserWithTemplate({
        user: u,
        eventType: 'DAILY_ROLE_UPDATE',
        templateKey: 'dailyRoleDigest',
        vars: {
          district,
          summary: summaryLines.filter(Boolean).join('\n\n')
        }
      });
      await persistUserWhatsAppFields(u, { lastDailyDigestDate: today });
      digestsSent += 1;
    }

    // 2. Missed-Login Check-in ("Why didn't you log in today?")
    const lastLoginKey = u.lastLoginAt ? new Date(u.lastLoginAt).toISOString().split('T')[0] : '';
    const loggedInToday = lastLoginKey === today;
    if (!loggedInToday && (force || u.lastInactivityReminderDate !== today)) {
      await notifyUserWithTemplate({
        user: u,
        eventType: 'MISSED_LOGIN_REMINDER',
        templateKey: 'missedLoginReminder',
        vars: {
          district,
          highlight: getRoleHighlightText(role, lang)
        }
      });
      await persistUserWhatsAppFields(u, { lastInactivityReminderDate: today });
      remindersSent += 1;
    }
  }

  return { date: today, totalUsers: users.length, digestsSent, remindersSent };
};

let dailyMandiInterval = null;
const startDailyMandiScheduler = () => {
  if (dailyMandiInterval) return;
  dailyMandiInterval = setInterval(() => {
    sendDailyMandiBroadcasts().catch((err) => {
      console.warn('⚠️ Daily Mandi scheduler warning:', err.message);
    });
    sendDailyRoleUpdatesAndReminders().catch((err) => {
      console.warn('⚠️ Daily Role Update scheduler warning:', err.message);
    });
  }, 6 * 60 * 60 * 1000);
};

/**
 * Notify Consumers via WhatsApp whenever a Farmer lists an available crop/product,
 * AND inform the Farmer how many Consumers received the product alert.
 */
const notifyConsumersAboutFarmerProduct = async ({
  product,
  qty,
  price,
  district,
  state,
  farmerName = 'AgriSmart Farmer',
  farmerId = null,
  requestId = null
}) => {
  const allConsumers = await collectOptedInUsers(['CONSUMER']);
  if (allConsumers.length === 0) return { notifiedCount: 0 };

  const targetDistrict = String(district || '').trim().toLowerCase();
  const sameDistrict = targetDistrict
    ? allConsumers.filter((c) => String(c.district || '').trim().toLowerCase() === targetDistrict)
    : [];
  const sameState =
    sameDistrict.length === 0 && state
      ? allConsumers.filter((c) => String(c.state || '').trim().toLowerCase() === String(state).trim().toLowerCase())
      : [];

  const recipients = sameDistrict.length > 0 ? sameDistrict : (sameState.length > 0 ? sameState : allConsumers);

  let notifiedCount = 0;
  for (const consumer of recipients) {
    await notifyUserWithTemplate({
      user: consumer,
      eventType: 'FARMER_PRODUCT_AVAILABLE',
      templateKey: 'farmerProductToConsumer',
      vars: {
        product: product || 'Fresh Farm Produce',
        qty: qty || 'Available',
        price: price || 0,
        district: district || 'Local Mandi',
        farmer: farmerName || 'AgriSmart Farmer'
      }
    });
    notifiedCount += 1;
  }

  if (farmerId && notifiedCount > 0) {
    if (mongoose.connection.readyState === 1 && requestId) {
      try {
        await Request.updateOne({ requestId }, { notifiedConsumerCount: notifiedCount });
      } catch (e) {}
    }
    const memReq = (memoryStore.requests || []).find((r) => r.requestId === requestId);
    if (memReq) memReq.notifiedConsumerCount = notifiedCount;

    await notifyUserWithTemplate({
      userId: farmerId,
      eventType: 'FARMER_PRODUCT_REACH_UPDATE',
      templateKey: 'farmerProductSharedCount',
      vars: {
        product: product || 'Fresh Farm Produce',
        district: district || 'Local Mandi',
        count: notifiedCount
      }
    });
  }

  return { notifiedCount };
};

/**
 * Notify a Farmer via WhatsApp when a Consumer views/checks their product listing on AgriSmart.
 */
const notifyFarmerAboutConsumerView = async ({ listing, consumer }) => {
  if (!listing || !listing.requesterId) return { notified: false, views: 0 };

  const viewerId = String(consumer?._id || consumer?.id || consumer?.phone || 'guest_consumer');
  if (String(listing.requesterId) === viewerId) return { notified: false, views: 0 };

  const existingViews = Array.isArray(listing.viewedByConsumerIds) ? listing.viewedByConsumerIds.map(String) : [];
  const alreadyViewed = existingViews.includes(viewerId);

  if (!alreadyViewed) {
    const updatedViews = [...existingViews, viewerId];
    listing.viewedByConsumerIds = updatedViews;

    if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(listing._id)) {
      try {
        await Request.findByIdAndUpdate(listing._id, { $addToSet: { viewedByConsumerIds: viewerId } });
      } catch (e) {}
    }

    const memIdx = (memoryStore.requests || []).findIndex(
      (r) => String(r._id) === String(listing._id) || r.requestId === listing.requestId
    );
    if (memIdx >= 0) {
      memoryStore.requests[memIdx].viewedByConsumerIds = updatedViews;
    }

    const product = listing.cropDetails?.cropName || listing.items?.[0]?.title || 'Farm Produce';
    await notifyUserWithTemplate({
      userId: listing.requesterId,
      eventType: 'FARMER_PRODUCT_VIEWED_BY_CONSUMER',
      templateKey: 'farmerProductViewedByConsumer',
      vars: {
        product,
        consumer: consumer?.name || 'AgriSmart Consumer',
        consumerDistrict: consumer?.district || listing.location?.district || 'India',
        views: updatedViews.length
      }
    });

    return { notified: true, views: updatedViews.length };
  }

  return { notified: false, views: existingViews.length };
};

/**
 * Notify matching local Providers on WhatsApp when a new request enters their district.
 */
const notifyDistrictProvidersOnRequest = async ({
  requestType,
  requestId,
  district,
  state,
  customerName = 'AgriSmart Member'
}) => {
  const type = String(requestType || '').toUpperCase();
  let targetRoles = [];
  if (type.includes('FERTILIZER') || type.includes('INPUT')) targetRoles = ['AGRI_SHOP'];
  else if (type.includes('EQUIPMENT')) targetRoles = ['EQUIPMENT_PROVIDER'];
  else if (type.includes('AQUA')) targetRoles = ['AQUACULTURE_PROVIDER', 'SERVICE_PROVIDER'];
  else if (type.includes('SERVICE')) targetRoles = ['SERVICE_PROVIDER'];
  else if (type.includes('CONSUMER')) targetRoles = ['DELIVERY_PARTNER', 'AGRI_SHOP'];

  if (targetRoles.length === 0) return { notifiedCount: 0 };

  const providers = await collectOptedInUsers(targetRoles);
  const targetDist = String(district || '').trim().toLowerCase();
  const sameDistrict = targetDist
    ? providers.filter((p) => String(p.district || '').trim().toLowerCase() === targetDist)
    : [];
  const sameState =
    sameDistrict.length === 0 && state
      ? providers.filter((p) => String(p.state || '').trim().toLowerCase() === String(state).trim().toLowerCase())
      : [];

  const recipients = sameDistrict.length > 0 ? sameDistrict : (sameState.length > 0 ? sameState : providers.slice(0, 10));
  let notifiedCount = 0;

  for (const prov of recipients) {
    await notifyUserWithTemplate({
      user: prov,
      eventType: 'PROVIDER_NEW_DEMAND_ALERT',
      templateKey: 'providerNewDemandAlert',
      vars: {
        reqId: requestId,
        category: type.replace(/_/g, ' '),
        district: district || 'India',
        customer: customerName
      }
    });
    notifiedCount += 1;
  }

  return { notifiedCount };
};

const buildWhatsAppDeepLink = (phone, message = '') => {
  const e164Digits = toE164(phone).replace(/\D/g, '');
  if (!e164Digits) return '';
  return `https://wa.me/${e164Digits}?text=${encodeURIComponent(message)}`;
};

/**
 * Send unified Account Approved + Role Welcome + Conversation Starter on WhatsApp once Admin approves.
 */
const sendApprovalAndStartConversation = async (user) => {
  const fresh = await resolveFreshUser({ user });
  if (!fresh) return null;

  const lang = normalizeLang(fresh.preferredLanguage || 'en');
  const cfg = getRoleConfig(fresh.role, lang);
  const district = fresh.district || 'All India';

  if (isMandiOptInRole(fresh.role) && fresh.dailyMandiSubscribed !== true) {
    await persistUserWhatsAppFields(fresh, { dailyMandiPromptPending: true });
  }

  const approvedHeader = formatWaTemplate(lang, 'approvedConversationStart', {
    name: fresh.name || 'Member',
    emoji: cfg.emoji,
    role: cfg.label,
    district
  });
  const welcomeMenu = buildRoleWelcomeMessage(fresh, lang);
  const combinedMessage = `${approvedHeader}\n\n${welcomeMenu}`;
  const targetPhone = fresh.whatsappNumber || fresh.phone;

  let delivery = null;
  if (fresh.whatsappOptIn !== false && targetPhone) {
    delivery = await sendWhatsAppMessage({
      to: targetPhone,
      message: combinedMessage,
      userId: fresh._id || fresh.id,
      eventType: 'APPROVAL_CONVERSATION_START',
      lang
    });
  }

  return {
    ...(delivery || { delivered: false, provider: getConfiguredProvider(), status: 'OPTED_OUT', to: toE164(targetPhone) }),
    message: combinedMessage,
    deepLink: buildWhatsAppDeepLink(targetPhone, combinedMessage)
  };
};

module.exports = {
  ROLE_CONFIG,
  ROLE_DAILY_TOPICS,
  getRoleConfig,
  getRoleDailyTopics,
  normalizePhone10,
  toE164,
  getConfiguredProvider,
  getMetaConfig,
  getMetaDiagnostics,
  formatMetaErrorHint,
  recordWhatsAppLog,
  resolveFreshUser,
  buildRoleWelcomeMessage,
  buildRegistrationPendingMessage,
  buildWhatsAppDeepLink,
  sendWhatsAppMessage,
  notifyUserOnWhatsApp,
  notifyUserWithTemplate,
  sendWelcomeWhatsApp,
  sendRegistrationPendingWelcome,
  sendApprovalAndStartConversation,
  handleIncomingWhatsAppCommand,
  sendDailyMandiBroadcasts,
  sendDailyRoleUpdatesAndReminders,
  startDailyMandiScheduler,
  notifyConsumersAboutFarmerProduct,
  notifyFarmerAboutConsumerView,
  notifyDistrictProvidersOnRequest
};
