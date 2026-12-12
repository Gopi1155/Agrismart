const mongoose = require('mongoose');

// Farmer Profile
const farmerProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  landArea: { type: Number, required: true }, // in acres
  landUnit: { type: String, default: 'Acres' },
  landDetails: { type: String, default: '' },
  passbookNumber: { type: String, required: true },
  documents: [{
    title: String,
    fileUrl: String,
    uploadedAt: { type: Date, default: Date.now }
  }],
  primaryCrops: [String]
}, { timestamps: true });

// Agri Shop Profile
const agriShopProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  shopName: { type: String, required: true },
  ownerName: { type: String, required: true },
  licenseNumber: { type: String, required: true },
  gstNumber: { type: String, default: '' },
  businessAddress: { type: String, required: true },
  categoriesHandled: [String],
  documents: [{
    title: String,
    fileUrl: String,
    uploadedAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

// Equipment Provider Profile
const equipmentProviderProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  businessName: { type: String, default: '' },
  operatorProvided: { type: Boolean, default: true },
  operatingDistricts: [String],
  documents: [{
    title: String,
    fileUrl: String,
    uploadedAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

// Service Provider Profile
const serviceProviderProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  businessName: { type: String, default: '' },
  serviceCategories: [String], // Soil testing, Drone spraying, Pest control, etc.
  operatingDistricts: [String],
  documents: [{
    title: String,
    fileUrl: String,
    uploadedAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

// Delivery Partner Profile
const deliveryPartnerProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  vehicleType: { type: String, required: true }, // Tractor-trailer, Mini truck, Pickup, Bike
  vehicleNumber: { type: String, required: true },
  drivingLicenseNumber: { type: String, required: true },
  operatingDistricts: [String],
  isAvailable: { type: Boolean, default: true },
  documents: [{
    title: String,
    fileUrl: String,
    uploadedAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = {
  FarmerProfile: mongoose.model('FarmerProfile', farmerProfileSchema),
  AgriShopProfile: mongoose.model('AgriShopProfile', agriShopProfileSchema),
  EquipmentProviderProfile: mongoose.model('EquipmentProviderProfile', equipmentProviderProfileSchema),
  ServiceProviderProfile: mongoose.model('ServiceProviderProfile', serviceProviderProfileSchema),
  DeliveryPartnerProfile: mongoose.model('DeliveryPartnerProfile', deliveryPartnerProfileSchema)
};
