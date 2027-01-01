const mongoose = require('mongoose');
const LogisticsPool = require('../models/LogisticsPool');
const { memoryStore } = require('../config/db');

const POOL_STATUS_SEQUENCE = [
  'OPEN_POOLING',
  'DRIVER_CLAIMED',
  'AT_PICKUP_VILLAGE',
  'PICKED_UP',
  'IN_TRANSIT',
  'AT_APMC_YARD',
  'DELIVERED'
];

const MILESTONE_LABELS = {
  OPEN_POOLING: 'Shared Trip Pool Opened',
  DRIVER_CLAIMED: 'Delivery Partner Claimed Trip',
  AT_PICKUP_VILLAGE: 'Vehicle Arrived at Village Pickup',
  PICKED_UP: 'Produce Loaded & Verified',
  IN_TRANSIT: 'In Transit to APMC Yard',
  AT_APMC_YARD: 'Arrived at APMC Mandi Yard',
  DELIVERED: 'Unloaded & Delivery Completed'
};

const getMemPools = () => {
  if (!Array.isArray(memoryStore.logisticsPools)) {
    memoryStore.logisticsPools = [];
  }
  return memoryStore.logisticsPools;
};

const estimateSoloFreight = (qtyQuintals, baseTripFreight) => {
  const minSolo = Math.round(Math.max(1200, baseTripFreight * 0.65));
  const byWeight = Math.round(qtyQuintals * 130 + 700);
  return Math.max(minSolo, byWeight);
};

const recalculatePoolShares = (pool) => {
  const participants = Array.isArray(pool.participants) ? pool.participants : [];
  const totalUsed = participants.reduce((sum, p) => sum + Math.max(0.5, Number(p.quantityQuintals) || 0), 0);
  pool.usedQuintals = Number(totalUsed.toFixed(1));

  const freight = Math.max(100, Number(pool.baseTripFreight) || 2800);
  const perQtl = totalUsed > 0 ? Math.round(freight / totalUsed) : Math.round(freight / Math.max(1, pool.totalCapacityQuintals || 40));
  pool.costPerQuintalShared = perQtl;

  participants.forEach((p) => {
    const q = Math.max(0.5, Number(p.quantityQuintals) || 0);
    const share = totalUsed > 0 ? Math.round((q / totalUsed) * freight) : freight;
    const solo = estimateSoloFreight(q, freight);
    p.soloCostEstimate = solo;
    p.sharedCostShare = share;
    p.savingsAmount = Math.max(0, solo - share);
  });
};

// @desc    List logistics pooling trips for farmer's district / mandal or delivery partner
// @route   GET /api/logistics-pools
// @access  Private
exports.getLogisticsPools = async (req, res) => {
  try {
    const { state, district, mandal, apmcYard } = req.query || {};
    const targetDistrict = String(district || '').trim();
    const targetMandal = String(mandal || '').trim();
    const targetYard = String(apmcYard || '').trim();

    let pools = [];
    if (mongoose.connection.readyState === 1) {
      try {
        const filter = {};
        if (targetDistrict && targetDistrict !== 'ALL') {
          filter.district = new RegExp(`^${targetDistrict.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
        }
        pools = await LogisticsPool.find(filter).sort({ createdAt: -1 }).limit(40).lean();
      } catch (err) {
        console.warn('⚠️ LogisticsPool query fallback:', err.message);
      }
    }

    const memPools = getMemPools();
    const seen = new Set(pools.map((p) => String(p._id)));
    for (const mp of memPools) {
      if (!seen.has(String(mp._id))) pools.push(mp);
    }

    const filtered = pools.filter((p) => {
      if (state && state !== 'ALL' && p.state && p.state.toLowerCase() !== String(state).toLowerCase()) return false;
      if (targetDistrict && targetDistrict !== 'ALL' && p.district && p.district.toLowerCase() !== targetDistrict.toLowerCase()) return false;
      if (targetMandal && p.mandal && !p.mandal.toLowerCase().includes(targetMandal.toLowerCase())) return false;
      if (targetYard && p.destinationApmcYard && !p.destinationApmcYard.toLowerCase().includes(targetYard.toLowerCase())) return false;
      return true;
    });

    filtered.forEach((p) => recalculatePoolShares(p));
    filtered.sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime());

    return res.json({
      success: true,
      count: filtered.length,
      pools: filtered
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a new shared logistics trip pool (Farmer or Delivery Partner)
// @route   POST /api/logistics-pools
// @access  Private
exports.createLogisticsPool = async (req, res) => {
  try {
    const {
      state,
      district,
      mandal,
      village,
      destinationApmcYard,
      dispatchDate,
      vehicleType = 'Pickup Truck',
      vehicleNumber = '',
      totalCapacityQuintals = 40,
      baseTripFreight = 2800,
      cropName,
      quantityQuintals
    } = req.body || {};

    const cleanState = String(state || req.user?.state || 'Andhra Pradesh').trim();
    const cleanDistrict = String(district || req.user?.district || 'Guntur').trim();
    const cleanMandal = String(mandal || req.user?.mandal || '').trim();
    const cleanYard = String(destinationApmcYard || `${cleanDistrict} APMC Yard`).trim();
    const cleanDate = String(dispatchDate || new Date().toISOString().split('T')[0]).trim();
    const capacity = Math.max(5, Number(totalCapacityQuintals) || 40);
    const freight = Math.max(300, Number(baseTripFreight) || 2800);
    const role = String(req.user?.role || 'FARMER').toUpperCase();
    const isDriver = role === 'DELIVERY_PARTNER';

    const participants = [];
    if (!isDriver && cropName && Number(quantityQuintals) > 0) {
      participants.push({
        farmerId: String(req.user.id),
        farmerName: req.user.name || 'Farmer',
        village: String(village || req.user?.village || '').trim(),
        mandal: cleanMandal,
        cropName: String(cropName).trim(),
        quantityQuintals: Math.min(capacity, Math.max(0.5, Number(quantityQuintals)))
      });
    }

    const initialStage = isDriver ? 'DRIVER_CLAIMED' : 'OPEN_POOLING';
    const initialMilestones = [
      {
        stage: initialStage,
        label: MILESTONE_LABELS[initialStage],
        note: isDriver
          ? `Shared ${vehicleType} route opened by Delivery Partner (${cleanMandal || cleanDistrict} → ${cleanYard}).`
          : `Shared trip requested by ${req.user.name || 'Farmer'} (${cleanMandal || cleanDistrict} → ${cleanYard}).`,
        updatedByRole: role,
        timestamp: new Date()
      }
    ];

    const poolCode = `POOL-${Math.floor(100000 + Math.random() * 900000)}`;
    const poolDoc = {
      poolCode,
      createdByUserId: String(req.user.id),
      createdByName: req.user.name || 'AgriSmart Member',
      createdByRole: role,
      state: cleanState,
      district: cleanDistrict,
      mandal: cleanMandal,
      destinationApmcYard: cleanYard,
      dispatchDate: cleanDate,
      vehicleType,
      vehicleNumber: isDriver ? String(vehicleNumber || req.user?.vehicleNumber || '').trim() : '',
      totalCapacityQuintals: capacity,
      usedQuintals: 0,
      baseTripFreight: freight,
      costPerQuintalShared: 0,
      assignedDeliveryPartnerId: isDriver ? String(req.user.id) : null,
      assignedDeliveryPartnerName: isDriver ? req.user.name || 'Delivery Partner' : '',
      status: initialStage,
      participants,
      milestones: initialMilestones
    };

    recalculatePoolShares(poolDoc);

    let savedPool = null;
    if (mongoose.connection.readyState === 1) {
      try {
        savedPool = await LogisticsPool.create(poolDoc);
      } catch (err) {
        console.warn('⚠️ LogisticsPool create fallback:', err.message);
        savedPool = null;
      }
    }

    if (!savedPool) {
      savedPool = {
        _id: `pool_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        ...poolDoc,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      getMemPools().unshift(savedPool);
    }

    return res.status(201).json({ success: true, pool: savedPool });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Farmer joins an open logistics pool to split freight costs
// @route   POST /api/logistics-pools/:id/join
// @access  Private
exports.joinLogisticsPool = async (req, res) => {
  try {
    const { id } = req.params;
    const { cropName, quantityQuintals, village, mandal } = req.body || {};
    const qty = Number(quantityQuintals);

    if (!cropName || !String(cropName).trim() || !Number.isFinite(qty) || qty <= 0) {
      return res.status(400).json({ success: false, message: 'Crop name and positive quantity (Quintals) are required.' });
    }

    let pool = null;
    if (mongoose.connection.readyState === 1) {
      try {
        pool = await LogisticsPool.findById(id);
      } catch {
        pool = null;
      }
    }
    if (!pool) {
      pool = getMemPools().find((p) => String(p._id) === String(id));
    }
    if (!pool) {
      return res.status(404).json({ success: false, message: 'Logistics pool not found.' });
    }

    if (['IN_TRANSIT', 'AT_APMC_YARD', 'DELIVERED'].includes(pool.status)) {
      return res.status(400).json({ success: false, message: 'This trip has already departed for the APMC yard.' });
    }

    const remaining = Math.max(0, Number(pool.totalCapacityQuintals) - Number(pool.usedQuintals || 0));
    if (qty > remaining) {
      return res.status(400).json({
        success: false,
        message: `Only ${remaining} Quintals of capacity remaining in this vehicle.`
      });
    }

    pool.participants.push({
      farmerId: String(req.user.id),
      farmerName: req.user.name || 'Farmer',
      village: String(village || req.user?.village || '').trim(),
      mandal: String(mandal || req.user?.mandal || pool.mandal || '').trim(),
      cropName: String(cropName).trim(),
      quantityQuintals: qty,
      joinedAt: new Date()
    });

    recalculatePoolShares(pool);
    pool.milestones.push({
      stage: pool.status,
      label: 'Farmer Joined Shared Pool',
      note: `${req.user.name || 'Farmer'} (${village || pool.mandal || pool.district}) added ${qty} Qtl ${cropName}. Shared rate lowered to ₹${pool.costPerQuintalShared}/Qtl.`,
      updatedByRole: req.user.role || 'FARMER',
      timestamp: new Date()
    });

    if (typeof pool.save === 'function') {
      await pool.save();
    } else {
      pool.updatedAt = new Date();
    }

    return res.json({ success: true, pool });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delivery Partner claims a pool or advances pickup-to-delivery milestone
// @route   PUT /api/logistics-pools/:id/milestone
// @access  Private (DELIVERY_PARTNER / ADMIN)
exports.updatePoolMilestone = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, note, vehicleNumber } = req.body || {};

    if (!POOL_STATUS_SEQUENCE.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid milestone stage.' });
    }

    let pool = null;
    if (mongoose.connection.readyState === 1) {
      try {
        pool = await LogisticsPool.findById(id);
      } catch {
        pool = null;
      }
    }
    if (!pool) {
      pool = getMemPools().find((p) => String(p._id) === String(id));
    }
    if (!pool) {
      return res.status(404).json({ success: false, message: 'Logistics pool not found.' });
    }

    if (req.user.role === 'DELIVERY_PARTNER' && !pool.assignedDeliveryPartnerId) {
      pool.assignedDeliveryPartnerId = String(req.user.id);
      pool.assignedDeliveryPartnerName = req.user.name || 'Delivery Partner';
      if (vehicleNumber || req.user.vehicleNumber) {
        pool.vehicleNumber = String(vehicleNumber || req.user.vehicleNumber).trim();
      }
    }

    pool.status = status;
    pool.milestones.push({
      stage: status,
      label: MILESTONE_LABELS[status] || status,
      note: String(note || `Stage updated to ${MILESTONE_LABELS[status] || status}`).trim(),
      updatedByRole: req.user.role || 'DELIVERY_PARTNER',
      timestamp: new Date()
    });

    recalculatePoolShares(pool);
    if (typeof pool.save === 'function') {
      await pool.save();
    } else {
      pool.updatedAt = new Date();
    }

    return res.json({ success: true, pool });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
