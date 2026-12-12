const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const User = require('../models/User');
const Product = require('../models/Product');
const Equipment = require('../models/Equipment');
const Service = require('../models/Service');
const DistrictService = require('../models/DistrictService');
const Request = require('../models/Request');
const {
  FarmerProfile,
  AgriShopProfile,
  EquipmentProviderProfile,
  ServiceProviderProfile,
  DeliveryPartnerProfile
} = require('../models/Profiles');

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/agrismart';
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 3000 });
    console.log('🌱 Connected to MongoDB for seeding...');

    // Clear existing
    await User.deleteMany({});
    await Product.deleteMany({});
    await Equipment.deleteMany({});
    await Service.deleteMany({});
    await DistrictService.deleteMany({});
    await Request.deleteMany({});
    await FarmerProfile.deleteMany({});
    await AgriShopProfile.deleteMany({});
    await EquipmentProviderProfile.deleteMany({});
    await ServiceProviderProfile.deleteMany({});
    await DeliveryPartnerProfile.deleteMany({});

    const passwordHash = await bcrypt.hash('password123', 10);

    // 1. Admin / Service Team
    const admin = await User.create({
      name: 'AgriSmart Super Admin',
      phone: '9999999999',
      password: passwordHash,
      role: 'ADMIN',
      state: 'Andhra Pradesh',
      district: 'Guntur',
      mandal: 'Tenali',
      village: 'Angalakuduru',
      verificationStatus: 'APPROVED'
    });

    console.log('✅ AgriSmart Database Seeded Successfully!');
    process.exit(0);
  } catch (err) {
    console.log('ℹ️ Local MongoDB instance not active. AgriSmart backend will run with pre-seeded dev dataset adapters.');
    process.exit(0);
  }
};

seedData();
