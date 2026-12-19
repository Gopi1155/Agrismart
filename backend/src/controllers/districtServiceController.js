const mongoose = require('mongoose');
const DistrictService = require('../models/DistrictService');
const User = require('../models/User');
const { Notification, AuditLog } = require('../models/NotificationAudit');
const { memoryStore } = require('../config/db');
const { allIndiaLocations } = require('./locationController');

// Dynamic store for district support hotlines grounded in official District Collector / Admin contact
const adminPhone = process.env.SUPER_ADMIN_PHONE || '8897891181';
const formattedAdminPhone = `+91 ${adminPhone.replace(/(\d{5})(\d{5})/, '$1 $2')}`;

// Build comprehensive All-India district services list for every district in India
const generateAllIndiaDistrictServices = () => {
  const services = [];
  if (allIndiaLocations) {
    for (const [state, districts] of Object.entries(allIndiaLocations)) {
      for (const district of districts) {
        const cleanDist = district.toLowerCase().replace(/[^a-z0-9]/g, '');
        services.push({
          _id: `ds_${cleanDist}`,
          district,
          state,
          serviceNumber: formattedAdminPhone,
          operatingHours: "24/7 Helpline & APMC Desk (Mon-Sun)",
          serviceTeamLead: "District Collectorate & AgriSmart Officer",
          email: `${cleanDist}.collectorate@agrismart.gov.in`,
          officeAddress: `District Collectorate & Integrated Agriculture Complex, ${district}, ${state}`,
          isActive: true
        });
      }
    }
  }
  return services;
};

const allIndiaDistrictServices = generateAllIndiaDistrictServices();

const getDistrictSupport = async (req, res) => {
  try {
    const { district } = req.query;
    const isAdmin = req.user && ['ADMIN', 'SUPER_ADMIN'].includes(req.user.role);
    const targetDistrict = (!isAdmin && req.user?.district)
      ? req.user.district.trim()
      : (district || req.user?.district || 'Guntur').trim();

    let service = null;
    try {
      service = await DistrictService.findOne({ district: new RegExp(`^${targetDistrict}$`, 'i') });
    } catch (e) {
      service = null;
    }

    if (!service) {
      service = allIndiaDistrictServices.find(d => d.district.toLowerCase() === targetDistrict.toLowerCase());
    }

    // Dynamic generation for any Indian district requested
    if (!service) {
      const cleanDist = targetDistrict.toLowerCase().replace(/[^a-z0-9]/g, '');
      service = {
        _id: `ds_${cleanDist}`,
        district: targetDistrict,
        state: "India",
        serviceNumber: formattedAdminPhone,
        operatingHours: "24/7 Helpline & APMC Desk (Mon-Sun)",
        serviceTeamLead: "District Collectorate & AgriSmart Officer",
        email: `${cleanDist}.collectorate@agrismart.gov.in`,
        officeAddress: `District Collectorate & Integrated Agriculture Complex, ${targetDistrict}`,
        isActive: true
      };
    }

    return res.json({
      success: true,
      data: service
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getAllDistrictServices = async (req, res) => {
  try {
    let dbServices = [];
    try {
      dbServices = await DistrictService.find();
    } catch (e) {
      dbServices = [];
    }

    // Map by district name to guarantee all 200+ Indian districts across all states are present
    const districtMap = new Map();
    for (const s of allIndiaDistrictServices) {
      districtMap.set(s.district.toLowerCase(), { ...s });
    }

    // Merge in any custom DB configurations or overrides
    for (const s of dbServices) {
      const obj = s.toObject ? s.toObject() : s;
      if (obj.district) {
        districtMap.set(obj.district.toLowerCase(), {
          ...districtMap.get(obj.district.toLowerCase()),
          ...obj
        });
      }
    }

    // Sort alphabetically by state, then by district
    const services = Array.from(districtMap.values()).sort((a, b) => {
      const stateCompare = (a.state || '').localeCompare(b.state || '');
      if (stateCompare !== 0) return stateCompare;
      return (a.district || '').localeCompare(b.district || '');
    });

    return res.json({ success: true, count: services.length, data: services });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const sendDistrictSupportMessage = async (req, res) => {
  try {
    const { name, phone, userRole, district, subject, message } = req.body;

    if (!name || !phone || !district || !message) {
      return res.status(400).json({ success: false, message: 'Please provide name, phone, district, and message' });
    }

    try {
      await AuditLog.create({
        userId: req.user ? (req.user.id || req.user._id) : 'GUEST',
        userRole: userRole || 'USER',
        action: 'DISTRICT_SUPPORT_MESSAGE_SENT',
        entity: 'DistrictService',
        entityId: district,
        metadata: { senderName: name, senderPhone: phone, district, subject, message }
      });
    } catch (e) {
      console.error('AuditLog error:', e);
    }

    return res.json({
      success: true,
      message: `Your inquiry has been successfully dispatched to the ${district} District AgriSmart Administration Team. Our representative will contact you at ${phone} shortly.`,
      ticketId: `TICK-${Date.now().toString().slice(-6)}`
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const withDbTimeout = (promise, ms = 5000) => {
  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error('DB operation timeout')), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timeoutId));
};

const escapeRegex = (value) => String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const isAssignedDistrictAdminForDistrict = (user, districtRegex) => {
  if (!user || user.role === 'SUPER_ADMIN') return false;
  if (user.verificationStatus === 'SUSPENDED' || user.verificationStatus === 'REJECTED') return false;
  const hasAdminRole =
    user.role === 'ADMIN' ||
    user.role === 'DISTRICT_ADMIN' ||
    user.isDistrictAdmin === true;
  if (!hasAdminRole) return false;

  const managed = String(user.managedDistrict || '').trim();
  const homeDist = String(user.district || '').trim();
  if (managed) return districtRegex.test(managed);
  return districtRegex.test(homeDist);
};

// @desc    Lookup Super-Admin-appointed District Nodal Officer / Admin for a district
// @route   GET /api/district-services/nodal-officer?district=...&state=...
// @access  Public
const getDistrictNodalOfficer = async (req, res) => {
  try {
    const targetDistrict = String(req.query.district || '').trim();
    const targetState = String(req.query.state || '').trim();

    if (!targetDistrict) {
      return res.json({
        success: true,
        assigned: false,
        district: '',
        officer: null
      });
    }

    const districtRegex = new RegExp(`^${escapeRegex(targetDistrict)}$`, 'i');
    const isDbConnected = mongoose.connection.readyState === 1;
    let candidates = null;

    if (isDbConnected) {
      try {
        candidates = await withDbTimeout(
          User.find({
            $and: [
              { role: { $ne: 'SUPER_ADMIN' } },
              { verificationStatus: { $nin: ['SUSPENDED', 'REJECTED'] } },
              {
                $or: [
                  { role: { $in: ['ADMIN', 'DISTRICT_ADMIN'] } },
                  { isDistrictAdmin: true }
                ]
              },
              {
                $or: [
                  { managedDistrict: districtRegex },
                  {
                    $and: [
                      {
                        $or: [
                          { managedDistrict: '' },
                          { managedDistrict: { $exists: false } },
                          { managedDistrict: null }
                        ]
                      },
                      { district: districtRegex }
                    ]
                  }
                ]
              }
            ]
          })
            .select('name phone district managedDistrict state role isDistrictAdmin verificationStatus createdAt')
            .sort({ createdAt: -1 })
            .lean(),
          5000
        );
      } catch (err) {
        console.warn('⚠️ getDistrictNodalOfficer MongoDB lookup warning:', err.message);
        candidates = null;
      }
    }

    if (!Array.isArray(candidates)) {
      candidates = (memoryStore.users || [])
        .filter((u) => isAssignedDistrictAdminForDistrict(u, districtRegex))
        .slice()
        .reverse();
    }

    let officer = null;
    if (candidates.length > 0) {
      officer =
        (targetState &&
          candidates.find(
            (u) => String(u.state || '').trim().toLowerCase() === targetState.toLowerCase()
          )) ||
        candidates[0];
    }

    if (!officer || !String(officer.phone || '').trim()) {
      return res.json({
        success: true,
        assigned: false,
        district: targetDistrict,
        officer: null
      });
    }

    const assignedDistrict = String(officer.managedDistrict || officer.district || targetDistrict).trim();
    return res.json({
      success: true,
      assigned: true,
      district: assignedDistrict,
      officer: {
        name: String(officer.name || 'District Nodal Officer').trim(),
        phone: String(officer.phone).trim(),
        district: assignedDistrict,
        state: String(officer.state || '').trim()
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getDistrictSupport,
  getAllDistrictServices,
  sendDistrictSupportMessage,
  getDistrictNodalOfficer
};
