const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const User = require('../models/User');
const { memoryStore } = require('../config/db');
const {
  sendWelcomeWhatsApp,
  sendRegistrationPendingWelcome,
  buildRoleWelcomeMessage,
  buildWhatsAppDeepLink,
  normalizePhone10,
  notifyUserWithTemplate
} = require('../utils/whatsappService');

const isMandiOptInRole = (role = '') =>
  ['FARMER', 'AQUACULTURE', 'AQUACULTURE_PROVIDER'].includes(String(role || '').toUpperCase());

const rolesMatch = (registeredRole = '', requestedRole = '') => {
  const reg = String(registeredRole || '').toUpperCase();
  const reqR = String(requestedRole || '').toUpperCase();
  if (!reqR || reg === reqR) return true;
  if (
    ['AQUACULTURE', 'AQUACULTURE_PROVIDER'].includes(reg) &&
    ['AQUACULTURE', 'AQUACULTURE_PROVIDER'].includes(reqR)
  ) {
    return true;
  }
  return false;
};

const getLiveEnv = () => {
  try {
    const envPath = path.resolve(__dirname, '../../.env');
    if (fs.existsSync(envPath)) {
      const parsed = dotenv.parse(fs.readFileSync(envPath));
      return { ...process.env, ...parsed };
    }
  } catch (err) {
    console.warn('⚠️ Dynamic .env parse warning:', err.message);
  }
  return process.env;
};
const {
  FarmerProfile,
  AgriShopProfile,
  EquipmentProviderProfile,
  ServiceProviderProfile,
  DeliveryPartnerProfile
} = require('../models/Profiles');

const withDbTimeout = (promise, ms = 5000) => {
  const effectiveMs = Math.max(ms || 5000, 5000);
  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error('DB operation timeout')), effectiveMs);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timeoutId));
};

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id || user.id,
      name: user.name,
      phone: user.phone,
      role: user.role,
      district: user.district,
      managedDistrict: user.managedDistrict || user.district || '',
      isDistrictAdmin: Boolean(user.isDistrictAdmin),
      verificationStatus: user.verificationStatus
    },
    process.env.JWT_SECRET || 'agrismart_super_secret_jwt_key_2026',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// @desc    Register user (any role)
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const {
      name,
      phone,
      password,
      role,
      state,
      district,
      mandal,
      village,
      address,
      landArea,
      landDetails,
      passbookNumber,
      shopName,
      licenseNumber,
      businessName,
      vehicleType,
      vehicleNumber,
      drivingLicenseNumber,
      verificationDoc,
      avatarUrl,
      whatsappNumber,
      whatsappOptIn,
      whatsappServices,
      dailyMandiSubscribed,
      preferredLanguage
    } = req.body;

    const sanitizeAvatarUrl = (val) => {
      if (typeof val !== 'string') return '';
      const trimmed = val.trim();
      if (!trimmed || trimmed.length > 2000000) return '';
      return /^(data:image\/|https?:\/\/|\/api\/)/i.test(trimmed) ? trimmed : '';
    };
    const cleanAvatarUrl = sanitizeAvatarUrl(avatarUrl);

    if (!name || !phone || !password || !role || !state || !district) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    if (['ADMIN', 'SUPER_ADMIN'].includes(role)) {
      return res.status(403).json({
        success: false,
        message: 'Admin roles cannot be created via public registration. Service Provider Admin accounts can only be created & appointed by the Master Super Admin.'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const cleanPhone = String(phone).trim();
    const p10 = normalizePhone10(cleanPhone);

    // Mandatory Admin Approval Gate: all public registrations start as PENDING until Admin approves
    const verificationStatus = 'PENDING';
    const docName = verificationDoc || (role !== 'CONSUMER' ? `${role}_Document_${Date.now()}.pdf` : '');
    const selectedWaServices = Array.isArray(whatsappServices)
      ? whatsappServices.map((s) => String(s).trim().toLowerCase()).filter(Boolean)
      : [];
    const wantsDailyMandi = Boolean(dailyMandiSubscribed) || selectedWaServices.includes('mandi');
    const wantsDailyUpdates = selectedWaServices.length > 0 || wantsDailyMandi;
    const promptPending = isMandiOptInRole(role) && !wantsDailyMandi;

    let user = null;

    if (mongoose.connection.readyState === 1) {
      try {
        const phoneQuery = p10 ? { $or: [{ phone: cleanPhone }, { phone: new RegExp(`${p10}$`) }] } : { phone: cleanPhone };
        const existingUser = await withDbTimeout(User.findOne(phoneQuery), 5000);
        if (existingUser) {
          return res.status(400).json({
            success: false,
            message: `This mobile number is already registered as ${existingUser.role}. One mobile number can only be registered for one role.`
          });
        }

        user = await withDbTimeout(User.create({
          name,
          phone: cleanPhone,
          password: hashedPassword,
          role,
          state,
          district,
          mandal: mandal || '',
          village: village || '',
          address: address || '',
          landArea: Number(landArea) || 0,
          passbookNumber: passbookNumber || '',
          shopName: shopName || '',
          licenseNumber: licenseNumber || '',
          businessName: businessName || '',
          vehicleType: vehicleType || '',
          vehicleNumber: vehicleNumber || '',
          drivingLicenseNumber: drivingLicenseNumber || '',
          verificationStatus,
          verificationDoc: docName,
          avatarUrl: cleanAvatarUrl,
          whatsappNumber: (whatsappNumber || cleanPhone).trim(),
          whatsappOptIn: whatsappOptIn !== undefined ? Boolean(whatsappOptIn) : true,
          whatsappServices: selectedWaServices,
          dailyUpdatesSubscribed: wantsDailyUpdates,
          dailyMandiSubscribed: wantsDailyMandi,
          dailyMandiPromptPending: promptPending,
          lastLoginAt: new Date(),
          preferredLanguage: preferredLanguage || 'en'
        }), 5000);

        // Create role profile
        if (role === 'FARMER') {
          await withDbTimeout(FarmerProfile.create({ userId: user._id, landArea: Number(landArea) || 0, landDetails: landDetails || '', passbookNumber: passbookNumber || '' }), 500);
        } else if (role === 'AGRI_SHOP') {
          await withDbTimeout(AgriShopProfile.create({ userId: user._id, shopName: shopName || `${name} Agri Inputs`, ownerName: name, licenseNumber: licenseNumber || '', businessAddress: `${village}, ${mandal}, ${district}` }), 500);
        } else if (role === 'EQUIPMENT_PROVIDER') {
          await withDbTimeout(EquipmentProviderProfile.create({ userId: user._id, businessName: businessName || `${name} Equipment Rentals`, operatingDistricts: [district] }), 500);
        } else if (role === 'SERVICE_PROVIDER') {
          await withDbTimeout(ServiceProviderProfile.create({ userId: user._id, businessName: businessName || `${name} Agri Services`, operatingDistricts: [district] }), 500);
        } else if (role === 'DELIVERY_PARTNER') {
          await withDbTimeout(DeliveryPartnerProfile.create({ userId: user._id, vehicleType: vehicleType || '', vehicleNumber: vehicleNumber || '', drivingLicenseNumber: drivingLicenseNumber || '', operatingDistricts: [district] }), 500);
        }
      } catch (dbErr) {
        console.warn(`⚠️ MongoDB write error/timeout (${dbErr.message}). Using memoryStore fallback.`);
        user = null;
      }
    }

    if (!user) {
      // MemoryStore fallback mode
      const existingMemUser = memoryStore.users.find(
        u => u.phone === cleanPhone || (p10 && normalizePhone10(u.phone) === p10)
      );
      if (existingMemUser) {
        return res.status(400).json({
          success: false,
          message: `This mobile number is already registered as ${existingMemUser.role}. One mobile number can only be registered for one role.`
        });
      }

      user = {
        _id: `mem_usr_${Date.now()}`,
        name,
        phone: cleanPhone,
        password: hashedPassword,
        role,
        state,
        district,
        mandal: mandal || '',
        village: village || '',
        address: address || '',
        landArea: Number(landArea) || 0,
        passbookNumber: passbookNumber || '',
        shopName: shopName || '',
        licenseNumber: licenseNumber || '',
        businessName: businessName || '',
        vehicleType: vehicleType || '',
        vehicleNumber: vehicleNumber || '',
        drivingLicenseNumber: drivingLicenseNumber || '',
        verificationStatus,
        verificationDoc: docName,
        avatarUrl: cleanAvatarUrl,
        whatsappNumber: (whatsappNumber || cleanPhone).trim(),
        whatsappOptIn: whatsappOptIn !== undefined ? Boolean(whatsappOptIn) : true,
        whatsappServices: selectedWaServices,
        dailyUpdatesSubscribed: wantsDailyUpdates,
        dailyMandiSubscribed: wantsDailyMandi,
        dailyMandiPromptPending: promptPending,
        lastLoginAt: new Date(),
        preferredLanguage: preferredLanguage || 'en',
        rejectionReason: ''
      };

      memoryStore.users.push(user);
    }

    const token = generateToken(user);

    // Send Welcome + Pending Admin Approval + Full Role Services message immediately on WhatsApp
    let whatsappWelcome = null;
    if (user.whatsappOptIn !== false) {
      whatsappWelcome = await sendRegistrationPendingWelcome(user);
    }

    const publicWaNumber = String(process.env.WHATSAPP_PUBLIC_NUMBER || '').trim();
    const whatsappConnectLink = publicWaNumber ? buildWhatsAppDeepLink(publicWaNumber, 'hlo') : '';

    return res.status(201).json({
      success: true,
      token: null,
      verificationStatus: 'PENDING',
      message: 'Account registration submitted successfully! Your account is PENDING Admin approval before you can log in.',
      whatsappWelcomePreview: buildRoleWelcomeMessage(user),
      whatsappConnectLink,
      whatsappDelivery: whatsappWelcome
        ? {
            delivered: Boolean(whatsappWelcome.delivered),
            status: whatsappWelcome.status,
            provider: whatsappWelcome.provider,
            to: whatsappWelcome.to,
            errorDetail: whatsappWelcome.errorDetail || null
          }
        : null,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        state: user.state,
        district: user.district,
        mandal: user.mandal,
        village: user.village,
        landArea: user.landArea,
        passbookNumber: user.passbookNumber,
        shopName: user.shopName,
        licenseNumber: user.licenseNumber,
        businessName: user.businessName,
        vehicleType: user.vehicleType,
        vehicleNumber: user.vehicleNumber,
        drivingLicenseNumber: user.drivingLicenseNumber,
        verificationStatus: user.verificationStatus,
        verificationDoc: user.verificationDoc,
        avatarUrl: user.avatarUrl || '',
        whatsappNumber: user.whatsappNumber || user.phone,
        whatsappOptIn: user.whatsappOptIn !== false,
        isDistrictAdmin: Boolean(user.isDistrictAdmin),
        managedDistrict: user.managedDistrict || user.district || '',
        preferredLanguage: user.preferredLanguage || 'en'
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { phone, password, selectedRole, role } = req.body;
    const requestedRole = selectedRole || role || '';

    if (!phone || !password) {
      return res.status(400).json({ success: false, message: 'Please provide phone and password' });
    }

    const cleanPhone = String(phone).trim();
    const p10 = normalizePhone10(cleanPhone);

    let user = null;

    if (mongoose.connection.readyState === 1) {
      try {
        const phoneQuery = p10 ? { $or: [{ phone: cleanPhone }, { phone: new RegExp(`${p10}$`) }] } : { phone: cleanPhone };
        user = await withDbTimeout(User.findOne(phoneQuery), 5000);
      } catch (dbErr) {
        console.warn(`⚠️ MongoDB query warning/timeout (${dbErr.message}). Falling back to memoryStore.`);
        user = null;
      }
    }

    const liveEnv = getLiveEnv();
    const envSuperPhone = liveEnv.SUPER_ADMIN_PHONE || '9999999999';
    const envSuperPassword = liveEnv.SUPER_ADMIN_PASSWORD || 'password123';
    const envSuperName = liveEnv.SUPER_ADMIN_NAME || 'AgriSmart Master Super Admin';

    // Dynamic Super Admin Check from process.env / live .env file
    if (cleanPhone === envSuperPhone) {
      if (password === envSuperPassword || (user && await bcrypt.compare(password, user.password))) {
        user = {
          _id: 'mem_super_admin_9999',
          name: envSuperName,
          phone: envSuperPhone,
          role: 'SUPER_ADMIN',
          state: liveEnv.SUPER_ADMIN_STATE || 'Andhra Pradesh',
          district: liveEnv.SUPER_ADMIN_DISTRICT || 'Guntur (Global)',
          verificationStatus: 'APPROVED'
        };
      } else {
        return res.status(401).json({ success: false, message: 'Invalid admin credentials. Please check your security password.' });
      }
    } else {
      if (!user) {
        // Fallback search in memoryStore
        user = memoryStore.users.find(u => u.phone === cleanPhone || (p10 && normalizePhone10(u.phone) === p10));
      }

      if (!user || !user.password) {
        return res.status(401).json({ success: false, message: 'Invalid phone or password' });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid phone or password' });
      }

      // Single mobile number = single role enforcement
      if (
        requestedRole &&
        !['ADMIN', 'SUPER_ADMIN'].includes(user.role) &&
        !rolesMatch(user.role, requestedRole)
      ) {
        return res.status(403).json({
          success: false,
          registeredRole: user.role,
          message: `This mobile number is registered strictly as ${user.role}. One mobile number cannot log in to multiple roles. Please log in under ${user.role}.`
        });
      }
    }

    const isAdminAccount = ['ADMIN', 'SUPER_ADMIN'].includes(user.role);

    if (!isAdminAccount && user.verificationStatus === 'PENDING') {
      return res.status(403).json({
        success: false,
        verificationStatus: 'PENDING',
        message: 'Your account registration & submitted documents are under Admin review. Please wait for AgriSmart Admin approval before logging in.'
      });
    }

    if (!isAdminAccount && user.verificationStatus === 'REJECTED') {
      return res.status(403).json({
        success: false,
        verificationStatus: 'REJECTED',
        rejectionReason: user.rejectionReason || 'Invalid document credentials submitted.',
        message: `Your account registration was rejected by Admin. Reason: ${user.rejectionReason || 'Invalid document credentials submitted. Please contact support.'}`
      });
    }

    if (user.verificationStatus === 'SUSPENDED') {
      return res.status(403).json({ success: false, message: 'Your account has been suspended by AgriSmart admin' });
    }

    if (!isAdminAccount && user.verificationStatus !== 'APPROVED') {
      return res.status(403).json({
        success: false,
        verificationStatus: user.verificationStatus || 'PENDING',
        message: 'Account approval required before logging in.'
      });
    }

    // Track lastLoginAt for daily role check-ins & missed-login reminders
    const loginNow = new Date();
    user.lastLoginAt = loginNow;
    if (mongoose.connection.readyState === 1 && typeof user.save === 'function') {
      try {
        await withDbTimeout(user.save(), 5000);
      } catch (e) {}
    }
    const memLoginIdx = (memoryStore.users || []).findIndex(
      u => String(u._id || u.id) === String(user._id || user.id) || u.phone === user.phone
    );
    if (memLoginIdx >= 0) {
      memoryStore.users[memLoginIdx].lastLoginAt = loginNow;
    }

    const token = generateToken(user);

    return res.json({
      success: true,
      token,
      user: {
        id: user._id || user.id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        state: user.state,
        district: user.district,
        mandal: user.mandal || '',
        village: user.village || '',
        address: user.address || '',
        landArea: user.landArea || 0,
        passbookNumber: user.passbookNumber || '',
        shopName: user.shopName || '',
        licenseNumber: user.licenseNumber || '',
        businessName: user.businessName || '',
        vehicleType: user.vehicleType || '',
        vehicleNumber: user.vehicleNumber || '',
        drivingLicenseNumber: user.drivingLicenseNumber || '',
        verificationStatus: user.verificationStatus,
        verificationDoc: user.verificationDoc,
        avatarUrl: user.avatarUrl || '',
        whatsappNumber: user.whatsappNumber || user.phone,
        whatsappOptIn: user.whatsappOptIn !== false,
        isDistrictAdmin: Boolean(user.isDistrictAdmin),
        managedDistrict: user.managedDistrict || user.district || '',
        preferredLanguage: user.preferredLanguage || 'en'
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Current User Profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    let user = null;

    if (mongoose.connection.readyState === 1) {
      try {
        user = await withDbTimeout(User.findById(req.user.id).select('-password'), 500);
      } catch (e) {
        user = null;
      }
    }

    if (!user) {
      user = memoryStore.users.find(u => String(u._id) === String(req.user.id));
    }

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const profile = {
      landArea: user.landArea || 0,
      passbookNumber: user.passbookNumber || '',
      shopName: user.shopName || '',
      licenseNumber: user.licenseNumber || '',
      businessName: user.businessName || '',
      vehicleType: user.vehicleType || '',
      vehicleNumber: user.vehicleNumber || '',
      drivingLicenseNumber: user.drivingLicenseNumber || '',
      district: user.district || '',
      mandal: user.mandal || '',
      village: user.village || ''
    };

    return res.json({
      success: true,
      user,
      profile
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user preferred language
// @route   PUT /api/auth/language
// @access  Private
exports.updateLanguage = async (req, res) => {
  try {
    const { language } = req.body;
    if (!language) {
      return res.status(400).json({ success: false, message: 'Language code is required' });
    }

    let updatedUser = null;

    if (mongoose.connection.readyState === 1) {
      try {
        updatedUser = await withDbTimeout(
          User.findByIdAndUpdate(
            req.user.id,
            { preferredLanguage: language },
            { new: true, runValidators: true }
          ).select('-password'),
          1000
        );
      } catch (err) {
        console.warn('⚠️ MongoDB language update error/timeout:', err.message);
      }
    }

    // Also update in memoryStore if present
    const memUser = memoryStore.users.find(u => String(u._id) === String(req.user.id));
    if (memUser) {
      memUser.preferredLanguage = language;
      if (!updatedUser) updatedUser = memUser;
    }

    return res.json({
      success: true,
      message: 'Preferred language updated and persisted successfully',
      preferredLanguage: language,
      user: updatedUser
    });
  } catch (error) {
    console.error('Update language error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user profile avatar photo
// @route   PUT /api/auth/avatar
// @access  Private
exports.updateAvatar = async (req, res) => {
  try {
    const rawAvatar = typeof req.body?.avatarUrl === 'string' ? req.body.avatarUrl.trim() : '';
    if (rawAvatar && (rawAvatar.length > 2000000 || !/^(data:image\/|https?:\/\/|\/api\/)/i.test(rawAvatar))) {
      return res.status(400).json({ success: false, message: 'Invalid profile photo format or image is too large.' });
    }

    let updatedUser = null;
    if (mongoose.connection.readyState === 1) {
      try {
        updatedUser = await withDbTimeout(
          User.findByIdAndUpdate(
            req.user.id,
            { avatarUrl: rawAvatar },
            { new: true }
          ).select('-password'),
          5000
        );
      } catch (err) {
        console.warn('⚠️ MongoDB avatar update warning:', err.message);
      }
    }

    const memUser = memoryStore.users.find((u) => String(u._id || u.id) === String(req.user.id));
    if (memUser) {
      memUser.avatarUrl = rawAvatar;
      if (!updatedUser) updatedUser = memUser;
    }

    return res.json({
      success: true,
      message: rawAvatar ? 'Profile photo updated successfully.' : 'Profile photo removed.',
      avatarUrl: rawAvatar,
      user: updatedUser
    });
  } catch (error) {
    console.error('Update avatar error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
