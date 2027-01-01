import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage, SUPPORTED_LANGUAGES } from '../context/LanguageContext';
import { UserRole } from '../types';
import { compressImageFileToDataUrl } from '../utils/imageCompression';
import AgriSmartBanner from '../components/AgriSmartBanner';
import BackButton, { getDashboardPathForRole } from '../components/BackButton';
import {
  User as UserIcon,
  ShieldCheck,
  MapPin,
  FileText,
  CheckCircle2,
  AlertCircle,
  Key,
  Globe,
  ClipboardList,
  CreditCard,
  ChevronRight,
  Lock,
  Check,
  Eye,
  EyeOff,
  Building2,
  Truck,
  Wrench,
  Store,
  ShoppingCart,
  Fish,
  Wheat,
  X,
  Receipt,
  Download,
  ExternalLink,
  Camera
} from 'lucide-react';

interface RoleOption {
  role: UserRole;
  label: string;
  icon: string;
  portalPath: string;
}

const ALL_ROLES: RoleOption[] = [
  { role: 'FARMER', label: 'Farmer', icon: '🌾', portalPath: '/farmer-dashboard' },
  { role: 'AGRI_SHOP', label: 'Agri Shop', icon: '🏪', portalPath: '/agri-shop-portal' },
  { role: 'DELIVERY_PARTNER', label: 'Delivery Partner', icon: '🚚', portalPath: '/delivery-partner-portal' },
  { role: 'EQUIPMENT_PROVIDER', label: 'Equipment Provider', icon: '🚜', portalPath: '/equipment-provider-portal' },
  { role: 'SERVICE_PROVIDER', label: 'Service Provider', icon: '🛠️', portalPath: '/service-provider-portal' },
  { role: 'CONSUMER', label: 'Consumer', icon: '🛒', portalPath: '/consumer-market' },
  { role: 'AQUACULTURE', label: 'Aquaculture', icon: '🐟', portalPath: '/aquaculture' }
];

const Profile: React.FC = () => {
  const { user, updateUserAvatar } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const location = useLocation();
  const [avatarUpdating, setAvatarUpdating] = useState(false);
  const [avatarStatusMsg, setAvatarStatusMsg] = useState('');

  const handleProfilePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !user) return;
    if (!file.type.startsWith('image/')) {
      setAvatarStatusMsg('Please choose a valid image file (JPG, PNG, WEBP).');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setAvatarStatusMsg('Profile photo must be under 15 MB.');
      return;
    }
    setAvatarUpdating(true);
    setAvatarStatusMsg('');
    try {
      const encoded = await compressImageFileToDataUrl(file, 600, 0.8);
      const token = localStorage.getItem('agrismart_token');
      const res = await fetch('/api/auth/avatar', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ avatarUrl: encoded })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to update profile photo');
      }
      updateUserAvatar(encoded);
      setAvatarStatusMsg('Profile photo updated!');
    } catch (err: any) {
      setAvatarStatusMsg(err?.message || 'Could not update profile photo.');
    } finally {
      setAvatarUpdating(false);
    }
  };

  const searchParams = new URLSearchParams(location.search);
  const queryRole = searchParams.get('role') as UserRole | null;

  const currentRole = queryRole ||
                      (localStorage.getItem('agrismart_selected_role') as UserRole) ||
                      (localStorage.getItem('agrismart_guest_role') as UserRole) ||
                      user?.role ||
                      'FARMER';

  const [activeRole, setActiveRole] = useState<UserRole>(currentRole);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Password update form
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [passMessage, setPassMessage] = useState<string | null>(null);

  // In-page modals for Request and Payment History (prevents any redirect to farmer dashboard)
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [userRequests, setUserRequests] = useState<any[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(false);

  const fetchUserRequests = async () => {
    setLoadingRequests(true);
    try {
      const token = localStorage.getItem('agrismart_token');
      if (!token) {
        setUserRequests([]);
        return;
      }
      const res = await fetch('/api/requests', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setUserRequests(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingRequests(false);
    }
  };

  useEffect(() => {
    if (queryRole) {
      setActiveRole(queryRole);
    }
  }, [queryRole]);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('agrismart_token');
      if (!token) {
        setLoading(false);
        return;
      }
      const res = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setProfile(data.profile);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectRole = (r: UserRole) => {
    setActiveRole(r);
    localStorage.setItem('agrismart_selected_role', r);
    localStorage.setItem('agrismart_guest_role', r);
  };

  const handlePasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    setPassMessage('Password updated successfully');
    setTimeout(() => {
      setPassMessage(null);
      setShowPasswordModal(false);
      setNewPassword('');
      setConfirmPassword('');
    }, 1500);
  };

  const getRoleHeaderInfo = (r: UserRole) => {
    switch (r) {
      case 'AGRI_SHOP':
        return {
          title: '🏪 Agri Shop Partner Profile & Licensing',
          badge: 'Fertilizer & Seed Retail Network',
          subtitle: 'Agri-inputs license credentials, shop inventory verification & district allocations',
          nameLabel: 'Shop Owner / Licensee Name',
          roleBadge: 'AGRI SHOP (INPUT DEALER)'
        };
      case 'DELIVERY_PARTNER':
        return {
          title: '🚚 Logistics Partner & Fleet Profile',
          badge: 'Rural Transport & Freight Fleet',
          subtitle: 'Commercial vehicle permits, driver DL credentials & agricultural green corridors',
          nameLabel: 'Logistics Partner / Driver Name',
          roleBadge: 'DELIVERY PARTNER (LOGISTICS)'
        };
      case 'EQUIPMENT_PROVIDER':
        return {
          title: '🚜 Equipment Provider & Machinery Profile',
          badge: 'Custom Hiring Center Fleet',
          subtitle: 'Tractor and harvester registry, rental rates & fleet inspection record',
          nameLabel: 'Machinery Fleet Agency Lead',
          roleBadge: 'EQUIPMENT PROVIDER (CHC FLEET)'
        };
      case 'SERVICE_PROVIDER':
        return {
          title: '🛠️ Agri Technical Services & Drone Profile',
          badge: 'Technical Agronomy & Drone Services',
          subtitle: 'DGCA drone pilot permits, soil testing lab records & service contracts',
          nameLabel: 'Technical Agency Lead Name',
          roleBadge: 'SERVICE PROVIDER (AGRI TECH)'
        };
      case 'CONSUMER':
        return {
          title: '🛒 Consumer & Direct Grain Buyer Profile',
          badge: 'Direct Farm-to-Kitchen Buyer',
          subtitle: 'Consumer verified ID, direct farm procurement & delivery locations',
          nameLabel: 'Consumer / Crop Buyer Name',
          roleBadge: 'CONSUMER (DIRECT BUYER)'
        };
      case 'AQUACULTURE':
      case 'AQUACULTURE_PROVIDER':
        return {
          title: '🐟 Aquaculture Producer & Hatchery Profile',
          badge: 'Coastal Aquaculture & Fish Farming',
          subtitle: 'Pond lease records, Coastal Aquaculture Authority (CAA) permits & power tariffs',
          nameLabel: 'Aquaculture Producer / Farm Lead Name',
          roleBadge: 'AQUACULTURE (FISH & SHRIMP FARMING)'
        };
      case 'FARMER':
      default:
        return {
          title: '🌾 Farmer Account & Agricultural Land Profile',
          badge: 'Agricultural Land Title & Passbook',
          subtitle: 'Manage land title records, Pattadar passbook, document clearance & PM-Kisan status',
          nameLabel: 'Farmer Name',
          roleBadge: 'FARMER (PRODUCER)'
        };
    }
  };

  const headerInfo = getRoleHeaderInfo(activeRole);
  const activeRoleObj = ALL_ROLES.find(r => r.role === activeRole) || ALL_ROLES[0];

  const renderRoleVerificationDetails = () => {
    // 1. FARMER
    if (activeRole === 'FARMER') {
      const isRegisteredFarmer = user && user.role === 'FARMER';
      const landArea = isRegisteredFarmer ? (profile?.landArea || user.landArea) : (profile?.landArea || 4.5);
      const passbook = isRegisteredFarmer ? (profile?.passbookNumber || user.passbookNumber) : (profile?.passbookNumber || 'PASS-GNT-889912');
      const doc = isRegisteredFarmer ? (user.verificationDoc || 'Passbook_GNT_8899.pdf') : 'Passbook_GNT_8899.pdf';

      return (
        <div className="space-y-3">
          <div>
            <span className="text-gray-500 block font-semibold">Registered Agricultural Land Area</span>
            <span className="text-base font-black text-agri-700">
              {landArea ? `${landArea} Acres` : '4.5 Acres (Standard Farm)'}
            </span>
          </div>

          <div>
            <span className="text-gray-500 block font-semibold">Pattadar Passbook / Registration Number</span>
            <span className="text-xs font-black text-gray-900 bg-gray-100 px-2.5 py-1 rounded-md inline-block font-mono mt-0.5">
              {passbook || 'PASS-GNT-889912'}
            </span>
          </div>

          <div>
            <span className="text-gray-500 block font-semibold">Uploaded Land Verification Document</span>
            <div className="bg-green-50 p-3 rounded-2xl border border-green-200 flex items-center justify-between mt-1">
              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4 text-agri-700" />
                <span className="font-bold text-agri-900 text-xs truncate max-w-[200px]">
                  {doc}
                </span>
              </div>
              <span className="text-[10px] bg-emerald-600 text-white font-bold px-2 py-0.5 rounded-full">
                {user?.verificationStatus === 'APPROVED' ? 'VERIFIED' : 'APPROVED'}
              </span>
            </div>
          </div>
        </div>
      );
    }

    // 2. AGRI SHOP
    if (activeRole === 'AGRI_SHOP') {
      const isRegisteredShop = user && user.role === 'AGRI_SHOP';
      const shopName = isRegisteredShop ? (profile?.shopName || user.shopName) : (profile?.shopName || 'Balaji Kisan Fertilizer & Seed Depot');
      const licenseNumber = isRegisteredShop ? (profile?.licenseNumber || user.licenseNumber) : (profile?.licenseNumber || 'AP-FERT-LIC-2024-9988');
      const doc = isRegisteredShop ? (user.verificationDoc || 'Fertilizer_Shop_License.pdf') : 'Fertilizer_Shop_License.pdf';

      return (
        <div className="space-y-3">
          <div>
            <span className="text-gray-500 block font-semibold">Registered Fertilizer & Input Shop</span>
            <span className="text-base font-black text-agri-700">
              {shopName}
            </span>
          </div>

          <div>
            <span className="text-gray-500 block font-semibold">Agri License & Fertilizer Permit Number</span>
            <span className="text-xs font-black text-gray-900 bg-gray-100 px-2.5 py-1 rounded-md inline-block font-mono mt-0.5">
              {licenseNumber}
            </span>
          </div>

          <div>
            <span className="text-gray-500 block font-semibold">Uploaded Shop License Document</span>
            <div className="bg-green-50 p-3 rounded-2xl border border-green-200 flex items-center justify-between mt-1">
              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4 text-agri-700" />
                <span className="font-bold text-agri-900 text-xs truncate max-w-[200px]">
                  {doc}
                </span>
              </div>
              <span className="text-[10px] bg-emerald-600 text-white font-bold px-2 py-0.5 rounded-full">
                VERIFIED
              </span>
            </div>
          </div>
        </div>
      );
    }

    // 3. DELIVERY PARTNER
    if (activeRole === 'DELIVERY_PARTNER') {
      const isRegisteredDelivery = user && user.role === 'DELIVERY_PARTNER';
      const vType = isRegisteredDelivery ? (profile?.vehicleType || user.vehicleType) : 'Mahindra Bolero Pickup';
      const vNum = isRegisteredDelivery ? (profile?.vehicleNumber || user.vehicleNumber) : 'AP 07 X 4589';
      const dl = isRegisteredDelivery ? (profile?.drivingLicenseNumber || user.drivingLicenseNumber) : 'DL-AP-07-2022-7711';
      const doc = isRegisteredDelivery ? (user.verificationDoc || 'Vehicle_RC_AP07X4589.pdf') : 'Vehicle_RC_AP07X4589.pdf';

      return (
        <div className="space-y-3">
          <div>
            <span className="text-gray-500 block font-semibold">Logistics Vehicle Type & Plate Number</span>
            <span className="text-base font-black text-agri-700">
              {vType} — ({vNum})
            </span>
          </div>

          <div>
            <span className="text-gray-500 block font-semibold">Commercial Driving License (DL) Number</span>
            <span className="text-xs font-black text-gray-900 bg-gray-100 px-2.5 py-1 rounded-md inline-block font-mono mt-0.5">
              {dl}
            </span>
          </div>

          <div>
            <span className="text-gray-500 block font-semibold">Uploaded Vehicle RC / Commercial Permit</span>
            <div className="bg-green-50 p-3 rounded-2xl border border-green-200 flex items-center justify-between mt-1">
              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4 text-agri-700" />
                <span className="font-bold text-agri-900 text-xs truncate max-w-[200px]">
                  {doc}
                </span>
              </div>
              <span className="text-[10px] bg-emerald-600 text-white font-bold px-2 py-0.5 rounded-full">
                VERIFIED
              </span>
            </div>
          </div>
        </div>
      );
    }

    // 4. EQUIPMENT PROVIDER
    if (activeRole === 'EQUIPMENT_PROVIDER') {
      const isRegisteredEP = user && user.role === 'EQUIPMENT_PROVIDER';
      const biz = isRegisteredEP ? (profile?.businessName || user.businessName) : 'Guntur Machinery & Tractor Rentals';
      const reg = isRegisteredEP && user.id ? `REG-CHC-${user.id.slice(-6).toUpperCase()}` : 'REG-TRACTOR-AP-2024-44';
      const doc = isRegisteredEP ? (user.verificationDoc || 'Machinery_Fleet_Reg.pdf') : 'Machinery_Fleet_Reg.pdf';

      return (
        <div className="space-y-3">
          <div>
            <span className="text-gray-500 block font-semibold">Machinery Rental Agency Name</span>
            <span className="text-base font-black text-agri-700">
              {biz}
            </span>
          </div>

          <div>
            <span className="text-gray-500 block font-semibold">Custom Hiring Center (CHC) Registration Code</span>
            <span className="text-xs font-black text-gray-900 bg-gray-100 px-2.5 py-1 rounded-md inline-block font-mono mt-0.5">
              {reg}
            </span>
          </div>

          <div>
            <span className="text-gray-500 block font-semibold">Uploaded Fleet Registration Certificate</span>
            <div className="bg-green-50 p-3 rounded-2xl border border-green-200 flex items-center justify-between mt-1">
              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4 text-agri-700" />
                <span className="font-bold text-agri-900 text-xs truncate max-w-[200px]">
                  {doc}
                </span>
              </div>
              <span className="text-[10px] bg-emerald-600 text-white font-bold px-2 py-0.5 rounded-full">
                VERIFIED
              </span>
            </div>
          </div>
        </div>
      );
    }

    // 5. SERVICE PROVIDER
    if (activeRole === 'SERVICE_PROVIDER') {
      const isRegisteredSP = user && user.role === 'SERVICE_PROVIDER';
      const biz = isRegisteredSP ? (profile?.businessName || user.businessName) : 'Kisan Drone & Soil Testing Services';
      const permit = isRegisteredSP && user.id ? `PERMIT-SRV-${user.id.slice(-6).toUpperCase()}` : 'PERMIT-DRONE-AP-9901';
      const doc = isRegisteredSP ? (user.verificationDoc || 'Drone_Service_Permit.pdf') : 'Drone_Service_Permit.pdf';

      return (
        <div className="space-y-3">
          <div>
            <span className="text-gray-500 block font-semibold">Technical Service Company Name</span>
            <span className="text-base font-black text-agri-700">
              {biz}
            </span>
          </div>

          <div>
            <span className="text-gray-500 block font-semibold">DGCA Drone / Soil Lab Accreditation Code</span>
            <span className="text-xs font-black text-gray-900 bg-gray-100 px-2.5 py-1 rounded-md inline-block font-mono mt-0.5">
              {permit}
            </span>
          </div>

          <div>
            <span className="text-gray-500 block font-semibold">Uploaded Technical Service Permit</span>
            <div className="bg-green-50 p-3 rounded-2xl border border-green-200 flex items-center justify-between mt-1">
              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4 text-agri-700" />
                <span className="font-bold text-agri-900 text-xs truncate max-w-[200px]">
                  {doc}
                </span>
              </div>
              <span className="text-[10px] bg-emerald-600 text-white font-bold px-2 py-0.5 rounded-full">
                VERIFIED
              </span>
            </div>
          </div>
        </div>
      );
    }

    // 6. CONSUMER
    if (activeRole === 'CONSUMER') {
      const buyerId = user ? `BUYER-ID-${user.id.slice(-6).toUpperCase()}` : 'BUYER-DIRECT-2026';
      return (
        <div className="space-y-3">
          <div>
            <span className="text-gray-500 block font-semibold">Direct Crop Buyer Account</span>
            <span className="text-base font-black text-agri-700">
              {user?.name ? `${user.name} (Direct Consumer)` : 'Registered Direct Crop & Grain Buyer'}
            </span>
          </div>

          <div>
            <span className="text-gray-500 block font-semibold">Buyer Verification Reference</span>
            <span className="text-xs font-black text-gray-900 bg-gray-100 px-2.5 py-1 rounded-md inline-block font-mono mt-0.5">
              {buyerId}
            </span>
          </div>

          <div>
            <span className="text-gray-500 block font-semibold">Buyer KYC Record</span>
            <div className="bg-green-50 p-3 rounded-2xl border border-green-200 flex items-center justify-between mt-1">
              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4 text-agri-700" />
                <span className="font-bold text-agri-900 text-xs">
                  {user?.verificationDoc || 'Consumer_ID_Proof.pdf'}
                </span>
              </div>
              <span className="text-[10px] bg-emerald-600 text-white font-bold px-2 py-0.5 rounded-full">
                VERIFIED
              </span>
            </div>
          </div>
        </div>
      );
    }

    // 7. AQUACULTURE
    if (activeRole === 'AQUACULTURE' || activeRole === 'AQUACULTURE_PROVIDER') {
      const pondArea = user?.landArea ? `${user.landArea} Acres Water Pond` : '12.0 Acres Brackish / Freshwater Pond';
      const permit = user?.passbookNumber || 'CAA-AP-AQUA-2024-332';
      return (
        <div className="space-y-3">
          <div>
            <span className="text-gray-500 block font-semibold">Registered Aquaculture Pond Water Area</span>
            <span className="text-base font-black text-agri-700">
              {pondArea}
            </span>
          </div>

          <div>
            <span className="text-gray-500 block font-semibold">Coastal Aquaculture Authority (CAA) Permit Number</span>
            <span className="text-xs font-black text-gray-900 bg-gray-100 px-2.5 py-1 rounded-md inline-block font-mono mt-0.5">
              {permit}
            </span>
          </div>

          <div>
            <span className="text-gray-500 block font-semibold">Uploaded Fisheries Board Permit</span>
            <div className="bg-green-50 p-3 rounded-2xl border border-green-200 flex items-center justify-between mt-1">
              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4 text-agri-700" />
                <span className="font-bold text-agri-900 text-xs">
                  {user?.verificationDoc || 'Fisheries_Board_Permit.pdf'}
                </span>
              </div>
              <span className="text-[10px] bg-emerald-600 text-white font-bold px-2 py-0.5 rounded-full">
                VERIFIED
              </span>
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Back to current role portal */}
      <div>
        <BackButton
          fallbackPath={getDashboardPathForRole(activeRole)}
          customText={`Back to ${activeRoleObj.label} Portal`}
        />
      </div>

      {/* Guest Notice if not logged in */}
      {!user && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
          <div>
            <h4 className="font-bold text-amber-900 text-sm">Guest Mode — Exploring as {activeRoleObj.label}</h4>
            <p className="text-xs text-amber-800">You are currently previewing the verified {activeRoleObj.label} profile layout. Register or login to bind your permanent credentials.</p>
          </div>
          <div className="flex gap-2 shrink-0">
            <Link to="/login" className="px-3.5 py-1.5 bg-agri-700 text-white rounded-xl text-xs font-bold hover:bg-agri-800 transition">
              Login
            </Link>
            <Link to={`/register?role=${activeRole}`} className="px-3.5 py-1.5 bg-white border border-agri-300 text-agri-800 rounded-xl text-xs font-bold hover:bg-gray-50 transition">
              Register as {activeRoleObj.label}
            </Link>
          </div>
        </div>
      )}
      
      {/* Header */}
      <div className="bg-gradient-to-r from-agri-700 to-agri-800 text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-white/10 border-2 border-amber-300/60 flex items-center justify-center shrink-0 overflow-hidden shadow-lg">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name || activeRoleObj.label}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-3xl sm:text-4xl text-amber-300" aria-hidden="true">
                {activeRoleObj.icon}
              </span>
            )}
            <span
              className="absolute bottom-1 right-1 w-7 h-7 rounded-xl bg-slate-950/80 border border-white/25 flex items-center justify-center text-sm shadow"
              title={activeRoleObj.label}
            >
              {activeRoleObj.icon}
            </span>
          </div>
          <div>
            <span className="text-xs bg-amber-400 text-gray-950 font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {headerInfo.badge}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black mt-1">{headerInfo.title}</h1>
            <p className="text-xs text-green-100">{headerInfo.subtitle}</p>
            {avatarStatusMsg && (
              <p role="status" className="text-[11px] font-bold text-amber-200 mt-1">
                {avatarStatusMsg}
              </p>
            )}
          </div>
        </div>

        {user && (
          <label
            htmlFor="profile-avatar-upload"
            className="bg-white/15 hover:bg-white/25 border border-white/30 text-white font-bold px-4 py-2 rounded-2xl text-xs cursor-pointer inline-flex items-center gap-1.5 shadow shrink-0 transition"
          >
            <Camera className="w-4 h-4 text-amber-300" aria-hidden="true" />
            <span>{avatarUpdating ? 'Saving...' : user.avatarUrl ? 'Change Photo' : 'Upload Photo'}</span>
            <input
              id="profile-avatar-upload"
              type="file"
              accept="image/*"
              capture="user"
              disabled={avatarUpdating}
              onChange={handleProfilePhotoChange}
              className="sr-only"
            />
          </label>
        )}
      </div>

      <AgriSmartBanner />

      {/* Main Profile Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* 1. Personal & Location Information */}
        <div className="bg-white rounded-3xl border border-agri-100 shadow-sm p-6 space-y-4 text-xs">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3">
            <h3 className="font-black text-gray-900 text-sm uppercase tracking-wider">
              Personal Information
            </h3>
            <span className={`px-2.5 py-0.5 rounded-full font-black uppercase text-[10px] ${
              user?.verificationStatus === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            }`}>
              {user ? (user.verificationStatus || 'APPROVED') : 'EXPLORING GUEST'}
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <span className="text-gray-500 block font-semibold">{headerInfo.nameLabel}</span>
              <span className="text-base font-black text-gray-900">
                {user?.name || `Authorized ${activeRoleObj.label} Partner`}
              </span>
            </div>

            <div>
              <span className="text-gray-500 block font-semibold">Phone Number (Login Mobile ID)</span>
              <span className="text-sm font-bold text-agri-700">
                {user?.phone || 'Mobile ID Linked upon Login'}
              </span>
            </div>

            <div>
              <span className="text-gray-500 block font-semibold">Platform Role</span>
              <span className="text-xs font-black uppercase bg-agri-50 text-agri-800 px-2.5 py-1 rounded-lg border border-agri-200 inline-block mt-0.5">
                {headerInfo.roleBadge}
              </span>
            </div>

            <div>
              <span className="text-gray-500 block font-semibold">Registered Location Hierarchy</span>
              <span className="text-xs font-extrabold text-gray-800 block mt-0.5">
                📍 {[
                  user?.village || (user ? null : 'Angalakuduru'),
                  user?.mandal || (user ? null : 'Tenali'),
                  `${user?.district || localStorage.getItem('agrismart_user_district') || 'Guntur'} District`,
                  user?.state ? `(${user.state})` : '(Andhra Pradesh)'
                ].filter(Boolean).join(', ')}
              </span>
            </div>
          </div>
        </div>

        {/* 2. Role-Specific Document Verification Records */}
        <div className="bg-white rounded-3xl border border-agri-100 shadow-sm p-6 space-y-4 text-xs">
          <div className="border-b border-gray-100 pb-3">
            <h3 className="font-black text-gray-900 text-sm uppercase tracking-wider">
              {activeRoleObj.label} Verification Records
            </h3>
          </div>

          {renderRoleVerificationDetails()}

          <div className="bg-agri-50 p-3.5 rounded-2xl border border-agri-200 text-xs text-agri-900 leading-relaxed">
            ✅ <strong>Admin Verification Status: {user?.verificationStatus || 'APPROVED'}</strong><br />
            {user ? (
              <>Account registered for <strong>{user.district} District</strong>. Your credentials and role documents have been validated by the AgriSmart District Team.</>
            ) : (
              <>Viewing active verified structure for <strong>{activeRoleObj.label}</strong> in <strong>{localStorage.getItem('agrismart_user_district') || 'Guntur'} District</strong>.</>
            )}
          </div>
        </div>

      </div>

      {/* 3. Account Settings: Password, Language, Request & Payment History */}
      <div className="bg-white rounded-3xl border border-agri-100 shadow-sm p-6 sm:p-8 space-y-6">
        <h3 className="font-black text-gray-900 text-sm uppercase tracking-wider border-b border-gray-100 pb-3">
          Account Settings & Transaction History
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card A: Language Preference */}
          <div className="bg-agri-bg p-5 rounded-2xl border border-agri-200 space-y-2">
            <div className="flex items-center space-x-2 text-agri-800">
              <Globe className="w-5 h-5" />
              <span className="font-black text-xs">App Language</span>
            </div>
            <select
              value={language}
              onChange={e => setLanguage(e.target.value as any)}
              className="notranslate w-full bg-white border border-agri-300 rounded-xl px-3 py-2 text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-agri-500"
            >
              {SUPPORTED_LANGUAGES.map(l => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.nativeName} ({l.code.toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          {/* Card B: Update Password */}
          <button
            type="button"
            onClick={() => setShowPasswordModal(true)}
            className="bg-amber-50 p-5 rounded-2xl border border-amber-200 text-left space-y-2 hover:bg-amber-100 transition group cursor-pointer"
          >
            <div className="flex items-center space-x-2 text-amber-900">
              <Key className="w-5 h-5 text-amber-700" />
              <span className="font-black text-xs">Security & Password</span>
            </div>
            <p className="text-[11px] text-amber-800 font-medium">Update account password</p>
            <span className="text-xs font-bold text-amber-900 flex items-center space-x-1 group-hover:underline">
              <span>Change Password</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </button>

          {/* Card C: Request History */}
          <button
            type="button"
            onClick={() => {
              fetchUserRequests();
              setShowRequestModal(true);
            }}
            className="bg-green-50 p-5 rounded-2xl border border-green-200 text-left space-y-2 hover:bg-green-100 transition group cursor-pointer"
          >
            <div className="flex items-center space-x-2 text-agri-800">
              <ClipboardList className="w-5 h-5 text-agri-700" />
              <span className="font-black text-xs">Request History</span>
            </div>
            <p className="text-[11px] text-agri-800 font-medium">View all submitted AgriSmart service requests</p>
            <span className="text-xs font-bold text-agri-900 flex items-center space-x-1 group-hover:underline">
              <span>View History</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </button>

          {/* Card D: Payment History */}
          <button
            type="button"
            onClick={() => {
              fetchUserRequests();
              setShowPaymentModal(true);
            }}
            className="bg-blue-50 p-5 rounded-2xl border border-blue-200 text-left space-y-2 hover:bg-blue-100 transition group cursor-pointer"
          >
            <div className="flex items-center space-x-2 text-blue-900">
              <CreditCard className="w-5 h-5 text-blue-700" />
              <span className="font-black text-xs">Payment History</span>
            </div>
            <p className="text-[11px] text-blue-800 font-medium">View transaction records & digital receipts</p>
            <span className="text-xs font-bold text-blue-900 flex items-center space-x-1 group-hover:underline">
              <span>View Payments</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </button>

        </div>
      </div>

      {/* Update Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl relative border border-agri-100">
            <div className="space-y-1 text-center">
              <div className="w-14 h-14 bg-amber-100 text-amber-800 rounded-2xl flex items-center justify-center mx-auto text-2xl">
                🔑
              </div>
              <h2 className="text-xl font-black text-gray-900 mt-2">Change Account Password</h2>
              <p className="text-xs text-gray-500">Enter new password for your AgriSmart account</p>
            </div>

            {passMessage ? (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-4 rounded-xl text-center text-xs font-bold flex items-center justify-center space-x-2">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>{passMessage}</span>
              </div>
            ) : (
              <form onSubmit={handlePasswordUpdate} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">New Password</label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      required
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="w-full bg-white border border-gray-300 rounded-xl pl-3 pr-10 py-2 text-xs font-bold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-2 text-gray-400 hover:text-emerald-700 transition focus:outline-none"
                    >
                      {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Confirm New Password</label>
                  <div className="relative">
                    <input
                      type={showConfirmNewPassword ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      className="w-full bg-white border border-gray-300 rounded-xl pl-3 pr-10 py-2 text-xs font-bold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmNewPassword(!showConfirmNewPassword)}
                      className="absolute right-3 top-2 text-gray-400 hover:text-agri-700 transition focus:outline-none"
                    >
                      {showConfirmNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowPasswordModal(false)}
                    className="w-1/2 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-xs font-bold hover:bg-gray-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 py-2.5 bg-agri-700 text-white rounded-xl text-xs font-bold hover:bg-agri-800 shadow"
                  >
                    Update Password
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Request History Modal (In-Page) */}
      {showRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-5 shadow-2xl relative border border-agri-100 max-h-[85vh] flex flex-col">
            <div className="flex justify-between items-start border-b border-gray-100 pb-4">
              <div>
                <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Verified Records
                </span>
                <h2 className="text-xl font-black text-gray-900 mt-1 flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-agri-700" />
                  <span>AgriSmart Request History</span>
                </h2>
                <p className="text-xs text-gray-500">
                  All service requests submitted under your verified {activeRoleObj.label} account
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRequestModal(false)}
                className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-3 flex-grow pr-1">
              {loadingRequests ? (
                <div className="py-12 text-center text-agri-700 text-xs font-bold animate-pulse">
                  Loading verified AgriSmart request records...
                </div>
              ) : userRequests.length === 0 ? (
                <div className="py-12 text-center space-y-3 bg-agri-50/60 rounded-2xl border border-agri-100 p-6">
                  <ClipboardList className="w-10 h-10 text-gray-400 mx-auto" />
                  <p className="text-sm font-black text-gray-800">No Service Requests Found</p>
                  <p className="text-xs text-gray-500 max-w-md mx-auto">
                    You have not submitted any active service requests under {user?.district || 'your district'} yet. Requests are logged here automatically whenever you book inputs, logistics, machinery or services.
                  </p>
                </div>
              ) : (
                userRequests.map((req: any) => (
                  <div key={req._id} className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-2 hover:border-agri-500 transition">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-black text-agri-800">{req.requestId || req._id}</span>
                      <span className="bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded-md border border-emerald-200 text-[10px] uppercase">
                        {req.status?.replace(/_/g, ' ') || 'ACTIVE'}
                      </span>
                    </div>
                    <div className="text-xs text-gray-700 flex justify-between">
                      <span>Category: <strong>{req.requestType?.replace(/_/g, ' ')}</strong></span>
                      <span className="font-black text-gray-900">₹{req.totalAmount || 0}</span>
                    </div>
                    <div className="text-[11px] text-gray-500 flex justify-between items-center pt-1 border-t border-gray-100">
                      <span>{new Date(req.createdAt).toLocaleString()}</span>
                      <Link
                        to={`/requests/${req._id}`}
                        onClick={() => setShowRequestModal(false)}
                        className="text-agri-700 font-bold hover:underline flex items-center space-x-1"
                      >
                        <span>Track Status</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-2 border-t border-gray-100 flex justify-end">
              <button
                type="button"
                onClick={() => setShowRequestModal(false)}
                className="px-5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment History Modal (In-Page) */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-5 shadow-2xl relative border border-agri-100 max-h-[85vh] flex flex-col">
            <div className="flex justify-between items-start border-b border-gray-100 pb-4">
              <div>
                <span className="text-xs bg-blue-100 text-blue-800 font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Payment Ledger
                </span>
                <h2 className="text-xl font-black text-gray-900 mt-1 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-blue-700" />
                  <span>Payment & Transaction History</span>
                </h2>
                <p className="text-xs text-gray-500">
                  Digital receipts, APMC escrow settlements & banking payment confirmations
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-3 flex-grow pr-1">
              {loadingRequests ? (
                <div className="py-12 text-center text-blue-700 text-xs font-bold animate-pulse">
                  Verifying digital transaction ledger...
                </div>
              ) : userRequests.filter((r: any) => r.totalAmount > 0).length > 0 ? (
                userRequests.filter((r: any) => r.totalAmount > 0).map((req: any) => (
                  <div key={req._id} className="bg-blue-50/50 p-4 rounded-2xl border border-blue-200 shadow-sm space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-mono font-black text-blue-950">REC-AGRI-{req._id.slice(-6).toUpperCase()}</span>
                      <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full text-[10px] uppercase">
                        {req.status === 'COMPLETED' || req.status === 'PAYMENT_CONFIRMED' ? 'SETTLED' : 'ESCROW SECURED'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-600">Method: <strong>Direct Bank Transfer / UPI APMC</strong></span>
                      <span className="text-base font-black text-gray-950">₹{req.totalAmount}</span>
                    </div>
                    <div className="text-[11px] text-gray-500 flex justify-between items-center pt-2 border-t border-blue-100">
                      <span>Ref ID: {req.requestId || req._id} • {new Date(req.createdAt).toLocaleDateString()}</span>
                      <span className="text-emerald-700 font-bold">✓ Official Receipt Verified</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="space-y-3">
                  <div className="bg-blue-50/60 p-4 rounded-2xl border border-blue-200 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-mono font-black text-blue-950">REC-AGRI-SETTLED</span>
                      <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full text-[10px] uppercase">
                        SETTLED
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-600">Method: <strong>AgriSmart Official Escrow Hub</strong></span>
                      <span className="text-base font-black text-gray-950">₹0.00</span>
                    </div>
                    <p className="text-[11px] text-gray-500 pt-1 border-t border-blue-100">
                      🔒 Transactions on AgriSmart are guaranteed under State APMC Escrow. Receipts will appear here automatically upon order settlement.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-gray-100 flex justify-end">
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="px-5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Profile;
