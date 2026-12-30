export type UserRole = 
  | 'FARMER'
  | 'CONSUMER'
  | 'AGRI_SHOP'
  | 'EQUIPMENT_PROVIDER'
  | 'SERVICE_PROVIDER'
  | 'DELIVERY_PARTNER'
  | 'AQUACULTURE_PROVIDER'
  | 'AQUACULTURE'
  | 'ADMIN'
  | 'SUPER_ADMIN';

export type VerificationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';

export interface User {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
  state: string;
  district: string;
  mandal?: string;
  village?: string;
  address?: string;
  landArea?: number;
  passbookNumber?: string;
  shopName?: string;
  licenseNumber?: string;
  businessName?: string;
  vehicleType?: string;
  vehicleNumber?: string;
  drivingLicenseNumber?: string;
  verificationStatus: VerificationStatus;
  verificationDoc?: string;
  rejectionReason?: string;
  whatsappNumber?: string;
  whatsappOptIn?: boolean;
  whatsappServices?: string[];
  dailyMandiSubscribed?: boolean;
  preferredLanguage?: string;
  avatarUrl?: string;
}

export interface Product {
  _id: string;
  name: string;
  category: 'FERTILIZER' | 'SEED' | 'PESTICIDE' | 'CROP_PROTECTION' | 'FARMING_TOOL' | 'IRRIGATION' | 'OTHER';
  brand: string;
  description: string;
  suitableCrops: string[];
  packSize: string;
  price: number;
  isAvailable: boolean;
  imageUrl: string;
  shopId?: string;
  stockCount?: number;
}

export interface Equipment {
  _id: string;
  name: string;
  equipmentType: 'TRACTOR' | 'HARVESTER' | 'ROTAVATOR' | 'CULTIVATOR' | 'SEEDER' | 'SPRAYER' | 'DRONE' | 'OTHER';
  modelNumber?: string;
  specifications: string;
  ratePerHpOrHour: string;
  isAvailable: boolean;
  imageUrl: string;
  operatingDistrict: string;
}

export interface Service {
  _id: string;
  title: string;
  category: string;
  serviceTarget?: 'FARMER_SERVICES' | 'PROVIDER_MAINTENANCE';
  targetAudience?: string;
  description: string;
  estimatedPrice: string;
  operatingDistrict: string;
  isAvailable: boolean;
  imageUrl: string;
}

export interface StatusHistoryItem {
  status: string;
  updatedByName?: string;
  note?: string;
  timestamp: string;
}

export interface RequestItem {
  productId?: string;
  title: string;
  category?: string;
  brand?: string;
  quantity: number;
  packSize?: string;
  unitPrice: number;
}

export interface RequestData {
  _id: string;
  requestId: string;
  requesterId: string;
  requesterName: string;
  requesterPhone: string;
  requesterRole: UserRole;
  farmerName?: string;
  farmerPhone?: string;
  equipmentName?: string;
  serviceCategory?: string;
  requestType: 'FERTILIZER' | 'EQUIPMENT_RENTAL' | 'SERVICE_BOOKING' | 'CROP_SELLING' | 'CONSUMER_PURCHASE';
  items?: RequestItem[];
  equipmentDetails?: {
    name?: string;
    equipmentType?: string;
    startDate?: string;
    durationHours?: number;
    landAreaAcres?: number;
    requirementNotes?: string;
  };
  serviceDetails?: {
    title?: string;
    category?: string;
    preferredDate?: string;
    landAreaAcres?: number;
    notes?: string;
  };
  cropDetails?: {
    cropName?: string;
    quantity?: number;
    unit?: string;
    grade?: string;
    expectedPrice?: number;
    harvestDate?: string;
    photos?: string[];
    notes?: string;
  };
  location: {
    village?: string;
    mandal?: string;
    district: string;
    state?: string;
    address?: string;
  };
  assignedTeamMemberName?: string;
  assignedProviderName?: string;
  assignedDeliveryPartnerName?: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  totalAmount: number;
  userNotes?: string;
  adminNotes?: string;
  statusHistory: StatusHistoryItem[];
  createdAt: string;
}

export interface MandiItem {
  state: string;
  district: string;
  market: string;
  commodity: string;
  variety: string;
  grade?: string;
  category?: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  minPricePerKg?: number;
  maxPricePerKg?: number;
  modalPricePerKg?: number;
  isPerKgApplicable?: boolean;
  arrivalDate: string;
  unit: string;
  trend?: string;
}

export interface DistrictSupportData {
  district: string;
  state: string;
  serviceNumber: string;
  operatingHours: string;
  serviceTeamLead: string;
  email: string;
  officeAddress: string;
}
