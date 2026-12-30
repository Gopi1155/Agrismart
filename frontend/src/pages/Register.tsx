import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { UserRole } from '../types';
import { getRoleBgImage } from '../utils/roleMedia';
import { fetchAuthWithRetry, safeReadJson } from '../utils/authFetch';
import { ALL_INDIA_STATES } from '../utils/indiaTerritories';
import { compressImageFileToDataUrl } from '../utils/imageCompression';
import { ShieldCheck, MapPin, AlertCircle, CheckCircle2, UserCheck, Upload, FileCheck, Eye, EyeOff, Camera, X, MessageCircle } from 'lucide-react';

const ROLE_DAILY_WA_TOPICS: Record<string, Array<{ key: string; label: string }>> = {
  FARMER: [
    { key: 'mandi', label: 'Daily Mandi Prices' },
    { key: 'weather', label: 'Daily Weather & Spray Alert' },
    { key: 'requests', label: 'Order & Service Updates' }
  ],
  CONSUMER: [
    { key: 'fresh_crops', label: 'Daily Fresh Farm Crops' },
    { key: 'mandi', label: 'Daily Produce & Mandi Rates' },
    { key: 'requests', label: 'Order & Delivery Tracking' }
  ],
  AGRI_SHOP: [
    { key: 'requests', label: 'Daily Fertilizer & Seed Orders' },
    { key: 'mandi', label: 'District Crop & Input Trends' },
    { key: 'weather', label: 'Local Farming Weather' }
  ],
  EQUIPMENT_PROVIDER: [
    { key: 'requests', label: 'Daily Tractor & Drone Requests' },
    { key: 'weather', label: 'Field Weather & Rain Alert' }
  ],
  AQUACULTURE_PROVIDER: [
    { key: 'mandi', label: 'Daily Fish & Shrimp Rates' },
    { key: 'weather', label: 'Coastal Weather & Pond Alert' },
    { key: 'requests', label: 'Aqua Feed & Service Bookings' }
  ],
  AQUACULTURE: [
    { key: 'mandi', label: 'Daily Fish & Shrimp Rates' },
    { key: 'weather', label: 'Coastal Weather & Pond Alert' },
    { key: 'requests', label: 'Aqua Feed & Service Bookings' }
  ],
  SERVICE_PROVIDER: [
    { key: 'requests', label: 'Daily Soil, Drone & Repair Jobs' },
    { key: 'weather', label: 'Spraying Wind & Weather Check' }
  ],
  DELIVERY_PARTNER: [
    { key: 'requests', label: 'Daily Pickup & Delivery Queue' },
    { key: 'weather', label: 'Route Weather & Rain Alert' }
  ]
};

const Register: React.FC = () => {
  const { login } = useAuth();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Read role from query param or saved active role, fallback to FARMER
  const paramRole = searchParams.get('role') as UserRole;
  const [role, setRole] = useState<UserRole>(
    paramRole || (localStorage.getItem('agrismart_selected_role') as UserRole) || 'FARMER'
  );

  useEffect(() => {
    const queryRole = searchParams.get('role') as UserRole;
    if (queryRole) {
      setRole(queryRole);
    } else {
      const savedRole = localStorage.getItem('agrismart_selected_role') as UserRole;
      if (savedRole) setRole(savedRole);
    }
  }, [searchParams]);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Location Hierarchy State
  const [states, setStates] = useState<string[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  const [mandals, setMandals] = useState<string[]>([]);
  const [villages, setVillages] = useState<string[]>([]);

  const [selectedState, setSelectedState] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedMandal, setSelectedMandal] = useState('');
  const [selectedVillage, setSelectedVillage] = useState('');

  // Role specific fields
  const [landArea, setLandArea] = useState('');
  const [passbookNumber, setPassbookNumber] = useState('');
  const [shopName, setShopName] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [vehicleType, setVehicleType] = useState('Pickup Truck');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [drivingLicenseNumber, setDrivingLicenseNumber] = useState('');

  // Document Upload State
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docFileName, setDocFileName] = useState<string>('');

  // WhatsApp Opt-In & Selectable Daily Role Updates
  const [whatsappOptIn, setWhatsappOptIn] = useState(true);
  const [selectedWaServices, setSelectedWaServices] = useState<string[]>(['mandi', 'weather']);

  useEffect(() => {
    const topics = ROLE_DAILY_WA_TOPICS[role] || ROLE_DAILY_WA_TOPICS.FARMER;
    setSelectedWaServices(topics.slice(0, 2).map((item) => item.key));
  }, [role]);

  const toggleWaService = (key: string) => {
    setSelectedWaServices((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  // Profile Photo Upload State (Available for every role)
  const [avatarUrl, setAvatarUrl] = useState<string>('');
  const [avatarProcessing, setAvatarProcessing] = useState<boolean>(false);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, WEBP) for your profile photo.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError('Profile photo must be smaller than 15 MB.');
      return;
    }
    setError('');
    setAvatarProcessing(true);
    try {
      const encoded = await compressImageFileToDataUrl(file, 600, 0.8);
      setAvatarUrl(encoded);
    } catch (err: any) {
      setError(err?.message || 'Could not process the profile photo.');
    } finally {
      setAvatarProcessing(false);
    }
  };

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStates();
  }, []);

  useEffect(() => {
    if (selectedState) fetchDistricts(selectedState);
  }, [selectedState]);

  useEffect(() => {
    if (selectedState && selectedDistrict) fetchMandals(selectedState, selectedDistrict);
  }, [selectedState, selectedDistrict]);

  useEffect(() => {
    if (selectedState && selectedDistrict && selectedMandal) fetchVillages(selectedState, selectedDistrict, selectedMandal);
  }, [selectedState, selectedDistrict, selectedMandal]);

  const fetchStates = async () => {
    try {
      const res = await fetch('/api/locations/states');
      const data = await res.json();
      if (data.success) setStates(data.states);
    } catch (e) {
      setStates(['Andhra Pradesh', 'Telangana', 'Punjab', 'Karnataka']);
    }
  };

  const fetchDistricts = async (st: string) => {
    try {
      const res = await fetch(`/api/locations/districts?state=${encodeURIComponent(st)}`);
      const data = await res.json();
      if (data.success) {
        setDistricts(data.districts);
      }
    } catch (e) {
      setDistricts(['Guntur', 'Krishna', 'West Godavari']);
    }
  };

  const fetchMandals = async (st: string, dist: string) => {
    try {
      const res = await fetch(`/api/locations/mandals?state=${encodeURIComponent(st)}&district=${encodeURIComponent(dist)}`);
      const data = await res.json();
      if (data.success) {
        setMandals(data.mandals);
      }
    } catch (e) {
      setMandals(['Tenali', 'Mangalagiri', 'Amaravati']);
    }
  };

  const fetchVillages = async (st: string, dist: string, mnd: string) => {
    try {
      const res = await fetch(`/api/locations/villages?state=${encodeURIComponent(st)}&district=${encodeURIComponent(dist)}&mandal=${encodeURIComponent(mnd)}`);
      const data = await res.json();
      if (data.success) {
        setVillages(data.villages);
      }
    } catch (e) {
      setVillages(['Burripalem', 'Angalakuduru', 'Nandivelugu']);
    }
  };

  const getRoleHeader = (r: UserRole): { title: string; desc: string } => {
    switch (r) {
      case 'FARMER': return { title: `👨🌾 ${t('farmer')}`, desc: t('farmer_desc') };
      case 'CONSUMER': return { title: `🛒 ${t('consumer')}`, desc: t('consumer_desc') };
      case 'AGRI_SHOP': return { title: `🏪 ${t('agri_shop')}`, desc: t('agri_shop_desc') };
      case 'EQUIPMENT_PROVIDER': return { title: `🚜 ${t('equipment_provider')}`, desc: t('equipment_desc') };
      case 'SERVICE_PROVIDER': return { title: `🛠️ ${t('service_provider')}`, desc: t('service_desc') };
      case 'DELIVERY_PARTNER': return { title: `🚚 ${t('delivery_partner')}`, desc: t('delivery_desc') };
      case 'AQUACULTURE_PROVIDER':
      case 'AQUACULTURE': return { title: `🐟 ${t('aquaculture')}`, desc: t('aquaculture_desc') };
      default: return { title: t('choose_your_role'), desc: t('select_role_desc') };
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !phone.trim() || !selectedState.trim() || !selectedDistrict.trim()) {
      setError('Please enter Full Name, Mobile Number, and select your State and District before registering.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (role === 'FARMER' && (!landArea || Number(landArea) <= 0)) {
      setError('Please enter a valid Land Area in Acres (greater than 0).');
      return;
    }

    if (role === 'DELIVERY_PARTNER' && (!vehicleNumber.trim() || !drivingLicenseNumber.trim())) {
      setError('Please enter both your Vehicle Registration Number and Driving License Number.');
      return;
    }

    if (role !== 'CONSUMER' && !docFileName) {
      setError('Please upload your verification document / license to complete registration.');
      return;
    }

    setLoading(true);

    try {
      let uploadedDocName = docFileName || (role !== 'CONSUMER' ? `${role}_Doc_${Date.now()}.pdf` : '');

      // Upload actual physical document file to server (stored persistently in MongoDB + disk)
      if (docFile) {
        const formData = new FormData();
        formData.append('document', docFile);
        let uploadRes: Response | null = null;
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            uploadRes = await fetch('/api/auth/upload-doc', {
              method: 'POST',
              body: formData
            });
            if (uploadRes.ok) break;
          } catch (netErr) {
            if (attempt === 1) throw netErr;
          }
        }
        const uploadData = uploadRes ? await safeReadJson(uploadRes) : null;
        if (!uploadRes || !uploadRes.ok || !uploadData?.success || !uploadData?.filename) {
          throw new Error(
            uploadData?.message ||
              'Could not upload verification document. Please use JPG, PNG, WEBP, or PDF (max 15MB) and try again.'
          );
        }
        uploadedDocName = uploadData.filename;
      }

      const payload = {
        name,
        phone,
        whatsappNumber: phone.trim(),
        whatsappOptIn,
        whatsappServices: whatsappOptIn ? selectedWaServices : [],
        dailyMandiSubscribed: whatsappOptIn && selectedWaServices.includes('mandi'),
        preferredLanguage: language,
        password,
        role,
        state: selectedState,
        district: selectedDistrict,
        mandal: selectedMandal,
        village: selectedVillage,
        landArea,
        passbookNumber,
        shopName,
        licenseNumber,
        businessName,
        vehicleType,
        vehicleNumber,
        drivingLicenseNumber,
        verificationDoc: uploadedDocName,
        avatarUrl
      };

      const { res, data } = await fetchAuthWithRetry('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!data) {
        if (res.status >= 400 && res.status < 500) {
          throw new Error('Please verify all registration details and try again.');
        }
        throw new Error('Server is starting up or temporarily busy. Please try registering again in a few seconds.');
      }

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Registration failed');
      }

      // Mandatory Admin Approval Gate: Never log in directly when PENDING or missing token
      const status = data.verificationStatus || data.user?.verificationStatus || 'PENDING';
      if (!data.token || status !== 'APPROVED') {
        const waQuery = data.whatsappConnectLink ? `&wa=${encodeURIComponent(data.whatsappConnectLink)}` : '';
        navigate(`/login?role=${encodeURIComponent(role)}&pending=true&phone=${encodeURIComponent(phone)}${waQuery}`, {
          state: { whatsappDelivery: data.whatsappDelivery || null }
        });
        return;
      }

      login(data.token, data.user);

      const userRole = data.user?.role || role;
      if (userRole === 'FARMER') {
        navigate('/farmer-dashboard');
      } else if (userRole === 'CONSUMER') {
        navigate('/consumer-market');
      } else if (userRole === 'AGRI_SHOP') {
        navigate('/agri-shop-portal');
      } else if (userRole === 'EQUIPMENT_PROVIDER') {
        navigate('/equipment-provider-portal');
      } else if (userRole === 'SERVICE_PROVIDER') {
        navigate('/service-provider-portal');
      } else if (userRole === 'DELIVERY_PARTNER') {
        navigate('/delivery-partner-portal');
      } else if (userRole === 'AQUACULTURE_PROVIDER' || userRole === 'AQUACULTURE') {
        navigate('/aquaculture');
      } else {
        navigate('/');
      }
    } catch (err: any) {
      const rawMsg = String(err?.message || '');
      const isJsonOrNet = /json|unexpected end|failed to fetch|network/i.test(rawMsg);
      setError(
        isJsonOrNet
          ? 'Unable to connect to server right now. Please try again in a few seconds.'
          : rawMsg || 'Failed to connect to backend server'
      );
    } finally {
      setLoading(false);
    }
  };

  const roleMeta = getRoleHeader(role);
  const roleBgImage = getRoleBgImage(role);
  const stateOptions = Array.from(new Set([...ALL_INDIA_STATES.map(s => s.state), ...states]));
  const matchedStateObj = ALL_INDIA_STATES.find(
    s => s.state.toLowerCase() === selectedState.trim().toLowerCase()
  );
  const districtOptions = Array.from(
    new Set([...(matchedStateObj?.districts || []), ...districts])
  );
  const glassInputCls =
    'glass-field w-full bg-white/15 border border-white/30 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-200/75 focus:bg-white/20 focus:outline-none focus:ring-2 focus:ring-[#22C55E] focus:border-[#22C55E] backdrop-blur-sm transition';
  const glassCompactInputCls =
    'glass-field w-full bg-white/15 border border-white/30 rounded-xl px-3 py-2 text-xs font-medium text-white placeholder-slate-200/75 focus:bg-white/20 focus:outline-none focus:ring-2 focus:ring-[#22C55E] focus:border-[#22C55E] backdrop-blur-sm transition';

  return (
    <div className="relative min-h-[calc(100vh-4rem)] w-full py-8 pb-14 -mb-6 px-4 bg-slate-900 overflow-hidden">
      {/* Role-Specific Background Image + Soft Light-Dark Overlay */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <img
          src={roleBgImage}
          alt={roleMeta.title}
          className="w-full h-full object-cover object-[center_25%] opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/30 via-slate-950/15 to-slate-950/40"></div>
      </div>

      <div className="relative z-10 max-w-2xl mx-auto">
      <div className="bg-slate-950/35 backdrop-blur-md rounded-3xl shadow-2xl border border-white/25 overflow-hidden p-6 sm:p-8 text-white">
        
        {/* Header with Back Arrow and Stepper - Transparent Glass Theme */}
        <div className="space-y-4 pb-4 border-b border-white/20">
          <div className="flex items-center space-x-3">
            <Link
              to={`/login?role=${role}`}
              className="w-9 h-9 rounded-full bg-white/15 border border-white/25 flex items-center justify-center text-white hover:bg-white/25 transition backdrop-blur-sm"
              title={t('back')}
            >
              <span className="font-semibold">&larr;</span>
            </Link>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-white drop-shadow-sm">
                {roleMeta.title} {t('register')}
              </h1>
              <p className="text-xs text-slate-200">
                {roleMeta.desc}
              </p>
            </div>
          </div>

          {/* Stepper Indicator (1 - 2 - 3 - 4) */}
          <div className="flex items-center justify-center space-x-3 pt-2">
            <div className="w-7 h-7 rounded-full bg-[#16A34A] text-white font-bold text-xs flex items-center justify-center shadow-sm">
              1
            </div>
            <div className="w-8 h-0.5 bg-[#22C55E]"></div>
            <div className="w-7 h-7 rounded-full bg-white/15 text-slate-200 font-semibold text-xs flex items-center justify-center border border-white/25">
              2
            </div>
            <div className="w-8 h-0.5 bg-white/20"></div>
            <div className="w-7 h-7 rounded-full bg-white/15 text-slate-200 font-semibold text-xs flex items-center justify-center border border-white/25">
              3
            </div>
            <div className="w-8 h-0.5 bg-white/20"></div>
            <div className="w-7 h-7 rounded-full bg-white/15 text-slate-200 font-semibold text-xs flex items-center justify-center border border-white/25">
              4
            </div>
          </div>
        </div>

        <form noValidate onSubmit={handleSubmit} className="pt-6 space-y-5">
          
          {error && (
            <div className="bg-red-950/60 border border-red-400/40 text-red-100 px-4 py-3 rounded-xl text-xs flex items-center space-x-2 backdrop-blur-sm">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-300" />
              <span>{error}</span>
            </div>
          )}

          {/* Personal Information */}
          <div className="space-y-4 pt-1">
            <h3 className="text-xs font-bold text-slate-100 uppercase tracking-wider">
              {t('basic_account_info')}
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-full-name" className="block text-xs font-medium text-slate-100 mb-1">{t('full_name')} *</label>
                <input
                  id="reg-full-name"
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder={t('full_name_placeholder')}
                  className={glassInputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-100 mb-1">{t('phone_number')} ({t('login')} ID) *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder={t('phone_placeholder')}
                  className={glassInputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-100 mb-1">{t('password')} *</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder={t('password_placeholder')}
                    className={`${glassInputCls} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-200 hover:text-emerald-300 transition focus:outline-none cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-100 mb-1">{t('confirm_password')} *</label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder={t('reenter_password')}
                    className={`${glassInputCls} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-2.5 text-slate-200 hover:text-emerald-300 transition focus:outline-none cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Profile Photo Upload (Shown for Every Role) */}
          <div className="bg-slate-950/25 backdrop-blur-sm p-4 rounded-2xl border border-white/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-white/10 border border-white/25 flex items-center justify-center shrink-0">
                {avatarUrl ? (
                  <>
                    <img src={avatarUrl} alt="Profile preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setAvatarUrl('')}
                      aria-label="Remove profile photo"
                      className="absolute top-1 right-1 bg-rose-600 hover:bg-rose-700 text-white rounded-full p-0.5 shadow cursor-pointer"
                    >
                      <X className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </>
                ) : (
                  <Camera className="w-6 h-6 text-emerald-300" aria-hidden="true" />
                )}
              </div>
              <div className="space-y-0.5">
                <span className="block text-xs font-bold text-slate-100">
                  Profile Photo (Shown on your Profile)
                </span>
                <p className="text-[11px] text-slate-300">
                  Upload your photo or selfie for your {getRoleHeader(role).title.replace(/^[^\w]+/, '') || role.replace('_', ' ')} profile.
                </p>
              </div>
            </div>
            <label
              htmlFor="reg-avatar-input"
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-xl text-xs cursor-pointer inline-flex items-center justify-center gap-1.5 shadow shrink-0 transition"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{avatarProcessing ? 'Processing...' : avatarUrl ? 'Change Photo' : 'Upload Photo'}</span>
              <input
                id="reg-avatar-input"
                type="file"
                accept="image/*"
                capture="user"
                disabled={avatarProcessing}
                onChange={handleAvatarChange}
                className="sr-only"
              />
            </label>
          </div>

          {/* Location Hierarchy Manual Input Fields */}
          <div className="space-y-3 pt-2">
            <label className="block text-xs font-bold text-slate-100 uppercase tracking-wider flex items-center space-x-1">
              <MapPin className="w-4 h-4 text-emerald-300" />
              <span>{t('location_details')} ({t('state')} → {t('district')} → {t('mandal')} → {t('village')})</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-950/25 backdrop-blur-sm p-4 rounded-2xl border border-white/20">
              
              <div>
                <label className="block text-[11px] font-semibold text-slate-200 mb-1">{t('state')} *</label>
                <select
                  required
                  value={selectedState}
                  onChange={e => {
                    setSelectedState(e.target.value);
                    setSelectedDistrict('');
                  }}
                  className={`${glassCompactInputCls} cursor-pointer`}
                >
                  <option value="" className="bg-slate-900 text-slate-300">-- Select State --</option>
                  {stateOptions.map(st => (
                    <option key={st} value={st} className="bg-slate-900 text-white">{st}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-200 mb-1">{t('district')} *</label>
                <select
                  required
                  disabled={!selectedState}
                  value={selectedDistrict}
                  onChange={e => setSelectedDistrict(e.target.value)}
                  className={`${glassCompactInputCls} cursor-pointer disabled:opacity-60`}
                >
                  <option value="" className="bg-slate-900 text-slate-300">
                    {selectedState ? '-- Select District --' : 'Select State first'}
                  </option>
                  {districtOptions.map(dist => (
                    <option key={dist} value={dist} className="bg-slate-900 text-white">{dist}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="reg-mandal" className="block text-[11px] font-semibold text-slate-200 mb-1">{t('mandal')} *</label>
                <input
                  id="reg-mandal"
                  type="text"
                  required
                  value={selectedMandal}
                  onChange={e => setSelectedMandal(e.target.value)}
                  placeholder="e.g. Tenali"
                  className={glassCompactInputCls}
                />
              </div>

              <div>
                <label htmlFor="reg-village" className="block text-[11px] font-semibold text-slate-200 mb-1">{t('village')} *</label>
                <input
                  id="reg-village"
                  type="text"
                  required
                  value={selectedVillage}
                  onChange={e => setSelectedVillage(e.target.value)}
                  placeholder="e.g. Angalakuduru"
                  className={glassCompactInputCls}
                />
              </div>

            </div>
          </div>

          {/* Role Specific Verification Details */}
          {role === 'FARMER' && (
            <div className="bg-slate-950/25 backdrop-blur-sm p-4 rounded-2xl border border-amber-300/35 space-y-3">
              <h4 className="text-xs font-bold text-amber-200 uppercase">👨‍🌾 Farmer Land Verification Details</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-100 mb-1">Land Area (Acres) *</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    required
                    value={landArea}
                    onChange={e => setLandArea(e.target.value)}
                    placeholder="e.g. 2.5"
                    className={glassInputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-100 mb-1">Pattadar Passbook / Land Reg No *</label>
                  <input
                    type="text"
                    required
                    value={passbookNumber}
                    onChange={e => setPassbookNumber(e.target.value)}
                    placeholder="e.g. PASS-GNT-8899"
                    className={glassInputCls}
                  />
                </div>
              </div>
            </div>
          )}

          {role === 'AGRI_SHOP' && (
            <div className="bg-slate-950/25 backdrop-blur-sm p-4 rounded-2xl border border-amber-300/35 space-y-3">
              <h4 className="text-xs font-bold text-amber-200 uppercase">🏪 Agri Shop Business Details</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-100 mb-1">Agri Shop Name *</label>
                  <input
                    type="text"
                    required
                    value={shopName}
                    onChange={e => setShopName(e.target.value)}
                    placeholder="e.g. Sri Lakshmi Fertilizer Store"
                    className={glassInputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-100 mb-1">Fertilizer / Pesticide License No *</label>
                  <input
                    type="text"
                    required
                    value={licenseNumber}
                    onChange={e => setLicenseNumber(e.target.value)}
                    placeholder="e.g. LIC-AP-7788"
                    className={glassInputCls}
                  />
                </div>
              </div>
            </div>
          )}

          {role === 'EQUIPMENT_PROVIDER' && (
            <div className="bg-slate-950/25 backdrop-blur-sm p-4 rounded-2xl border border-orange-300/35 space-y-3">
              <h4 className="text-xs font-bold text-orange-200 uppercase">🚜 Equipment Rental Agency Details</h4>
              <div>
                <label className="block text-xs font-medium text-slate-100 mb-1">Agency / Business Name *</label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={e => setBusinessName(e.target.value)}
                  placeholder="e.g. Kisan Heavy Machinery Services"
                  className={glassInputCls}
                />
              </div>
            </div>
          )}

          {role === 'SERVICE_PROVIDER' && (
            <div className="bg-slate-950/25 backdrop-blur-sm p-4 rounded-2xl border border-purple-300/35 space-y-3">
              <h4 className="text-xs font-bold text-purple-200 uppercase">🛠️ Farm Service Agency Details</h4>
              <div>
                <label className="block text-xs font-medium text-slate-100 mb-1">Agency / Business Name *</label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={e => setBusinessName(e.target.value)}
                  placeholder="e.g. Smart Agri Soil & Spraying Services"
                  className={glassInputCls}
                />
              </div>
            </div>
          )}

          {role === 'DELIVERY_PARTNER' && (
            <div className="bg-slate-950/25 backdrop-blur-sm p-4 rounded-2xl border border-emerald-300/35 space-y-3">
              <h4 className="text-xs font-bold text-emerald-200 uppercase">🚚 Transport & Vehicle Details</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-100 mb-1">Vehicle Type *</label>
                  <select
                    value={vehicleType}
                    onChange={e => setVehicleType(e.target.value)}
                    className={`${glassInputCls} [&>option]:bg-slate-900 [&>option]:text-white`}
                  >
                    <option value="Pickup Truck">🚚 Pickup Truck (Bolero / Ace)</option>
                    <option value="Auto Cargo">🛺 Auto Cargo</option>
                    <option value="Tractor Trailer">🚜 Tractor Trailer</option>
                    <option value="Mini Freight Van">🚐 Mini Freight Van</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-100 mb-1">Vehicle Reg Number *</label>
                  <input
                    type="text"
                    required
                    value={vehicleNumber}
                    onChange={e => setVehicleNumber(e.target.value)}
                    placeholder="e.g. AP 07 TA 4567"
                    className={glassInputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-100 mb-1">Driving License Number *</label>
                  <input
                    type="text"
                    required
                    value={drivingLicenseNumber}
                    onChange={e => setDrivingLicenseNumber(e.target.value)}
                    placeholder="e.g. AP07 20210045678"
                    className={glassInputCls}
                  />
                </div>
              </div>
            </div>
          )}

          {(role === 'AQUACULTURE_PROVIDER' || role === 'AQUACULTURE') && (
            <div className="bg-slate-950/25 backdrop-blur-sm p-4 rounded-2xl border border-cyan-300/35 space-y-3">
              <h4 className="text-xs font-bold text-cyan-200 uppercase">🐟 Aquaculture Farm / Hatchery Details</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-100 mb-1">Hatchery / Farm Name *</label>
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={e => setBusinessName(e.target.value)}
                    placeholder="e.g. Godavari Aqua Feeds & Shrimp Hatchery"
                    className={glassInputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-100 mb-1">Fish / Prawn Farm License / Reg No *</label>
                  <input
                    type="text"
                    required
                    value={licenseNumber}
                    onChange={e => setLicenseNumber(e.target.value)}
                    placeholder="e.g. AQUA-AP-9922"
                    className={glassInputCls}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Verification Document Upload Input (Allowed for all roles EXCEPT Consumer) */}
          {role !== 'CONSUMER' && (
            <div className="bg-slate-950/25 backdrop-blur-sm p-4 rounded-2xl border border-dashed border-white/30 space-y-2">
              <div className="flex justify-between items-center">
                <label className="block text-xs font-bold text-slate-100 uppercase tracking-wider flex items-center space-x-1.5">
                  <Upload className="w-4 h-4 text-emerald-300" />
                  <span>
                    {t('upload_verification_doc')} *
                  </span>
                </label>
                <span className="text-[10px] bg-emerald-500/25 border border-emerald-300/30 text-emerald-100 font-semibold px-2 py-0.5 rounded-md">
                  {t('upload_doc_hint')}
                </span>
              </div>

              <p className="text-[11px] text-slate-200 leading-snug">
                {role === 'FARMER' && 'Upload clear photo/PDF of Pattadar Passbook, Adangal or Land Registration document.'}
                {role === 'AGRI_SHOP' && 'Upload clear photo/PDF of Fertilizer, Seed, or Pesticide License certificate.'}
                {role === 'EQUIPMENT_PROVIDER' && 'Upload Agency Registration certificate, Equipment RC, or Trade License.'}
                {role === 'SERVICE_PROVIDER' && 'Upload Agency Registration certificate, Govt Permission, or Service Permit.'}
                {role === 'DELIVERY_PARTNER' && 'Upload Vehicle Registration Certificate (RC) or Driving License document.'}
                {(role === 'AQUACULTURE_PROVIDER' || role === 'AQUACULTURE') && 'Upload Coastal Aquaculture Authority (CAA) registration, Hatchery License or Prawn Farm Permit.'}
              </p>

              <div className="relative pt-1">
                <input
                  type="file"
                  accept="image/*,.pdf"
                  required
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setDocFile(e.target.files[0]);
                      setDocFileName(e.target.files[0].name);
                    }
                  }}
                  className="w-full text-xs text-slate-200 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#16A34A] file:text-white hover:file:bg-[#15803D] cursor-pointer"
                />
              </div>

              {docFileName && (
                <div className="bg-emerald-950/60 border border-emerald-400/40 text-emerald-100 px-3 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 mt-2 backdrop-blur-sm">
                  <FileCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span>{t('document_attached')}: <span className="underline">{docFileName}</span></span>
                </div>
              )}
            </div>
          )}

          {/* WhatsApp Role Welcome & Selectable Daily Updates */}
          <div className="bg-slate-950/35 backdrop-blur-sm p-4 rounded-2xl border border-emerald-400/35 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center space-x-2">
                <MessageCircle className="w-4 h-4 text-emerald-300 shrink-0" />
                <span className="text-xs font-bold text-white">WhatsApp Welcome &amp; Daily Role Alerts</span>
              </div>
              <label className="flex items-center space-x-1.5 text-[11px] font-semibold text-emerald-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={whatsappOptIn}
                  onChange={(e) => setWhatsappOptIn(e.target.checked)}
                  className="rounded border-white/30 text-emerald-500"
                />
                <span>Send to WhatsApp</span>
              </label>
            </div>
            <p className="text-[11px] text-slate-200/90 leading-snug">
              We send your AgriSmart welcome, role services, approval status, and selected daily updates directly to your mobile number:
            </p>
            {whatsappOptIn && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {(ROLE_DAILY_WA_TOPICS[role] || ROLE_DAILY_WA_TOPICS.FARMER).map((topic) => {
                  const active = selectedWaServices.includes(topic.key);
                  return (
                    <button
                      key={topic.key}
                      type="button"
                      onClick={() => toggleWaService(topic.key)}
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-full border transition cursor-pointer ${
                        active
                          ? 'bg-emerald-500 text-slate-950 border-emerald-300 shadow-sm'
                          : 'bg-slate-900/60 text-slate-200 border-white/20 hover:bg-slate-800/80'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {topic.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-2 space-y-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary !py-3 text-sm cursor-pointer shadow-lg flex items-center justify-center space-x-2"
            >
              {loading ? (
                <span>{t('creating_account')}</span>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  <span>{t('register')} - {roleMeta.title}</span>
                </>
              )}
            </button>

            <p className="text-[11px] text-center text-slate-300">
              By registering, you agree to our{' '}
              <Link to="/privacy-policy" className="text-emerald-300 font-semibold hover:underline">
                Privacy Policy &amp; Terms of Service
              </Link>
              .
            </p>

            <p className="text-xs text-center text-slate-200">
              {t('already_have_account')}{' '}
              <Link to={`/login?role=${role}`} className="font-bold text-emerald-300 hover:text-emerald-200 hover:underline">
                {t('sign_in')} ({roleMeta.title})
              </Link>
            </p>
          </div>

        </form>
      </div>
      </div>
    </div>
  );
};

export default Register;
