const mongoose = require('mongoose');
const Equipment = require('../models/Equipment');
const { memoryStore } = require('../config/db');

// Default equipment array (Empty by default for real-time user entries)
const defaultEquipment = [];

exports.getEquipment = async (req, res) => {
  try {
    const { equipmentType, district, search } = req.query;

    let items = [];
    if (mongoose.connection.readyState === 1) {
      try {
        let query = { approvedByAdmin: true };
        if (equipmentType) query.equipmentType = equipmentType;
        if (district) query.operatingDistrict = new RegExp(district, 'i');
        if (search) query.name = new RegExp(search, 'i');
        items = await Equipment.find(query);
      } catch (e) {
        items = [];
      }
    }

    if (!items || items.length === 0) {
      const memList = memoryStore.equipment && memoryStore.equipment.length > 0
        ? [...memoryStore.equipment, ...defaultEquipment]
        : [...defaultEquipment];
      items = [...memList];

      if (equipmentType) items = items.filter(e => e.equipmentType === equipmentType);
      if (district) items = items.filter(e => e.operatingDistrict && e.operatingDistrict.toLowerCase().includes(district.toLowerCase()));
      if (search) items = items.filter(e => e.name && e.name.toLowerCase().includes(search.toLowerCase()));
    }

    return res.json({ success: true, count: items.length, data: items });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.getEquipmentById = async (req, res) => {
  try {
    const { id } = req.params;
    let item = null;
    if (mongoose.connection.readyState === 1) {
      try {
        item = await Equipment.findById(id);
      } catch (e) {
        item = null;
      }
    }

    if (!item) {
      const memList = memoryStore.equipment && memoryStore.equipment.length > 0
        ? [...memoryStore.equipment, ...defaultEquipment]
        : defaultEquipment;
      item = memList.find(e => String(e._id) === String(id));
    }

    if (!item) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }
    return res.json({ success: true, data: item });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.createEquipment = async (req, res) => {
  try {
    const { name, equipmentType, modelNumber, specifications, ratePerHpOrHour, imageUrl, operatingDistrict, providerPhone, providerName } = req.body;

    const eqData = {
      _id: `eq_${Date.now()}`,
      name,
      equipmentType: equipmentType || 'TRACTOR',
      modelNumber: modelNumber || '',
      specifications: specifications || '',
      ratePerHpOrHour: ratePerHpOrHour || '₹850 / Hour',
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=600&auto=format&fit=crop',
      operatingDistrict: operatingDistrict || req.user.district || 'Guntur',
      providerId: req.user.id || 'mem_eq_9876',
      providerName: providerName || req.user.name || 'Registered Equipment Provider',
      providerPhone: providerPhone || req.user.phone || '9876543212',
      approvedByAdmin: true,
      isAvailable: true,
      createdAt: new Date().toISOString()
    };

    let newEq = null;
    if (mongoose.connection.readyState === 1) {
      try {
        newEq = await Equipment.create(eqData);
      } catch (e) {
        newEq = null;
      }
    }

    if (!newEq) {
      newEq = eqData;
      if (!memoryStore.equipment) memoryStore.equipment = [];
      memoryStore.equipment.unshift(newEq);
    }

    return res.status(201).json({ success: true, data: newEq });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
