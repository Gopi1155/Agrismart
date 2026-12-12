const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const User = require('../models/User');
const { memoryStore } = require('../config/db');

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
      preferredLanguage
    } = req.body;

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

    // Instant onboarding: verified upon registration so dashboard displays immediately
    const verificationStatus = 'APPROVED';
    const docName = verificationDoc || (role !== 'CONSUMER' ? `${role}_Document_${Date.now()}.pdf` : '');

    let user = null;

    if (mongoose.connection.readyState === 1) {
      try {
        const existingUser = await withDbTimeout(User.findOne({ phone }), 500);
        if (existingUser) {
          return res.status(400).json({ success: false, message: 'User with this phone number already exists' });
        }

        user = await withDbTimeout(User.create({
          name,
          phone,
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
          preferredLanguage: preferredLanguage || 'en'
        }), 500);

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
      const existingMemUser = memoryStore.users.find(u => u.phone === phone);
      if (existingMemUser) {
        return res.status(400).json({ success: false, message: 'User with this phone number already exists' });
      }

      user = {
        _id: `mem_usr_${Date.now()}`,
        name,
        phone,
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
        preferredLanguage: preferredLanguage || 'en',
        rejectionReason: ''
      };

      memoryStore.users.push(user);
    }

    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      token: user.verificationStatus === 'APPROVED' ? token : null,
      verificationStatus: user.verificationStatus,
      message: user.verificationStatus === 'PENDING'
        ? 'Account registration submitted successfully! Your account is currently PENDING Admin approval.'
        : 'Registration successful!',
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
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ success: false, message: 'Please provide phone and password' });
    }

    let user = null;

    if (mongoose.connection.readyState === 1) {
      try {
        user = await withDbTimeout(User.findOne({ phone }), 500);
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
    if (phone === envSuperPhone) {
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
        user = memoryStore.users.find(u => u.phone === phone);
      }

      if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid phone or password' });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid phone or password' });
      }
    }

    if (user.role !== 'ADMIN' && user.verificationStatus === 'PENDING') {
      return res.status(403).json({
        success: false,
        verificationStatus: 'PENDING',
        message: 'Your account registration & submitted documents are under Admin review. Please wait for AgriSmart Admin approval before logging in.'
      });
    }

    if (user.role !== 'ADMIN' && user.verificationStatus === 'REJECTED') {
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
