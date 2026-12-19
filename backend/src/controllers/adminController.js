const mongoose = require('mongoose');
const User = require('../models/User');
const Request = require('../models/Request');
const Product = require('../models/Product');
const Equipment = require('../models/Equipment');
const Service = require('../models/Service');
const Payment = require('../models/Payment');
const DistrictService = require('../models/DistrictService');
const { Notification, AuditLog } = require('../models/NotificationAudit');
const { memoryStore } = require('../config/db');
const { notifyUserWithTemplate, sendApprovalAndStartConversation, buildWhatsAppDeepLink } = require('../utils/whatsappService');

const withDbTimeout = (promise, ms = 5000) => {
  const effectiveMs = Math.max(ms || 5000, 5000);
  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error('DB operation timeout')), effectiveMs);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timeoutId));
};

// @desc    Get Admin Dashboard Stats
// @route   GET /api/admin/stats
// @access  Private (ADMIN)
// Helper to determine effective district filter for admin queries
const cleanDistrictValue = (val) =>
  String(val || '')
    .replace(/\s*\(Global\)\s*/gi, '')
    .replace(/\s+District$/i, '')
    .trim();

const buildDistrictRegex = (districtName) => {
  const clean = cleanDistrictValue(districtName);
  if (!clean) return null;
  const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^${escaped}(\\s+District)?$`, 'i');
};

const getEffectiveDistrict = (req) => {
  if (!req.user) return '';
  if (req.user.role === 'SUPER_ADMIN') {
    return cleanDistrictValue(req.query.district || '');
  }
  return cleanDistrictValue(req.user.managedDistrict || req.user.district || '');
};

// @desc    Get Admin Dashboard Stats
// @route   GET /api/admin/stats
// @access  Private (ADMIN)
exports.getAdminStats = async (req, res) => {
  try {
    let farmers = 0, consumers = 0, agriShops = 0, equipmentProviders = 0, serviceProviders = 0, deliveryPartners = 0, aquacultureProviders = 0;
    let pendingVerifications = 0, totalRequests = 0, activeRequests = 0, completedRequests = 0, totalPayments = 0;

    const targetDistrict = getEffectiveDistrict(req);
    const districtFilter = targetDistrict ? { district: new RegExp(`^${targetDistrict}$`, 'i') } : {};

    if (mongoose.connection.readyState === 1) {
      try {
        farmers = await withDbTimeout(User.countDocuments({ role: 'FARMER', ...districtFilter }), 500);
        consumers = await withDbTimeout(User.countDocuments({ role: 'CONSUMER', ...districtFilter }), 500);
        agriShops = await withDbTimeout(User.countDocuments({ role: 'AGRI_SHOP', ...districtFilter }), 500);
        equipmentProviders = await withDbTimeout(User.countDocuments({ role: 'EQUIPMENT_PROVIDER', ...districtFilter }), 500);
        serviceProviders = await withDbTimeout(User.countDocuments({ role: 'SERVICE_PROVIDER', ...districtFilter }), 500);
        deliveryPartners = await withDbTimeout(User.countDocuments({ role: 'DELIVERY_PARTNER', ...districtFilter }), 500);
        aquacultureProviders = await withDbTimeout(User.countDocuments({ role: { $in: ['AQUACULTURE_PROVIDER', 'AQUACULTURE'] }, ...districtFilter }), 500);
        pendingVerifications = await withDbTimeout(User.countDocuments({ verificationStatus: 'PENDING', ...districtFilter }), 500);

        const dbReqs = await withDbTimeout(Request.find(targetDistrict ? { farmerDistrict: new RegExp(`^${targetDistrict}$`, 'i') } : {}), 500) || [];
        const memReqs = (memoryStore.requests || []).filter(r => !targetDistrict || (r.district || r.farmerDistrict || '').toLowerCase() === targetDistrict.toLowerCase());
        const seenReqs = new Set();
        let combinedReqs = [];
        for (const item of [...memReqs, ...dbReqs]) {
          const key = item.requestId || String(item._id);
          if (!seenReqs.has(key)) {
            seenReqs.add(key);
            combinedReqs.push(item);
          }
        }

        totalRequests = combinedReqs.length;
        activeRequests = combinedReqs.filter(r => r.status !== 'COMPLETED' && r.status !== 'CANCELLED').length;
        completedRequests = combinedReqs.filter(r => r.status === 'COMPLETED').length;

        const paymentsSum = await withDbTimeout(Payment.aggregate([
          { $match: { paymentStatus: { $in: ['PAID', 'OFFLINE_PAYMENT'] } } },
          { $group: { _id: null, total: { $sum: '$amount' } } }
        ]), 500);
        totalPayments = paymentsSum[0] ? paymentsSum[0].total : 0;
      } catch (e) {
        // Fallback to memoryStore
        const allUsers = (memoryStore.users || []).filter(u => !targetDistrict || (u.district || '').toLowerCase() === targetDistrict.toLowerCase());
        farmers = allUsers.filter(u => u.role === 'FARMER').length;
        consumers = allUsers.filter(u => u.role === 'CONSUMER').length;
        agriShops = allUsers.filter(u => u.role === 'AGRI_SHOP').length;
        equipmentProviders = allUsers.filter(u => u.role === 'EQUIPMENT_PROVIDER').length;
        serviceProviders = allUsers.filter(u => u.role === 'SERVICE_PROVIDER').length;
        deliveryPartners = allUsers.filter(u => u.role === 'DELIVERY_PARTNER').length;
        aquacultureProviders = allUsers.filter(u => u.role === 'AQUACULTURE_PROVIDER' || u.role === 'AQUACULTURE').length;
        pendingVerifications = allUsers.filter(u => u.verificationStatus === 'PENDING').length;
        
        const districtReqs = (memoryStore.requests || []).filter(r => !targetDistrict || (r.district || r.farmerDistrict || '').toLowerCase() === targetDistrict.toLowerCase());
        totalRequests = districtReqs.length;
        activeRequests = districtReqs.filter(r => r.status !== 'COMPLETED' && r.status !== 'CANCELLED').length;
        completedRequests = districtReqs.filter(r => r.status === 'COMPLETED').length;
        totalPayments = (memoryStore.payments || []).reduce((acc, p) => acc + (p.amount || 0), 0);
      }
    } else {
      const allUsers = (memoryStore.users || []).filter(u => !targetDistrict || (u.district || '').toLowerCase() === targetDistrict.toLowerCase());
      farmers = allUsers.filter(u => u.role === 'FARMER').length;
      consumers = allUsers.filter(u => u.role === 'CONSUMER').length;
      agriShops = allUsers.filter(u => u.role === 'AGRI_SHOP').length;
      equipmentProviders = allUsers.filter(u => u.role === 'EQUIPMENT_PROVIDER').length;
      serviceProviders = allUsers.filter(u => u.role === 'SERVICE_PROVIDER').length;
      deliveryPartners = allUsers.filter(u => u.role === 'DELIVERY_PARTNER').length;
      aquacultureProviders = allUsers.filter(u => u.role === 'AQUACULTURE_PROVIDER' || u.role === 'AQUACULTURE').length;
      pendingVerifications = allUsers.filter(u => u.verificationStatus === 'PENDING').length;

      const districtReqs = (memoryStore.requests || []).filter(r => !targetDistrict || (r.district || r.farmerDistrict || '').toLowerCase() === targetDistrict.toLowerCase());
      totalRequests = districtReqs.length;
      activeRequests = districtReqs.filter(r => r.status !== 'COMPLETED' && r.status !== 'CANCELLED').length;
      completedRequests = districtReqs.filter(r => r.status === 'COMPLETED').length;
      totalPayments = (memoryStore.payments || []).reduce((acc, p) => acc + (p.amount || 0), 0);
    }

    return res.json({
      success: true,
      stats: {
        district: targetDistrict || 'GLOBAL_ALL_DISTRICTS',
        users: {
          total: farmers + consumers + agriShops + equipmentProviders + serviceProviders + deliveryPartners + aquacultureProviders,
          farmers,
          consumers,
          agriShops,
          equipmentProviders,
          serviceProviders,
          deliveryPartners,
          aquacultureProviders,
          pendingVerifications
        },
        requests: {
          total: totalRequests,
          active: activeRequests,
          completed: completedRequests
        },
        finance: {
          totalRevenueProcessed: totalPayments
        }
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all users for Admin management
// @route   GET /api/admin/users
// @access  Private (ADMIN)
exports.getUsers = async (req, res) => {
  try {
    const { role, verificationStatus, search } = req.query;
    const targetDistrict = getEffectiveDistrict(req);

    let usersWithProfiles = null;

    if (mongoose.connection.readyState === 1) {
      try {
        let filter = {};
        if (role) filter.role = role;
        if (verificationStatus) filter.verificationStatus = verificationStatus;
        if (targetDistrict) {
          const distRegex = buildDistrictRegex(targetDistrict);
          if (distRegex) filter.district = distRegex;
        }
        if (search) {
          filter.$or = [
            { name: new RegExp(search, 'i') },
            { phone: new RegExp(search, 'i') }
          ];
        }

        const users = await withDbTimeout(User.find(filter).select('-password').sort({ createdAt: -1 }).lean(), 500);

        usersWithProfiles = await Promise.all(users.map(async (u) => {
          let profile = null;
          try {
            if (u.role === 'FARMER') profile = await FarmerProfile.findOne({ userId: u._id }).lean();
            else if (u.role === 'AGRI_SHOP') profile = await AgriShopProfile.findOne({ userId: u._id }).lean();
            else if (u.role === 'EQUIPMENT_PROVIDER') profile = await EquipmentProviderProfile.findOne({ userId: u._id }).lean();
            else if (u.role === 'SERVICE_PROVIDER') profile = await ServiceProviderProfile.findOne({ userId: u._id }).lean();
            else if (u.role === 'DELIVERY_PARTNER') profile = await DeliveryPartnerProfile.findOne({ userId: u._id }).lean();
          } catch (e) {}
          return { ...u, profile };
        }));
      } catch (e) {
        usersWithProfiles = null;
      }
    }

    if (!usersWithProfiles) {
      let list = memoryStore.users || [];
      if (role) list = list.filter(u => u.role === role);
      if (verificationStatus) list = list.filter(u => u.verificationStatus === verificationStatus);
      if (targetDistrict) list = list.filter(u => (u.district || '').toLowerCase() === targetDistrict.toLowerCase());
      if (search) list = list.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.phone.includes(search));

      usersWithProfiles = list.map(u => ({ ...u, profile: null }));
    }

    return res.json({ success: true, count: usersWithProfiles.length, data: usersWithProfiles });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify/Approve/Reject/Suspend User
// @route   PUT /api/admin/users/:id/verify
// @access  Private (ADMIN)
exports.updateUserVerification = async (req, res) => {
  try {
    const { status, note, rejectionReason } = req.body;
    if (!['APPROVED', 'REJECTED', 'SUSPENDED', 'PENDING'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid verification status' });
    }

    let user = null;
    if (mongoose.connection.readyState === 1) {
      try {
        user = await withDbTimeout(User.findById(req.params.id), 500);
      } catch (e) {
        user = null;
      }
    }

    if (!user) {
      user = (memoryStore.users || []).find(u => String(u._id) === String(req.params.id) || String(u.id) === String(req.params.id));
    }

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'SUPER_ADMIN' && req.user?.role !== 'SUPER_ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'District Lead Admins cannot alter Master Super Admin credentials or status. Master Super Admin access is protected.'
      });
    }

    user.verificationStatus = status;
    if (status === 'REJECTED') {
      user.rejectionReason = rejectionReason || note || 'Document verification rejected by AgriSmart Admin.';
    } else if (status === 'APPROVED') {
      user.rejectionReason = '';
    }

    if (mongoose.connection.readyState === 1 && typeof user.save === 'function') {
      try {
        await withDbTimeout(user.save(), 5000);
      } catch (e) {}
    }

    // Keep memoryStore synced as well
    const memUserIdx = (memoryStore.users || []).findIndex(
      u => String(u._id || u.id) === String(req.params.id) || (user.phone && u.phone === user.phone)
    );
    if (memUserIdx >= 0) {
      memoryStore.users[memUserIdx].verificationStatus = user.verificationStatus;
      memoryStore.users[memUserIdx].rejectionReason = user.rejectionReason || '';
    }

    let whatsappDelivery = null;
    if (status === 'APPROVED') {
      whatsappDelivery = await sendApprovalAndStartConversation(user);
    } else {
      const waResult = await notifyUserWithTemplate({
        user,
        eventType: 'ACCOUNT_VERIFICATION_UPDATE',
        templateKey: 'accountStatus',
        vars: { name: user.name, district: user.district || 'India', status },
        extraLines: status === 'REJECTED' ? [`Reason: ${user.rejectionReason}`] : []
      });
      if (waResult) {
        whatsappDelivery = {
          delivered: waResult.delivered,
          provider: waResult.provider,
          status: waResult.status,
          to: waResult.to,
          message: waResult.message,
          errorCode: waResult.errorCode || null,
          errorDetail: waResult.errorDetail || null,
          deepLink: buildWhatsAppDeepLink(user.whatsappNumber || user.phone, waResult.message || '')
        };
      }
    }

    return res.json({
      success: true,
      message: `User status updated to ${status}`,
      whatsappDelivery,
      data: user
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const { saveDistrictStoreItem, deleteDistrictStoreItem } = require('./districtServiceController');

// @desc    Create/Update District Service Support Info
// @route   POST /api/admin/district-services
// @access  Private (ADMIN)
exports.upsertDistrictService = async (req, res) => {
  try {
    const { district, state, serviceNumber, operatingHours, serviceTeamLead, email, officeAddress } = req.body;

    if (!district || !serviceNumber) {
      return res.status(400).json({ success: false, message: 'District name and service number are required' });
    }

    const payload = {
      district,
      state: state || 'Andhra Pradesh',
      serviceNumber,
      operatingHours: operatingHours || '8:00 AM - 8:00 PM (Mon-Sat)',
      serviceTeamLead: serviceTeamLead || 'AgriSmart District Coordinator',
      email: email || '',
      officeAddress: officeAddress || '',
      isActive: true
    };

    let service = null;
    if (mongoose.connection.readyState === 1) {
      try {
        service = await withDbTimeout(DistrictService.findOneAndUpdate(
          { district: new RegExp(`^${district}$`, 'i') },
          payload,
          { new: true, upsert: true }
        ), 500);
      } catch (e) {
        service = null;
      }
    }

    // Update in-memory fallback store to guarantee persistence
    const memorySaved = saveDistrictStoreItem(payload);

    return res.json({
      success: true,
      message: `District support hotline configuration saved for ${district}`,
      data: service || memorySaved
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete District Service Support Info
// @route   DELETE /api/admin/district-services/:district
// @access  Private (ADMIN)
exports.deleteDistrictService = async (req, res) => {
  try {
    const { district } = req.params;

    if (mongoose.connection.readyState === 1) {
      try {
        await withDbTimeout(DistrictService.deleteOne({ district: new RegExp(`^${district}$`, 'i') }), 500);
      } catch (e) {}
    }

    deleteDistrictStoreItem(district);

    return res.json({
      success: true,
      message: `District support configuration for ${district} deleted successfully`
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Grant or Revoke District Lead Admin Access for a Provider/User
// @route   PUT /api/admin/users/:id/district-admin
// @access  Private (ADMIN)
exports.toggleDistrictAdminAccess = async (req, res) => {
  try {
    const { isDistrictAdmin, managedDistrict } = req.body;
    const isDbConnected = mongoose.connection.readyState === 1;

    let user = null;
    if (isDbConnected) {
      try {
        user = await withDbTimeout(User.findById(req.params.id), 5000);
      } catch (e) {
        user = null;
      }
    }

    if (!user) {
      user = (memoryStore.users || []).find(u => String(u._id) === String(req.params.id) || String(u.id) === String(req.params.id));
    }

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'SUPER_ADMIN' && req.user?.role !== 'SUPER_ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'District Lead Admins cannot alter Master Super Admin credentials or status. Master Super Admin access is protected.'
      });
    }

    const granted = Boolean(isDistrictAdmin);
    user.isDistrictAdmin = granted;
    user.managedDistrict = granted ? (managedDistrict || user.district || 'Guntur') : '';
    if (granted) {
      user.role = 'ADMIN';
      user.verificationStatus = 'APPROVED';
    } else if (user.role === 'ADMIN') {
      user.role = 'FARMER';
    }

    let savedToMongo = false;
    if (isDbConnected && typeof user.save === 'function') {
      await withDbTimeout(user.save(), 5000);
      savedToMongo = true;
    }

    const memIdx = (memoryStore.users || []).findIndex(
      u => String(u._id || u.id) === String(user._id || user.id) || u.phone === user.phone
    );
    if (memIdx >= 0) {
      memoryStore.users[memIdx].isDistrictAdmin = user.isDistrictAdmin;
      memoryStore.users[memIdx].managedDistrict = user.managedDistrict;
      memoryStore.users[memIdx].role = user.role;
      memoryStore.users[memIdx].verificationStatus = user.verificationStatus;
    }

    return res.json({
      success: true,
      storage: savedToMongo ? 'mongodb' : 'memory',
      dbConnected: isDbConnected,
      message: granted
        ? `⭐ Granted District Lead Admin Access to ${user.name} for ${user.managedDistrict} District`
        : `🚫 Revoked District Lead Admin Access from ${user.name}`,
      data: user
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Super Admin Creates & Appoints New District Service Provider Admin
// @route   POST /api/admin/create-admin
// @access  Private (SUPER_ADMIN)
exports.createDistrictAdmin = async (req, res) => {
  try {
    const { name, phone, password, district, state } = req.body;

    if (req.user?.role !== 'SUPER_ADMIN' && req.user?.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Only Master Super Admin can appoint and create new District Lead Admins.'
      });
    }

    if (!name || !phone || !password || !district) {
      return res.status(400).json({
        success: false,
        message: 'Name, mobile number, password, and assigned district territory are required.'
      });
    }

    const cleanName = String(name).trim();
    const cleanPhone = String(phone).trim();
    const cleanState = String(state || 'Andhra Pradesh').trim();
    const cleanDistrict = String(district || 'Guntur').trim();

    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const userPayload = {
      name: cleanName,
      phone: cleanPhone,
      password: hashedPassword,
      role: 'ADMIN',
      district: cleanDistrict,
      state: cleanState,
      verificationStatus: 'APPROVED',
      isDistrictAdmin: true,
      managedDistrict: cleanDistrict
    };

    const isDbConnected = mongoose.connection.readyState === 1;
    let newUser = null;
    if (isDbConnected) {
      let existing = await withDbTimeout(User.findOne({ phone: cleanPhone }), 5000);
      if (existing) {
        existing.name = cleanName;
        existing.password = hashedPassword;
        existing.role = 'ADMIN';
        existing.district = cleanDistrict;
        existing.state = cleanState;
        existing.verificationStatus = 'APPROVED';
        existing.isDistrictAdmin = true;
        existing.managedDistrict = cleanDistrict;
        await withDbTimeout(existing.save(), 5000);
        newUser = existing;
      } else {
        newUser = await withDbTimeout(User.create(userPayload), 5000);
      }
    }

    const existingIndex = (memoryStore.users || []).findIndex(u => u.phone === cleanPhone);
    const memUser = {
      _id: newUser ? newUser._id.toString() : `mem_admin_${Date.now()}`,
      ...userPayload
    };

    if (existingIndex >= 0) {
      memoryStore.users[existingIndex] = { ...memoryStore.users[existingIndex], ...memUser };
    } else {
      memoryStore.users.push(memUser);
    }

    const storage = newUser ? 'mongodb' : 'memory';

    return res.json({
      success: true,
      storage,
      dbConnected: isDbConnected,
      message: newUser
        ? `⭐ AgriSmart Service Provider Admin saved to MongoDB for ${cleanDistrict} District! Mobile: ${cleanPhone}`
        : `⚠️ MongoDB Atlas disconnected — saved temporarily in memory only for ${cleanDistrict} District (Mobile: ${cleanPhone}). Whitelist IP in MongoDB Atlas to persist across restarts.`,
      user: {
        id: memUser._id,
        name: memUser.name,
        phone: memUser.phone,
        role: memUser.role,
        state: memUser.state,
        district: memUser.district,
        managedDistrict: memUser.managedDistrict,
        isDistrictAdmin: true
      }
    });
  } catch (error) {
    console.error('❌ createDistrictAdmin MongoDB error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get System Audit Logs
// @route   GET /api/admin/audit-logs
// @access  Private (ADMIN)
exports.getAuditLogs = async (req, res) => {
  try {
    let logs = null;
    if (mongoose.connection.readyState === 1) {
      try {
        logs = await withDbTimeout(AuditLog.find().sort({ createdAt: -1 }).limit(100), 5000);
      } catch (e) {
        logs = null;
      }
    }

    if (!logs) {
      logs = memoryStore.auditLogs || [];
    }

    return res.json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get All Appointed District Admins across India
// @route   GET /api/admin/district-admins
// @access  Private (SUPER_ADMIN)
exports.getDistrictAdmins = async (req, res) => {
  try {
    const isDbConnected = mongoose.connection.readyState === 1;
    let admins = null;
    const filter = {
      $and: [
        { role: { $ne: 'SUPER_ADMIN' } },
        {
          $or: [
            { role: { $in: ['ADMIN', 'DISTRICT_ADMIN'] } },
            { isDistrictAdmin: true }
          ]
        }
      ]
    };

    if (isDbConnected) {
      try {
        admins = await withDbTimeout(User.find(filter).select('-password').sort({ createdAt: -1 }).lean(), 5000);
      } catch (e) {
        console.warn('⚠️ getDistrictAdmins MongoDB read warning:', e.message);
        admins = null;
      }
    }

    if (Array.isArray(admins)) {
      return res.json({
        success: true,
        dbConnected: true,
        storage: 'mongodb',
        count: admins.length,
        data: admins
      });
    }

    const memAdmins = (memoryStore.users || [])
      .filter(u => (u.role === 'ADMIN' || u.role === 'DISTRICT_ADMIN' || u.isDistrictAdmin) && u.role !== 'SUPER_ADMIN')
      .map(({ password, ...safeUser }) => safeUser);

    return res.json({
      success: true,
      dbConnected: isDbConnected,
      storage: 'memory',
      count: memAdmins.length,
      data: memAdmins
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Super Admin Reassigns District Admin Territory
// @route   PUT /api/admin/district-admins/:id/reassign
// @access  Private (SUPER_ADMIN)
exports.reassignDistrictAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { state, district } = req.body;

    if (!district) {
      return res.status(400).json({ success: false, message: 'New district territory is required.' });
    }

    const isDbConnected = mongoose.connection.readyState === 1;
    let user = null;
    if (isDbConnected) {
      try {
        user = await withDbTimeout(User.findById(id), 5000);
      } catch (e) {
        user = null;
      }
    }

    if (!user) {
      user = (memoryStore.users || []).find(u => String(u._id || u.id) === String(id));
    }

    if (!user) {
      return res.status(404).json({ success: false, message: 'District Admin not found.' });
    }

    if (user.role === 'SUPER_ADMIN') {
      return res.status(403).json({ success: false, message: 'Master Super Admin territory cannot be altered.' });
    }

    user.state = state || user.state || 'Andhra Pradesh';
    user.district = district;
    user.managedDistrict = district;
    user.isDistrictAdmin = true;
    user.role = 'ADMIN';

    let savedToMongo = false;
    if (isDbConnected && typeof user.save === 'function') {
      await withDbTimeout(user.save(), 5000);
      savedToMongo = true;
    }

    const memIdx = (memoryStore.users || []).findIndex(
      u => String(u._id || u.id) === String(id) || u.phone === user.phone
    );
    if (memIdx >= 0) {
      memoryStore.users[memIdx].state = user.state;
      memoryStore.users[memIdx].district = user.district;
      memoryStore.users[memIdx].managedDistrict = user.managedDistrict;
      memoryStore.users[memIdx].isDistrictAdmin = true;
      memoryStore.users[memIdx].role = 'ADMIN';
    }

    return res.json({
      success: true,
      storage: savedToMongo ? 'mongodb' : 'memory',
      dbConnected: isDbConnected,
      message: `⭐ Reassigned ${user.name} to ${district} District (${user.state})`,
      data: user
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Super Admin Removes/Revokes District Admin Access
// @route   DELETE /api/admin/district-admins/:id
// @access  Private (SUPER_ADMIN)
exports.deleteDistrictAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const isDbConnected = mongoose.connection.readyState === 1;

    let user = null;
    if (isDbConnected) {
      try {
        user = await withDbTimeout(User.findById(id), 5000);
      } catch (e) {
        user = null;
      }
    }

    if (!user) {
      user = (memoryStore.users || []).find(u => String(u._id || u.id) === String(id));
    }

    if (!user) {
      return res.status(404).json({ success: false, message: 'District Admin not found.' });
    }

    if (user.role === 'SUPER_ADMIN') {
      return res.status(403).json({ success: false, message: 'Master Super Admin cannot be removed.' });
    }

    const adminName = user.name;
    const adminDistrict = user.managedDistrict || user.district;

    // Revoke admin rights: demote to normal role and remove managedDistrict
    user.role = 'FARMER';
    user.isDistrictAdmin = false;
    user.managedDistrict = '';

    let savedToMongo = false;
    if (isDbConnected && typeof user.save === 'function') {
      await withDbTimeout(user.save(), 5000);
      savedToMongo = true;
    }

    const memIdx = (memoryStore.users || []).findIndex(
      u => String(u._id || u.id) === String(id) || u.phone === user.phone
    );
    if (memIdx >= 0) {
      memoryStore.users[memIdx].role = 'FARMER';
      memoryStore.users[memIdx].isDistrictAdmin = false;
      memoryStore.users[memIdx].managedDistrict = '';
    }

    return res.json({
      success: true,
      storage: savedToMongo ? 'mongodb' : 'memory',
      dbConnected: isDbConnected,
      message: `🚫 Revoked District Admin authority from ${adminName} for ${adminDistrict}. Demoted to standard user.`
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
