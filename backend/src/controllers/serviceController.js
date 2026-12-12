const mongoose = require('mongoose');
const Service = require('../models/Service');
const { memoryStore } = require('../config/db');

// Default services array (Empty by default for real-time user entries)
const defaultServices = [];

exports.getServices = async (req, res) => {
  try {
    const { category, serviceTarget, district, search } = req.query;

    let items = [];
    if (mongoose.connection.readyState === 1) {
      try {
        let query = { approvedByAdmin: true };
        if (category) query.category = category;
        if (serviceTarget) query.serviceTarget = serviceTarget;
        if (district) query.operatingDistrict = new RegExp(district, 'i');
        if (search) query.title = new RegExp(search, 'i');
        items = await Service.find(query);
      } catch (e) {
        items = [];
      }
    }

    if (!items || items.length === 0) {
      const memList = memoryStore.services && memoryStore.services.length > 0
        ? [...memoryStore.services, ...defaultServices]
        : [...defaultServices];
      items = [...memList];

      if (category) items = items.filter(s => s.category === category);
      if (serviceTarget) items = items.filter(s => s.serviceTarget === serviceTarget);
      if (district) items = items.filter(s => s.operatingDistrict && s.operatingDistrict.toLowerCase().includes(district.toLowerCase()));
      if (search) items = items.filter(s => s.title && s.title.toLowerCase().includes(search.toLowerCase()));
    }

    return res.json({ success: true, count: items.length, data: items });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.getServiceById = async (req, res) => {
  try {
    const { id } = req.params;
    let item = null;
    if (mongoose.connection.readyState === 1) {
      try {
        item = await Service.findById(id);
      } catch (e) {
        item = null;
      }
    }

    if (!item) {
      const memList = memoryStore.services && memoryStore.services.length > 0
        ? [...memoryStore.services, ...defaultServices]
        : defaultServices;
      item = memList.find(s => String(s._id) === String(id));
    }

    if (!item) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }
    return res.json({ success: true, data: item });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.createService = async (req, res) => {
  try {
    const { title, category, serviceTarget, description, estimatedPrice, imageUrl, operatingDistrict, providerPhone, providerName } = req.body;

    const srvData = {
      _id: `srv_${Date.now()}`,
      title,
      category: category || 'AGRI_SERVICE',
      serviceTarget: serviceTarget || 'FARMER_SERVICES',
      targetAudience: serviceTarget === 'PROVIDER_MAINTENANCE' ? 'Equipment Providers & Fleets' : 'Farmers (Field Operations)',
      description: description || '',
      estimatedPrice: estimatedPrice || '₹500 / Service',
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1581093588401-fbb62a02f223?w=600&auto=format&fit=crop',
      operatingDistrict: operatingDistrict || req.user.district || 'Guntur',
      providerId: req.user.id || 'mem_srv_9876',
      providerName: providerName || req.user.name || 'Registered Service Provider',
      providerPhone: providerPhone || req.user.phone || '9876543213',
      approvedByAdmin: true,
      isAvailable: true,
      createdAt: new Date().toISOString()
    };

    let newSrv = null;
    if (mongoose.connection.readyState === 1) {
      try {
        newSrv = await Service.create(srvData);
      } catch (e) {
        newSrv = null;
      }
    }

    if (!newSrv) {
      newSrv = srvData;
      if (!memoryStore.services) memoryStore.services = [];
      memoryStore.services.unshift(newSrv);
    }

    return res.status(201).json({ success: true, data: newSrv });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
