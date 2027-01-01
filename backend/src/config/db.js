const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

let isMemoryDb = false;

// Disable Mongoose query buffering globally BEFORE any models or queries load
mongoose.set('bufferCommands', false);
mongoose.set('bufferTimeoutMS', 2000);

let reconnectTimer = null;


// Pre-seeded default dev accounts for offline / memory fallback mode
const defaultPasswordHash = bcrypt.hashSync('password123', 10);
const superAdminPhone = process.env.SUPER_ADMIN_PHONE || '9999999999';
const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD || 'password123';
const superAdminName = process.env.SUPER_ADMIN_NAME || 'AgriSmart Master Super Admin';
const superAdminPasswordHash = bcrypt.hashSync(superAdminPassword, 10);

let memoryStore = {
  users: [
    {
      _id: 'mem_super_admin_9999',
      name: superAdminName,
      phone: superAdminPhone,
      password: superAdminPasswordHash,
      role: 'SUPER_ADMIN',
      state: process.env.SUPER_ADMIN_STATE || 'Andhra Pradesh',
      district: process.env.SUPER_ADMIN_DISTRICT || 'Guntur (Global)',
      mandal: 'Tenali',
      village: 'Angalakuduru',
      verificationStatus: 'APPROVED',
      rejectionReason: '',
      verificationDoc: ''
    }
  ],
  farmerProfiles: [],
  agriShopProfiles: [],
  equipmentProviderProfiles: [],
  serviceProviderProfiles: [],
  deliveryPartnerProfiles: [],
  products: [],
  equipment: [],
  services: [],
  requests: [],
  payments: [],
  notifications: [],
  districtServices: [],
  locations: [],
  cropListings: [],
  auditLogs: [],
  whatsappLogs: [],
  cropHealthMonitors: [],
  logisticsPools: []
};

let currentConnectedUri = null;

const connectDB = async (overrideUri = null) => {
  let targetUri = overrideUri || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/agrismart';
  // Strip accidental angle brackets around password if present
  targetUri = targetUri.replace(/<([^>]+)>/g, '$1');
  
  if (mongoose.connection.readyState === 1 && currentConnectedUri === targetUri) {
    return mongoose.connection;
  }

  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    const conn = await mongoose.connect(targetUri, {
      serverSelectionTimeoutMS: 10000
    });
    currentConnectedUri = targetUri;
    isMemoryDb = false;
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    console.log(`✅ Realtime MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.warn(`⚠️ MongoDB Connection Warning (${targetUri}): ${error.message}`);
    console.warn('ℹ️ Disabling Mongoose query buffering to prevent timeouts. Active memory store fallback enabled.');
    mongoose.set('bufferCommands', false);
    isMemoryDb = true;
    if (!reconnectTimer) {
      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        if (mongoose.connection.readyState !== 1) {
          connectDB(overrideUri);
        }
      }, 15000);
    }
  }
};

module.exports = { connectDB, isMemoryDb, memoryStore };
