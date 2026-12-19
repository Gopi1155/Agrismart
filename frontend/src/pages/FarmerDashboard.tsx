import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useLoginPrompt } from '../context/LoginPromptContext';
import { getAuthHeaders } from '../utils/authFetch';
import { getAllStates, getDistrictsForState } from '../utils/indiaTerritories';
import AgriSmartBanner from '../components/AgriSmartBanner';
import DistrictSupportWidget from '../components/DistrictSupportWidget';
import {
  TrendingUp,
  TestTube,
  Sprout,
  Tractor,
  Wrench,
  Sparkles,
  Bug,
  User as UserIcon,
  PhoneCall,
  ChevronRight,
  CloudSun,
  PlusCircle,
  X,
  Send,
  Headphones,
  CheckCircle2,
  ScanLine,
  Activity
} from 'lucide-react';

const FarmerDashboard: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { requireLogin } = useLoginPrompt();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [weather, setWeather] = useState<any>(null);
  const [districtSupport, setDistrictSupport] = useState<any>(null);

  const [showCallModal, setShowCallModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Quick Request Form State
  const [requestCategory, setRequestCategory] = useState('');
  const [requestNotes, setRequestNotes] = useState('');
  const [urgency, setUrgency] = useState('NORMAL');
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [requestError, setRequestError] = useState('');

  const allStates = getAllStates();
  const [selectedState, setSelectedState] = useState<string>(user?.state || 'Andhra Pradesh');
  const availableDistricts = getDistrictsForState(selectedState);
  const [selectedDistrict, setSelectedDistrict] = useState<string>(
    user?.district || localStorage.getItem('agrismart_selected_district') || 'Guntur'
  );
  const [gpsLoading, setGpsLoading] = useState(false);

  const activeDistrict = selectedDistrict || user?.district || 'Guntur';

  useEffect(() => {
    if (user?.state) setSelectedState(user.state);
    if (user?.district) setSelectedDistrict(user.district);
  }, [user?.state, user?.district]);

  useEffect(() => {
    localStorage.setItem('agrismart_selected_role', 'FARMER');
    localStorage.setItem('agrismart_guest_role', 'FARMER');
  }, []);

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchWeather(activeDistrict, selectedState);
      fetchDistrictSupport(activeDistrict);
    } else {
      setWeather(null);
      setDistrictSupport(null);
    }
  }, [activeDistrict, selectedState, isAuthenticated, user]);

  const fetchWeather = async (dist: string, st?: string) => {
    try {
      const stateQuery = st ? `&state=${encodeURIComponent(st)}` : '';
      const res = await fetch(`/api/weather?district=${encodeURIComponent(dist)}${stateQuery}`, {
        headers: getAuthHeaders(false)
      });
      const data = await res.json();
      if (data.success) setWeather(data.weather);
    } catch (e) {
      console.error(e);
    }
  };

  const handleUseGpsWeather = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(`/api/weather?lat=${latitude}&lon=${longitude}`, {
            headers: getAuthHeaders(false)
          });
          const data = await res.json();
          if (data.success && data.weather) {
            setWeather(data.weather);
            if (data.weather.stationName) {
              setSelectedDistrict(data.weather.stationName);
              localStorage.setItem('agrismart_selected_district', data.weather.stationName);
            }
          }
        } catch (e) {
          console.error(e);
        } finally {
          setGpsLoading(false);
        }
      },
      () => {
        setGpsLoading(false);
        alert('Location permission denied. Please choose your State & District from the selector.');
      },
      { timeout: 8000 }
    );
  };

  const fetchDistrictSupport = async (dist: string) => {
    try {
      const res = await fetch(`/api/district-services/support?district=${encodeURIComponent(dist)}`, {
        headers: getAuthHeaders(false)
      });
      const data = await res.json();
      if (data.success) setDistrictSupport(data.data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleQuickRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRequestError('');

    if (!requireLogin('submit a service request', 'FARMER', true)) return;

    if (!requestCategory || !requestNotes.trim()) {
      setRequestError('Please select a Request Category and enter your Requirement Details.');
      return;
    }

    setSubmitting(true);

    try {
      const token = localStorage.getItem('agrismart_token');
      const payload = {
        requestType: requestCategory === 'FERTILIZER_BUY' ? 'INPUT_PURCHASE' :
                     requestCategory === 'CROP_SELL' ? 'CROP_SALE' :
                     requestCategory === 'EQUIPMENT' ? 'EQUIPMENT_RENTAL' : 'SERVICE_BOOKING',
        location: {
          village: user?.village || '',
          mandal: user?.mandal || '',
          district: user?.district || activeDistrict,
          state: user?.state || selectedState
        },
        userNotes: requestNotes || `Urgent farmer requirement for ${requestCategory.replace('_', ' ')} in ${user?.district}`
      };

      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSubmittedId(data.data._id);
        setTimeout(() => {
          setShowCreateModal(false);
          navigate(`/requests/${data.data._id}`);
        }, 1500);
      } else {
        alert(data.message || 'Failed to submit request');
      }
    } catch (err: any) {
      alert(err.message || 'Error submitting request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Welcome Card with Realtime Weather on Right Side */}
      <div className="bg-gradient-to-br from-[#0B1220] via-[#101828] to-[#0F241D] text-white rounded-3xl p-6 sm:p-8 shadow-[0_20px_50px_-12px_rgba(2,6,23,0.45)] relative overflow-hidden border border-white/10 reveal-card">
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
          
          {/* Left Side: Farmer Greeting & Location */}
          <div className="space-y-3">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="text-2xl">👨‍🌾</span>
                <span className="text-xs bg-[#F59E0B] text-[#101828] font-black px-2.5 py-0.5 rounded-full uppercase">
                  {t('farmer')} {t('dashboard')}
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-black text-[#F8FAFC]">
                {t('welcome_user')}, {user?.name || t('farmer')}
              </h1>
              {isAuthenticated ? (
                <p className="text-xs text-[#94A3B8] flex items-center space-x-2">
                  <span>📍 {[user?.village, user?.mandal, activeDistrict ? `${activeDistrict} District` : null, selectedState ? `(${selectedState})` : null].filter(Boolean).join(', ') || `${activeDistrict} District`}</span>
                </p>
              ) : (
                <p className="text-xs text-[#94A3B8]">
                  Browse mandi prices, fertilizers, equipment & farm advisories across India. Sign up or log in to unlock your district's live weather.
                </p>
              )}
            </div>

            {/* Dynamic State & District Weather Selector (Authenticated Only) */}
            {isAuthenticated && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <select
                  value={selectedState}
                  onChange={(e) => {
                    const newState = e.target.value;
                    setSelectedState(newState);
                    const dists = getDistrictsForState(newState);
                    if (dists.length > 0) {
                      setSelectedDistrict(dists[0]);
                      localStorage.setItem('agrismart_selected_district', dists[0]);
                    }
                  }}
                  className="bg-[#1E293B] border border-[#334155] text-white text-xs font-bold rounded-xl px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#16A34A]"
                >
                  {allStates.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>

                <select
                  value={selectedDistrict}
                  onChange={(e) => {
                    setSelectedDistrict(e.target.value);
                    localStorage.setItem('agrismart_selected_district', e.target.value);
                  }}
                  className="bg-[#1E293B] border border-[#334155] text-white text-xs font-bold rounded-xl px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#16A34A]"
                >
                  {!availableDistricts.includes(selectedDistrict) && (
                    <option value={selectedDistrict}>{selectedDistrict}</option>
                  )}
                  {availableDistricts.map((dist) => (
                    <option key={dist} value={dist}>{dist}</option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={handleUseGpsWeather}
                  disabled={gpsLoading}
                  className="bg-[#16A34A]/20 hover:bg-[#16A34A]/30 text-[#22C55E] border border-[#16A34A]/40 text-xs font-bold px-3 py-1.5 rounded-xl transition cursor-pointer disabled:opacity-50"
                >
                  {gpsLoading ? 'Locating...' : '📍 My GPS Weather'}
                </button>
              </div>
            )}
          </div>

          {/* Right Side: Real-Time Live Weather Telemetry (Authenticated Only) */}
          {isAuthenticated && (
            weather ? (
              <div className="bg-[#1E293B]/90 backdrop-blur-md border border-[#334155] rounded-2xl p-4 text-white shadow-xl flex items-center space-x-4 shrink-0 hover:border-[#16A34A]/50 transition">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/20 text-[#F59E0B] flex items-center justify-center text-3xl border border-amber-500/30 shrink-0 shadow-inner">
                  {weather.condition?.toLowerCase().includes('rain') ? '🌧️' :
                   weather.condition?.toLowerCase().includes('cloud') ? '⛅' :
                   weather.condition?.toLowerCase().includes('clear') ? '☀️' : '🌤️'}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-3xl font-black text-[#F8FAFC] tracking-tight">{weather.temp}°C</span>
                    <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-[#22C55E] border border-emerald-500/30 px-2.5 py-0.5 rounded-full flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-ping"></span>
                      Live {activeDistrict}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-200">
                    {weather.condition}
                  </div>
                  <div className="text-[11px] text-[#94A3B8] font-semibold flex items-center space-x-2">
                    <span>💧 Humidity: {weather.humidity}</span>
                    <span>•</span>
                    <span>💨 Wind: {weather.windSpeed}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-[#1E293B]/60 border border-[#334155] rounded-2xl p-4 text-xs text-[#94A3B8] flex items-center space-x-2 shrink-0">
                <CloudSun className="w-5 h-5 text-[#F59E0B] animate-spin" />
                <span>Loading live telemetry for {activeDistrict}...</span>
              </div>
            )
          )}

        </div>
      </div>

      {/* Weather & Field Advisory Banner (Authenticated Only) */}
      {isAuthenticated && weather && (
        <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center shrink-0">
              <CloudSun className="w-6 h-6" />
            </div>
            <div>
              <span className="font-extrabold text-[#101828] text-sm">{activeDistrict} Field Advisory: {weather.condition}</span>
              <p className="text-[#64748B] text-[11px] mt-0.5">{weather.advisory}</p>
            </div>
          </div>
          <div className="bg-emerald-50 text-[#16A34A] px-3 py-1.5 rounded-xl font-bold shrink-0 border border-emerald-200">
            {weather.rainProbability}
          </div>
        </div>
      )}

      {/* 🌟 Prototype Screen 6 Quick Action Icons (Mandi, Weather, Crop Guide, AI Pathology, Predictive, Product Scanner) */}
      <div className={`grid grid-cols-2 ${isAuthenticated ? 'sm:grid-cols-3 lg:grid-cols-6' : 'sm:grid-cols-5'} gap-3`}>
        <Link
          to="/mandi-prices"
          className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-sm hover:border-[#16A34A] hover:shadow-md transition flex flex-col items-center text-center space-y-2 group"
        >
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-[#16A34A] flex items-center justify-center group-hover:scale-105 transition">
            <TrendingUp className="w-6 h-6" />
          </div>
          <span className="text-xs font-black text-[#101828] group-hover:text-[#16A34A]">{t('mandi_prices')}</span>
        </Link>

        {isAuthenticated && (
          <a
            href="#weather"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 300, behavior: 'smooth' });
            }}
            className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-sm hover:border-[#3B82F6] hover:shadow-md transition flex flex-col items-center text-center space-y-2 group"
          >
            <div className="w-12 h-12 rounded-2xl bg-blue-100 text-[#3B82F6] flex items-center justify-center group-hover:scale-105 transition">
              <CloudSun className="w-6 h-6" />
            </div>
            <span className="text-xs font-black text-[#101828] group-hover:text-[#3B82F6]">{t('weather')}</span>
          </a>
        )}

        <Link
          to="/crop-recommendation"
          className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-sm hover:border-[#16A34A] hover:shadow-md transition flex flex-col items-center text-center space-y-2 group"
        >
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-[#16A34A] flex items-center justify-center group-hover:scale-105 transition">
            <Sprout className="w-6 h-6" />
          </div>
          <span className="text-xs font-black text-[#101828] group-hover:text-[#16A34A]">{t('crop_recommendation')}</span>
        </Link>

        <Link
          to="/disease-detection"
          className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-sm hover:border-purple-500 hover:shadow-md transition flex flex-col items-center text-center space-y-2 group"
        >
          <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center group-hover:scale-105 transition">
            <Sparkles className="w-6 h-6" />
          </div>
          <span className="text-xs font-black text-[#101828] group-hover:text-purple-600">{t('disease_detect')}</span>
        </Link>

        <Link
          to="/predictive-analytics"
          className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-sm hover:border-blue-500 hover:shadow-md transition flex flex-col items-center text-center space-y-2 group"
        >
          <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center group-hover:scale-105 transition">
            <Activity className="w-6 h-6" />
          </div>
          <span className="text-xs font-black text-[#101828] group-hover:text-blue-700">{t('predictive_analytics')}</span>
        </Link>

        <Link
          to="/product-scanner"
          className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-sm hover:border-amber-500 hover:shadow-md transition flex flex-col items-center text-center space-y-2 group"
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center group-hover:scale-105 transition">
            <ScanLine className="w-6 h-6" />
          </div>
          <span className="text-xs font-black text-[#101828] group-hover:text-amber-700">{t('product_scanner')}</span>
        </Link>
      </div>


      <AgriSmartBanner />

      {/* 7 Primary Farmer Dashboard Service Sections */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-extrabold text-agri-800 flex items-center space-x-2">
            <span>⚡</span>
            <span>{t('farmer_command_desk')}</span>
          </h2>
          <span className="text-xs text-gray-500 font-medium">Click any card to launch specific service</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Mandi Prices */}
          <Link
            to="/mandi-prices"
            className="bg-white p-6 rounded-3xl border border-agri-100 shadow-sm hover:shadow-lg hover:border-agri-500 transition transform hover:-translate-y-1 space-y-3 group"
          >
            <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition">
              📈
            </div>
            <div>
              <div className="flex items-center space-x-1.5 flex-wrap gap-1 mb-1">
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-2 py-0.5 rounded-full border border-emerald-300">
                  🌾 Patta Land Mandi
                </span>
                <span className="text-[10px] bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-full">
                  {isAuthenticated ? `📍 ${activeDistrict} Yard` : '📍 All-India Mandis'}
                </span>
              </div>
              <h3 className="text-lg font-black text-gray-900">1. {t('mandi_prices')}</h3>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                {isAuthenticated
                  ? `Check live APMC rates auto-matched for your selected location in ${activeDistrict}.`
                  : 'Browse live APMC mandi prices across Indian states and markets.'}
              </p>
            </div>
            <div className="pt-2 flex items-center text-xs font-black text-agri-700 space-x-1">
              <span>{t('mandi_prices')}</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </Link>

          {/* Card 2: Fertilizers */}
          <Link
            to="/fertilizers"
            className="bg-white p-6 rounded-3xl border border-agri-100 shadow-sm hover:shadow-lg hover:border-agri-500 transition transform hover:-translate-y-1 space-y-3 group"
          >
            <div className="w-14 h-14 bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition">
              🧪
            </div>
            <div>
              <h3 className="text-lg font-black text-gray-900">2. {t('fertilizers')}</h3>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                Browse, search, add to request cart. Requests go via AgriSmart Service Team.
              </p>
            </div>
            <div className="pt-2 flex items-center text-xs font-black text-agri-700 space-x-1">
              <span>{t('fertilizers')}</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </Link>

          {/* Card 3: Sell Products / Crop */}
          <Link
            to="/sell-crop"
            className="bg-white p-6 rounded-3xl border border-agri-100 shadow-sm hover:shadow-lg hover:border-agri-500 transition transform hover:-translate-y-1 space-y-3 group"
          >
            <div className="w-14 h-14 bg-green-100 text-green-700 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition">
              🌾
            </div>
            <div>
              <h3 className="text-lg font-black text-gray-900">3. {t('sell_crop')}</h3>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                Submit crop, quantity, grade, photos & harvest date for AgriSmart sales management.
              </p>
            </div>
            <div className="pt-2 flex items-center text-xs font-black text-agri-700 space-x-1">
              <span>{t('sell_crop')}</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </Link>

          {/* Card 4: Equipment */}
          <Link
            to="/equipment"
            className="bg-white p-6 rounded-3xl border border-agri-100 shadow-sm hover:shadow-lg hover:border-agri-500 transition transform hover:-translate-y-1 space-y-3 group"
          >
            <div className="w-14 h-14 bg-orange-100 text-orange-700 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition">
              🚜
            </div>
            <div>
              <h3 className="text-lg font-black text-gray-900">4. {t('equipment')}</h3>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                Rent Tractors, Harvesters, Drones & Sprayers coordinated via AgriSmart.
              </p>
            </div>
            <div className="pt-2 flex items-center text-xs font-black text-agri-700 space-x-1">
              <span>{t('equipment')}</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </Link>

          {/* Card 5: Services */}
          <Link
            to="/services"
            className="bg-white p-6 rounded-3xl border border-agri-100 shadow-sm hover:shadow-lg hover:border-agri-500 transition transform hover:-translate-y-1 space-y-3 group"
          >
            <div className="w-14 h-14 bg-purple-100 text-purple-700 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition">
              🛠️
            </div>
            <div>
              <h3 className="text-lg font-black text-gray-900">5. {t('services')}</h3>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                Soil testing, Drone spraying, Pest control, Irrigation & Repair labor.
              </p>
            </div>
            <div className="pt-2 flex items-center text-xs font-black text-agri-700 space-x-1">
              <span>{t('services')}</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </Link>

          {/* Card 6: Crop Recommendation */}
          <Link
            to="/crop-recommendation"
            className="bg-white p-6 rounded-3xl border border-agri-100 shadow-sm hover:shadow-lg hover:border-agri-500 transition transform hover:-translate-y-1 space-y-3 group"
          >
            <div className="w-14 h-14 bg-teal-100 text-teal-700 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition">
              🌱
            </div>
            <div>
              <h3 className="text-lg font-black text-gray-900">6. {t('crop_recommendation')}</h3>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                Enter soil type, land area & water availability to get suitable crops.
              </p>
            </div>
            <div className="pt-2 flex items-center text-xs font-black text-agri-700 space-x-1">
              <span>{t('crop_recommendation')}</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </Link>

          {/* Card 7: Advanced Disease Detection */}
          <Link
            to="/disease-detection"
            className="bg-white p-6 rounded-3xl border border-agri-100 shadow-sm hover:shadow-lg hover:border-agri-500 transition transform hover:-translate-y-1 space-y-3 group"
          >
            <div className="w-14 h-14 bg-rose-100 text-rose-700 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition">
              🦠
            </div>
            <div>
              <h3 className="text-lg font-black text-gray-900">7. {t('disease_detect')}</h3>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                Live leaf scan &rarr; Severity &amp; Spread Risk &rarr; Day-by-day recovery plan.
              </p>
            </div>
            <div className="pt-2 flex items-center text-xs font-black text-agri-700 space-x-1">
              <span>{t('disease_detect')}</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </Link>

          {/* Card 8: Fertilizer & Product Scanner */}
          <Link
            to="/product-scanner"
            className="bg-white p-6 rounded-3xl border border-agri-100 shadow-sm hover:shadow-lg hover:border-amber-500 transition transform hover:-translate-y-1 space-y-3 group"
          >
            <div className="w-14 h-14 bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition">
              📷
            </div>
            <div>
              <div className="flex items-center space-x-1.5 flex-wrap gap-1 mb-1">
                <span className="text-[10px] bg-amber-100 text-amber-900 font-extrabold px-2 py-0.5 rounded-full border border-amber-300">
                  🧪 NPK &amp; Label Check
                </span>
              </div>
              <h3 className="text-lg font-black text-gray-900">8. {t('product_scanner')}</h3>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                Scan any fertilizer bag or bottle before buying to view NPK composition, dosage, MRP &amp; safety tips.
              </p>
            </div>
            <div className="pt-2 flex items-center text-xs font-black text-amber-700 space-x-1">
              <span>{t('product_scanner')}</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </Link>

          {/* Card 9: Predictive Analytics & Outbreak Forecast */}
          <Link
            to="/predictive-analytics"
            className="bg-white p-6 rounded-3xl border border-agri-100 shadow-sm hover:shadow-lg hover:border-blue-500 transition transform hover:-translate-y-1 space-y-3 group"
          >
            <div className="w-14 h-14 bg-blue-100 text-blue-700 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition">
              🧬
            </div>
            <div>
              <div className="flex items-center space-x-1.5 flex-wrap gap-1 mb-1">
                <span className="text-[10px] bg-blue-100 text-blue-900 font-extrabold px-2 py-0.5 rounded-full border border-blue-300">
                  📊 14-Day AI Forecast
                </span>
              </div>
              <h3 className="text-lg font-black text-gray-900">9. {t('predictive_analytics')}</h3>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                Predict pest outbreaks, safe spray windows, crop yield &amp; mandi price trends using live weather.
              </p>
            </div>
            <div className="pt-2 flex items-center text-xs font-black text-blue-700 space-x-1">
              <span>{t('predictive_analytics')}</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </Link>

        </div>
      </div>

      {/* Call Service Team Hotline Modal */}
      {showCallModal && (
        <DistrictSupportWidget
          district={activeDistrict}
          onClose={() => setShowCallModal(false)}
        />
      )}

      {/* Create AgriSmart Request Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative border border-agri-100">
            
            <button
              onClick={() => setShowCreateModal(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1 text-center">
              <div className="w-16 h-16 bg-agri-100 text-agri-700 rounded-2xl flex items-center justify-center mx-auto text-3xl">
                ➕
              </div>
              <h2 className="text-2xl font-black text-gray-900 mt-2">
                Create AgriSmart Service Request
              </h2>
              <p className="text-xs text-gray-500">
                Directly submitted to your {user?.district || activeDistrict} District Service Team
              </p>
            </div>

            {submittedId ? (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-6 rounded-2xl text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto animate-bounce" />
                <h3 className="font-black text-lg">Request Created Successfully!</h3>
                <p className="text-xs text-emerald-800">Redirecting to request tracking page...</p>
              </div>
            ) : (
              <form noValidate onSubmit={handleQuickRequestSubmit} className="space-y-4">
                {requestError && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl text-xs font-bold">
                    {requestError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Request Category *</label>
                  <select
                    required
                    value={requestCategory}
                    onChange={e => { setRequestCategory(e.target.value); setRequestError(''); }}
                    className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2.5 text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                  >
                    <option value="">-- Select Request Category --</option>
                    <option value="FERTILIZER_BUY">🧪 Fertilizers & Agro Inputs Request</option>
                    <option value="CROP_SELL">🌾 Sell Harvested Crop Produce</option>
                    <option value="EQUIPMENT">🚜 Rent Tractor / Drone / Harvester</option>
                    <option value="SERVICE_BOOKING">🛠️ Soil Testing / Spraying / Farm Labor</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Request Requirements / Details *</label>
                  <textarea
                    required
                    rows={3}
                    value={requestNotes}
                    onChange={e => setRequestNotes(e.target.value)}
                    placeholder="Describe your requirement (e.g. Need 10 bags of Urea, or 2 acres Drone Spraying for Chilli crop)"
                    className="w-full bg-white border border-gray-300 rounded-xl p-3 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#101828] mb-1">Urgency Level</label>
                  <div className="flex gap-2">
                    {['NORMAL', 'URGENT', 'EMERGENCY'].map(u => (
                      <button
                        type="button"
                        key={u}
                        onClick={() => setUrgency(u)}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold transition border cursor-pointer ${
                          urgency === u
                            ? 'bg-[#16A34A] text-white border-[#16A34A]'
                            : 'bg-white text-[#64748B] border-[#CBD5E1]'
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-[11px] text-[#101828] leading-relaxed">
                  🛡️ <strong>AgriSmart Guarantee:</strong> Your request is handled directly by the AgriSmart Service Team. Provider details remain private.
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full btn-primary py-3.5 text-sm cursor-pointer shadow-lg flex items-center justify-center space-x-2"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Submitting to District Team...' : 'Submit Request to AgriSmart'}</span>
                </button>

              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
};

export default FarmerDashboard;
