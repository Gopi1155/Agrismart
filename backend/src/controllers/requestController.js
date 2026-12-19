const mongoose = require('mongoose');
const Request = require('../models/Request');
const User = require('../models/User');
const { Notification, AuditLog } = require('../models/NotificationAudit');
const { memoryStore } = require('../config/db');
const {
  notifyUserWithTemplate,
  notifyConsumersAboutFarmerProduct,
  notifyFarmerAboutConsumerView,
  notifyDistrictProvidersOnRequest
} = require('../utils/whatsappService');

// Helper for fast DB timeouts to prevent 10000ms buffers
const withDbTimeout = (promise, ms = 5000) => {
  const effectiveMs = Math.max(ms || 5000, 5000);
  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error('DB operation timeout')), effectiveMs);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timeoutId));
};

// Helper to generate sequential Request ID (e.g. REQ-AGR-100245)
const generateRequestId = () => {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `REQ-AGR-${randomDigits}`;
};

// Smart type matcher helper for flexible query matching
const matchesType = (reqType, targetType) => {
  if (!targetType) return true;
  if (!reqType) return false;

  const r = reqType.toUpperCase();
  const t = targetType.toUpperCase();

  if (r === t) return true;

  if (t === 'EQUIPMENT_RENTAL' || t === 'EQUIPMENT') {
    return r.includes('EQUIPMENT');
  }
  if (t === 'FERTILIZER' || t === 'INPUT_PURCHASE' || t === 'FERTILIZER_BUY') {
    return r.includes('FERTILIZER') || r.includes('INPUT') || r.includes('PURCHASE');
  }
  if (t === 'SERVICE_BOOKING' || t === 'SERVICE') {
    return r.includes('SERVICE') || r.includes('DISEASE') || r.includes('SOIL') || r.includes('DRONE');
  }
  if (t === 'CROP_SELLING' || t === 'CROP_SALE' || t === 'CROP') {
    return r.includes('CROP') || r.includes('SELL');
  }
  if (t.includes('AQUA')) {
    return r.includes('AQUA') || r.includes('FISH') || r.includes('SHRIMP') || r.includes('PRAWN');
  }

  return false;
};

// @desc    Submit a new service / product / equipment / selling request to AgriSmart
// @route   POST /api/requests
// @access  Private (FARMER, CONSUMER, etc.)
exports.createRequest = async (req, res) => {
  try {
    const {
      requestType, // FERTILIZER, EQUIPMENT_RENTAL, SERVICE_BOOKING, CROP_SELLING, CONSUMER_PURCHASE
      items,
      equipmentDetails,
      serviceDetails,
      cropDetails,
      location,
      userNotes,
      totalAmount
    } = req.body;

    if (!requestType) {
      return res.status(400).json({ success: false, message: 'Request type is required' });
    }

    const requestId = generateRequestId();

    const userDistrict = req.user?.district || location?.district || 'Guntur';

    const requestLocation = {
      village: location?.village || req.user?.village || '',
      mandal: location?.mandal || req.user?.mandal || '',
      district: userDistrict,
      state: location?.state || req.user?.state || 'Andhra Pradesh',
      address: location?.address || req.user?.address || ''
    };

    const statusHistory = [
      {
        status: 'REQUESTED',
        updatedBy: req.user.id || req.user._id,
        updatedByName: req.user.name || 'User',
        note: `Request submitted by ${req.user.role || 'User'} (${req.user.name}) to ${userDistrict} District Admin team.`
      }
    ];

    const normalizedCropDetails = cropDetails && typeof cropDetails === 'object'
      ? {
          ...cropDetails,
          photos: Array.isArray(cropDetails.photos)
            ? cropDetails.photos
                .filter((p) => typeof p === 'string' && /^(data:image\/|https?:\/\/|\/api\/)/i.test(p.trim()))
                .slice(0, 5)
            : []
        }
      : {};

    const reqData = {
      _id: `req_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      requestId,
      requesterId: req.user.id,
      requesterName: req.user.name || 'AgriSmart Farmer',
      requesterPhone: req.user.phone || '9876543210',
      requesterRole: req.user.role || 'FARMER',
      requestType,
      items: items || [],
      equipmentDetails: equipmentDetails || {},
      serviceDetails: serviceDetails || {},
      cropDetails: normalizedCropDetails,
      location: requestLocation,
      totalAmount: Number(totalAmount) || 0,
      userNotes: userNotes || '',
      status: 'REQUESTED',
      paymentStatus: 'PENDING',
      statusHistory,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    let newReq = null;

    if (mongoose.connection.readyState === 1) {
      try {
        newReq = await withDbTimeout(Request.create({
          requestId,
          requesterId: req.user.id,
          requesterName: req.user.name,
          requesterPhone: req.user.phone,
          requesterRole: req.user.role,
          requestType,
          items: items || [],
          equipmentDetails: equipmentDetails || {},
          serviceDetails: serviceDetails || {},
          cropDetails: normalizedCropDetails,
          location: requestLocation,
          totalAmount: Number(totalAmount) || 0,
          userNotes: userNotes || '',
          status: 'REQUESTED',
          paymentStatus: 'PENDING',
          statusHistory
        }), 500);

        try {
          await withDbTimeout(Notification.create({
            userId: req.user.id,
            title: `Request Created #${requestId}`,
            message: `Your ${requestType.replace('_', ' ')} request has been registered. AgriSmart Service Team will process and assign verified local providers.`,
            type: 'REQUEST_UPDATE',
            link: `/requests/${newReq._id}`
          }), 500);

          await withDbTimeout(AuditLog.create({
            userId: req.user.id,
            userRole: req.user.role,
            action: 'REQUEST_CREATED',
            entity: 'Request',
            entityId: requestId,
            metadata: { requestType, district: requestLocation.district }
          }), 500);
        } catch (auditErr) {
          console.warn('Notification/Audit log write timeout handled silently.');
        }
      } catch (dbErr) {
        console.warn(`⚠️ MongoDB create request fallback (${dbErr.message})`);
        newReq = null;
      }
    }

    // Always persist to memory store for instant real-time sync across memory & DB
    if (!memoryStore.requests) memoryStore.requests = [];
    const memReq = newReq ? (newReq.toObject ? newReq.toObject() : newReq) : reqData;
    // Check if not already in memoryStore
    if (!memoryStore.requests.some(r => r.requestId === memReq.requestId || String(r._id) === String(memReq._id))) {
      memoryStore.requests.unshift(memReq);
    }

    if (!newReq) {
      newReq = reqData;
    }

    if (!memoryStore.notifications) memoryStore.notifications = [];
    memoryStore.notifications.unshift({
      _id: `notif_${Date.now()}`,
      userId: req.user.id,
      title: `Request Created #${requestId}`,
      message: `Your ${requestType.replace('_', ' ')} request has been registered. AgriSmart Service Team will process and assign verified local providers.`,
      type: 'REQUEST_UPDATE',
      link: `/requests/${newReq._id}`,
      isRead: false,
      createdAt: new Date()
    });

    if (!memoryStore.auditLogs) memoryStore.auditLogs = [];
    memoryStore.auditLogs.unshift({
      _id: `audit_${Date.now()}`,
      userId: req.user.id,
      userRole: req.user.role,
      action: 'REQUEST_CREATED',
      entity: 'Request',
      entityId: requestId,
      metadata: { requestType, district: requestLocation.district },
      timestamp: new Date()
    });

    // Notify requester on WhatsApp in their selected language & district
    notifyUserWithTemplate({
      userId: req.user.id,
      eventType: 'REQUEST_CREATED',
      templateKey: 'reqAlertCreated',
      vars: {
        reqId: requestId,
        category: requestType.replace(/_/g, ' '),
        district: requestLocation.district || 'India'
      }
    }).catch(() => {});

    // When a Farmer lists a produce item in Farmer Sell Dashboard, alert Consumers via WhatsApp & report reach to Farmer
    if (matchesType(requestType, 'CROP_SELLING')) {
      const crop = cropDetails || {};
      const productName = crop.cropName || (Array.isArray(items) && items[0]?.title) || 'Fresh Farm Produce';
      const qtyLabel = crop.quantity ? `${crop.quantity} ${crop.unit || 'Quintal'}${crop.grade ? ` • ${crop.grade}` : ''}` : 'Available';
      notifyConsumersAboutFarmerProduct({
        product: productName,
        qty: qtyLabel,
        price: crop.expectedPrice || totalAmount || 0,
        district: requestLocation.district || req.user.district || 'India',
        state: requestLocation.state || req.user.state || '',
        farmerName: req.user.name || 'AgriSmart Farmer',
        farmerId: req.user.id,
        requestId
      }).catch(() => {});
    } else {
      // Alert matching local district Providers (Agri Shop, Equipment, Service, Delivery) on WhatsApp
      notifyDistrictProvidersOnRequest({
        requestType,
        requestId,
        district: requestLocation.district || req.user.district || 'India',
        state: requestLocation.state || req.user.state || '',
        customerName: req.user.name || 'AgriSmart Member'
      }).catch(() => {});
    }

    return res.status(201).json({
      success: true,
      message: 'Request submitted successfully to AgriSmart Service Team',
      requestId: newReq.requestId,
      data: newReq
    });
  } catch (error) {
    console.error('Create Request Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user requests or assigned requests
// @route   GET /api/requests
// @access  Private
exports.getRequests = async (req, res) => {
  try {
    const { status, type, district } = req.query;
    let dbRequests = [];

    // Determine target district for admin isolation (Strict territory routing)
    const cleanDistrictParam = (val) =>
      String(val || '')
        .replace(/\s*\(Global\)\s*/gi, '')
        .replace(/\s+District$/i, '')
        .trim();

    let targetDistrict = '';
    if (req.user?.role === 'SUPER_ADMIN') {
      // Super Admin sees ALL districts by default, or filters by specific district if requested
      targetDistrict = cleanDistrictParam(district);
    } else if (req.user?.role === 'ADMIN') {
      // District Admin is strictly locked to their appointed district territory ONLY
      targetDistrict = cleanDistrictParam(req.user?.managedDistrict || req.user?.district || '');
    }

    if (mongoose.connection.readyState === 1) {
      try {
        let filter = {};
        if (req.user.role === 'ADMIN' || req.user.role === 'SUPER_ADMIN') {
          if (targetDistrict) {
            const escapedDist = targetDistrict.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const distRegex = new RegExp(`^${escapedDist}(\\s+District)?$`, 'i');
            filter.$or = [
              { 'location.district': distRegex },
              { district: distRegex },
              { farmerDistrict: distRegex }
            ];
          }
        } else if (req.user.role === 'FARMER' || req.user.role === 'CONSUMER') {
          filter.requesterId = req.user.id;
        } else if (req.user.role === 'AGRI_SHOP' || req.user.role === 'EQUIPMENT_PROVIDER' || req.user.role === 'SERVICE_PROVIDER') {
          filter.assignedProviderId = req.user.id;
        } else if (req.user.role === 'DELIVERY_PARTNER') {
          filter.assignedDeliveryPartnerId = req.user.id;
        }

        if (status) filter.status = status;
        if (type) {
          if (type.includes('EQUIPMENT')) {
            filter.requestType = { $regex: 'EQUIPMENT', $options: 'i' };
          } else if (type.includes('FERTILIZER') || type.includes('INPUT')) {
            filter.requestType = { $regex: 'FERTILIZER|INPUT|PURCHASE', $options: 'i' };
          } else if (type.includes('SERVICE')) {
            filter.requestType = { $regex: 'SERVICE|DISEASE|SOIL|DRONE', $options: 'i' };
          } else if (type.includes('CROP')) {
            filter.requestType = { $regex: 'CROP|SELL', $options: 'i' };
          } else {
            filter.requestType = type;
          }
        }

        dbRequests = await withDbTimeout(Request.find(filter).sort({ createdAt: -1 }).lean(), 5000) || [];
      } catch (e) {
        dbRequests = [];
      }
    }

    // Filter memory store requests
    let memList = memoryStore.requests || [];
    if (req.user.role === 'ADMIN' || req.user.role === 'SUPER_ADMIN') {
      if (targetDistrict) {
        memList = memList.filter(r => {
          const d = (r.location && r.location.district) || r.district || r.farmerDistrict || '';
          return d.toLowerCase().includes(targetDistrict.toLowerCase());
        });
      }
    } else if (req.user.role === 'FARMER' || req.user.role === 'CONSUMER') {
      memList = memList.filter(r => String(r.requesterId) === String(req.user.id) || String(r.requesterId) === String(req.user._id));
    } else if (req.user.role === 'AGRI_SHOP' || req.user.role === 'EQUIPMENT_PROVIDER' || req.user.role === 'SERVICE_PROVIDER') {
      memList = memList.filter(r => String(r.assignedProviderId) === String(req.user.id) || String(r.assignedProviderId) === String(req.user._id));
    } else if (req.user.role === 'DELIVERY_PARTNER') {
      memList = memList.filter(r => String(r.assignedDeliveryPartnerId) === String(req.user.id) || String(r.assignedDeliveryPartnerId) === String(req.user._id));
    }

    if (status) memList = memList.filter(r => r.status === status);
    if (type) memList = memList.filter(r => matchesType(r.requestType, type));

    // Combine memoryStore and DB requests, removing duplicates
    const seen = new Set();
    const combined = [];

    for (const item of [...memList, ...dbRequests]) {
      const obj = item.toObject ? item.toObject() : item;
      const key = obj.requestId || String(obj._id);
      if (!seen.has(key)) {
        seen.add(key);
        combined.push(obj);
      }
    }

    combined.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

    return res.json({ success: true, count: combined.length, data: combined });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single request details by ID
// @route   GET /api/requests/:id
// @access  Private
exports.getRequestById = async (req, res) => {
  try {
    let request = null;

    if (mongoose.connection.readyState === 1) {
      try {
        request = await withDbTimeout(Request.findById(req.params.id), 500);
      } catch (e) {
        request = null;
      }
    }

    if (!request) {
      request = (memoryStore.requests || []).find(r => String(r._id) === String(req.params.id) || String(r.requestId) === String(req.params.id));
    }

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    // Authorization check
    if (
      req.user.role !== 'ADMIN' &&
      req.user.role !== 'SUPER_ADMIN' &&
      String(request.requesterId) !== String(req.user.id) &&
      (!request.assignedProviderId || String(request.assignedProviderId) !== String(req.user.id)) &&
      (!request.assignedDeliveryPartnerId || String(request.assignedDeliveryPartnerId) !== String(req.user.id))
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this request' });
    }

    return res.json({ success: true, data: request });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update Request Status & Assignment (AgriSmart Admin & Providers)
// @route   PUT /api/requests/:id/status
// @access  Private
exports.updateRequestStatus = async (req, res) => {
  try {
    const {
      status,
      assignedTeamMemberId,
      assignedTeamMemberName,
      assignedProviderId,
      assignedProviderName,
      assignedDeliveryPartnerId,
      assignedDeliveryPartnerName,
      adminNotes,
      totalAmount,
      paymentStatus,
      paymentMethod,
      note
    } = req.body;

    let request = null;

    if (mongoose.connection.readyState === 1) {
      try {
        request = await withDbTimeout(Request.findById(req.params.id), 500);
      } catch (e) {
        request = null;
      }
    }

    if (!request) {
      request = (memoryStore.requests || []).find(r => String(r._id) === String(req.params.id) || String(r.requestId) === String(req.params.id));
    }

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    if (status) request.status = status;
    if (assignedTeamMemberId) {
      request.assignedTeamMemberId = assignedTeamMemberId;
      request.assignedTeamMemberName = assignedTeamMemberName || 'AgriSmart Staff';
    }
    if (assignedProviderId) {
      request.assignedProviderId = assignedProviderId;
      request.assignedProviderName = assignedProviderName || 'Verified Partner';
    } else if (assignedProviderName) {
      request.assignedProviderName = assignedProviderName;
    }

    if (assignedDeliveryPartnerId) {
      request.assignedDeliveryPartnerId = assignedDeliveryPartnerId;
      request.assignedDeliveryPartnerName = assignedDeliveryPartnerName || 'Delivery Partner';
    } else if (assignedDeliveryPartnerName) {
      request.assignedDeliveryPartnerName = assignedDeliveryPartnerName;
    }

    if (adminNotes !== undefined) request.adminNotes = adminNotes;
    if (totalAmount !== undefined) request.totalAmount = Number(totalAmount);
    if (paymentStatus) request.paymentStatus = paymentStatus;
    if (paymentMethod) request.paymentMethod = paymentMethod;

    const historyEntry = {
      status: status || request.status,
      updatedBy: req.user.id,
      updatedByName: `${req.user.name} (${req.user.role.replace('_', ' ')})`,
      note: note || `Status updated to ${status || request.status}`,
      timestamp: new Date()
    };

    if (!request.statusHistory) request.statusHistory = [];
    request.statusHistory.push(historyEntry);

    if (mongoose.connection.readyState === 1 && typeof request.save === 'function') {
      try {
        await withDbTimeout(request.save(), 500);
      } catch (e) {
        // fallback memory update complete
      }
    }

    // Always sync memoryStore copy if present
    if (memoryStore.requests) {
      const idx = memoryStore.requests.findIndex(r => String(r._id) === String(request._id) || r.requestId === request.requestId);
      const updatedObj = request.toObject ? request.toObject() : request;
      if (idx !== -1) {
        memoryStore.requests[idx] = { ...memoryStore.requests[idx], ...updatedObj };
      } else {
        memoryStore.requests.unshift(updatedObj);
      }
    }

    // Send localized WhatsApp status updates to Requester, Assigned Provider, and Assigned Delivery Partner
    const reqNum = request.requestId || request._id;
    const statusText = status || request.status;
    const reqDistrict = request.location?.district || 'India';
    if (request.requesterId) {
      notifyUserWithTemplate({
        userId: request.requesterId,
        eventType: 'REQUEST_STATUS_UPDATE',
        templateKey: 'reqAlertUpdate',
        vars: { reqId: reqNum, district: reqDistrict, status: statusText },
        extraLines: [
          request.assignedProviderName ? `Partner: ${request.assignedProviderName}` : '',
          request.assignedDeliveryPartnerName ? `Delivery: ${request.assignedDeliveryPartnerName}` : '',
          note || ''
        ]
      }).catch(() => {});
    }
    if (assignedProviderId && String(assignedProviderId) !== String(req.user.id)) {
      notifyUserWithTemplate({
        userId: assignedProviderId,
        eventType: 'PROVIDER_JOB_ASSIGNED',
        templateKey: 'jobAssigned',
        vars: { reqId: reqNum, customer: request.requesterName || 'Member', district: reqDistrict }
      }).catch(() => {});
    }
    if (assignedDeliveryPartnerId && String(assignedDeliveryPartnerId) !== String(req.user.id)) {
      notifyUserWithTemplate({
        userId: assignedDeliveryPartnerId,
        eventType: 'DELIVERY_ASSIGNED',
        templateKey: 'deliveryAssigned',
        vars: { reqId: reqNum, district: reqDistrict }
      }).catch(() => {});
    }

    return res.json({ success: true, message: 'Request updated successfully', data: request });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get available Farmer Sell Dashboard produce listings for Consumers
// @route   GET /api/requests/available-crops
// @access  Public
exports.getAvailableFarmerProducts = async (req, res) => {
  try {
    let dbCrops = [];
    if (mongoose.connection.readyState === 1) {
      try {
        dbCrops = await withDbTimeout(
          Request.find({
            requestType: { $in: ['CROP_SELLING', 'CROP_SALE'] },
            status: { $nin: ['CANCELLED', 'REJECTED'] }
          })
            .sort({ createdAt: -1 })
            .limit(30)
            .lean(),
          5000
        );
      } catch (e) {
        dbCrops = [];
      }
    }

    const memCrops = (memoryStore.requests || []).filter(
      (r) =>
        matchesType(r.requestType, 'CROP_SELLING') &&
        !['CANCELLED', 'REJECTED'].includes(String(r.status || '').toUpperCase())
    );

    const seen = new Set();
    const combined = [];
    for (const item of [...memCrops, ...dbCrops]) {
      const key = item.requestId || String(item._id);
      if (!seen.has(key)) {
        seen.add(key);
        combined.push(item);
      }
    }

    combined.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

    return res.json({ success: true, count: combined.length, data: combined });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Record Consumer product view & notify Farmer on WhatsApp
// @route   POST /api/requests/crop-view/:id
// @access  Private
exports.trackFarmerProductView = async (req, res) => {
  try {
    const idParam = req.params.id;
    let listing = null;

    if (mongoose.connection.readyState === 1) {
      try {
        listing = await withDbTimeout(
          Request.findOne({
            $or: [
              { requestId: idParam },
              ...(mongoose.isValidObjectId(idParam) ? [{ _id: idParam }] : [])
            ]
          }).lean(),
          5000
        );
      } catch (e) {
        listing = null;
      }
    }

    if (!listing) {
      listing = (memoryStore.requests || []).find(
        (r) => String(r._id) === String(idParam) || String(r.requestId) === String(idParam)
      );
    }

    if (!listing) {
      return res.status(404).json({ success: false, message: 'Product listing not found' });
    }

    const result = await notifyFarmerAboutConsumerView({ listing, consumer: req.user });
    return res.json({
      success: true,
      views: result.views,
      notifiedFarmer: result.notified
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
