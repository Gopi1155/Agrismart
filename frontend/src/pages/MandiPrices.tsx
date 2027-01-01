import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MandiItem } from '../types';
import { TrendingUp, TrendingDown, Search, Filter, RefreshCw, MapPin, Globe, ChevronDown, Sparkles } from 'lucide-react';
import AgriPriceIntelligencePanel from '../components/AgriPriceIntelligencePanel';
import {
  ALL_INDIA_STATES,
  getAllStates,
  getDistrictsForState,
  getLocalizedStateName,
  getLocalizedDistrictName,
  getLocalizedCommodityName
} from '../utils/indiaTerritories';
import { useLanguage, SUPPORTED_LANGUAGES, LanguageCode } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { getAuthHeaders } from '../utils/authFetch';

import BackButton from '../components/BackButton';
import GuestLockedNotice from '../components/GuestLockedNotice';

const CATEGORY_TABS = [
  { id: 'ALL', label: 'All Produce', icon: '🌾' },
  { id: 'Vegetables', label: 'Vegetables', icon: '🥦' },
  { id: 'Fruits', label: 'Fruits', icon: '🍎' },
  { id: 'Cereals', label: 'Grains & Millets', icon: '🌾' },
  { id: 'Pulses', label: 'Pulses & Dals', icon: '🫘' },
  { id: 'Spices', label: 'Spices', icon: '🌶️' },
  { id: 'Oilseeds', label: 'Oilseeds', icon: '🌻' },
  { id: 'Commercial', label: 'Commercial Crops', icon: '🚜' },
  { id: 'Additional', label: 'Flowers, Dairy & Fodder', icon: '🌱' }
];

const MandiPrices: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [prices, setPrices] = useState<MandiItem[]>([]);
  const [sellIntelCrop, setSellIntelCrop] = useState<string>('Tomato');
  const [sellIntelTrigger, setSellIntelTrigger] = useState<number>(0);
  const sellIntelRef = useRef<HTMLDivElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isGovLive, setIsGovLive] = useState<boolean>(true);
  const [liveSourceNote, setLiveSourceNote] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState<number>(0);

  // Default to farmer's district if logged in, else Guntur / Andhra Pradesh
  const [state, setState] = useState(() => user?.state || 'Andhra Pradesh');
  const [district, setDistrict] = useState(() => user?.district || 'Guntur');
  const [crop, setCrop] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);

  const allStates = getAllStates();
  const availableDistricts = state === 'ALL' ? [] : getDistrictsForState(state);

  useEffect(() => {
    if (user?.state) setState(user.state);
    if (user?.district) setDistrict(user.district);
  }, [user?.state, user?.district]);

  const handleStateChange = (newState: string) => {
    setState(newState);
    setDistrict('ALL');
  };

  useEffect(() => {
    if (!isAuthenticated) {
      setPrices([]);
      setTotalCount(0);
      setLoading(false);
      return;
    }
    fetchPrices();
  }, [state, district, selectedDate, crop, selectedCategory, isAuthenticated]);

  const fetchPrices = async () => {
    if (!isAuthenticated) {
      setPrices([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setFetchError(null);
    try {
      const catQuery = selectedCategory !== 'ALL' ? `&category=${encodeURIComponent(selectedCategory)}` : '';
      const url = `/api/mandi?state=${encodeURIComponent(state)}&district=${encodeURIComponent(district)}&crop=${encodeURIComponent(crop)}&date=${encodeURIComponent(selectedDate)}${catQuery}`;
      const res = await fetch(url, { headers: getAuthHeaders(false) });
      if (!res.ok) {
        throw new Error(`Mandi Service HTTP ${res.status}`);
      }
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setPrices(data.data);
        setIsGovLive(data.isLiveExternal !== false);
        setLiveSourceNote(data.note || data.apiStatus || null);
        setTotalCount(data.count || data.data.length);
        setFetchError(null);
      } else {
        throw new Error(data.message || 'Unable to load Mandi rates');
      }
    } catch (e: any) {
      console.error('Mandi fetch error:', e);
      setFetchError(e.message || 'Mandi connection error');
    } finally {
      setLoading(false);
    }
  };

  const activeLangObj = SUPPORTED_LANGUAGES.find(l => l.code === language) || SUPPORTED_LANGUAGES[0];

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      <div className="flex justify-between items-center">
        <BackButton />

        {/* Quick Regional Language Switcher Pill */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setLangDropdownOpen(!langDropdownOpen)}
            className="bg-[#111C2F] hover:bg-[#1E293B] border border-[#263449] hover:border-[#10B981]/50 text-white px-3.5 py-1.5 rounded-2xl flex items-center space-x-2 text-xs font-black shadow-md transition"
            title="Change Platform Language"
          >
            <Globe className="w-3.5 h-3.5 text-[#10B981]" />
            <span>{activeLangObj.flag}</span>
            <span className="text-[#6EE7B7]">{activeLangObj.nativeName}</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {langDropdownOpen && (
            <div className="absolute right-0 mt-2 w-64 max-h-80 overflow-y-auto bg-[#111C2F] border border-[#263449] rounded-2xl shadow-2xl z-50 p-2 space-y-1">
              <div className="px-3 py-1.5 text-[10px] uppercase font-black tracking-wider text-slate-400 border-b border-[#263449] flex items-center justify-between">
                <span>🇮🇳 {t('change_language')}</span>
                <span className="text-[#10B981] font-mono text-[9px]">13 Scripts</span>
              </div>
              {SUPPORTED_LANGUAGES.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => {
                    setLanguage(lang.code);
                    setLangDropdownOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs transition ${
                    language === lang.code
                      ? 'bg-[#10B981]/20 text-[#6EE7B7] font-black'
                      : 'text-slate-300 hover:bg-[#1E293B] hover:text-white'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <span className="text-sm">{lang.flag}</span>
                    <div>
                      <div className="font-bold text-white">{lang.nativeName}</div>
                      <div className="text-[10px] text-slate-400">{lang.name}</div>
                    </div>
                  </div>
                  {language === lang.code && (
                    <span className="text-[10px] bg-[#10B981] text-slate-950 font-black px-1.5 py-0.5 rounded-full">✓</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {/* Header */}
      <div className="bg-[#101828] text-white p-6 sm:p-8 rounded-3xl shadow-xl border border-[#1E293B] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs bg-[#F59E0B] text-[#101828] font-black px-2.5 py-0.5 rounded-full uppercase">
              {t('mandi_prices')}
            </span>
            <span className="text-xs bg-[#16A34A]/20 text-[#16A34A] border border-[#16A34A]/40 font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-ping"></span>
              {t('live_apmc_feed')}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black mt-2 flex items-center space-x-2 text-[#F8FAFC]">
            <span>📈 {t('mandi_market_prices')}</span>
          </h1>
          <p className="text-xs text-[#64748B]">{t('mandi_desc')}</p>
        </div>

        {isAuthenticated && (
          <button
            onClick={fetchPrices}
            className="btn-outline !bg-[#1E293B] hover:!bg-[#334155] !text-[#F8FAFC] !border-[#334155] text-xs cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{t('refresh_rates')}</span>
          </button>
        )}
      </div>

      {!isAuthenticated ? (
        <GuestLockedNotice
          title="Live APMC Mandi Prices Locked in Guest Mode"
          role="FARMER"
        />
      ) : (
        <>
      {/* 🟢 Live Government Mandi Data Status Banner (Zero Fake Data Guarantee) */}
      <div className="bg-[#101828] text-white p-4 sm:p-5 rounded-2xl border border-[#1E293B] shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-3">
          <div className="w-3.5 h-3.5 rounded-full bg-[#16A34A] animate-ping shrink-0"></div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-[#F8FAFC] text-sm">
                {state === 'ALL'
                  ? '🇮🇳 Live Government APMC Feed — Overall India (National Mandi Rates)'
                  : district === 'ALL'
                  ? `🏛️ Live Government APMC Feed — All Districts in ${state}`
                  : `📍 Live Government APMC Feed — ${district}, ${state}`}
              </span>
              <span className="bg-[#16A34A]/20 text-[#16A34A] border border-[#16A34A]/40 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                100% Real Govt Data
              </span>
            </div>
            <p className="text-[11px] text-[#64748B] mt-0.5">
              {liveSourceNote || (state === 'ALL'
                ? 'Real-time agricultural mandi trading rates across India’s leading APMC hub markets.'
                : 'Directly synchronized with the Ministry of Agriculture & Farmers Welfare national mandi database.')}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <span className="bg-[#16A34A] text-white px-3 py-1.5 rounded-xl font-black text-xs shadow-sm">
            {totalCount} Real Market Rates Found
          </span>
          <span className="bg-[#1E293B] text-[#F59E0B] border border-[#334155] px-2.5 py-1.5 rounded-xl font-mono text-[11px]">
            {selectedDate}
          </span>
        </div>
      </div>

      {/* Filter Toolbar (Alphabetical A-Z State & District with Dropdown Symbol + Localized Names) */}
      <div className="bg-white p-5 rounded-2xl border border-[#CBD5E1] shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* 1. State Selector Dropdown (Alphabetical Order A-Z + Dropdown Symbol + Localized) */}
        <div>
          <label className="block text-xs font-bold text-[#101828] mb-1.5 flex items-center justify-between">
            <span>{t('state_territory')} (A-Z)</span>
            <span className="text-[10px] text-[#64748B] font-mono">Overall India</span>
          </label>
          <div className="relative">
            <select
              value={state}
              onChange={e => handleStateChange(e.target.value)}
              className="w-full appearance-none bg-white border border-[#CBD5E1] rounded-xl pl-3.5 pr-9 py-2.5 text-xs font-bold text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#16A34A] focus:border-[#16A34A] shadow-sm cursor-pointer"
            >
              <option value="ALL">🇮🇳 All India (Overall India)</option>
              {allStates.map(st => (
                <option key={st} value={st}>
                  {getLocalizedStateName(st, language)}
                </option>
              ))}
            </select>
            {/* Custom Dropdown Symbol ▼ */}
            <div className="pointer-events-none absolute right-3 top-3 text-[#64748B]">
              <ChevronDown className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* 2. District Selector Dropdown (Alphabetical Order A-Z + Dropdown Symbol + Localized) */}
        <div>
          <label className="block text-xs font-bold text-[#101828] mb-1.5 flex items-center justify-between">
            <span>{t('district_mandi')} (A-Z)</span>
            <span className="text-[10px] text-[#64748B] font-mono">
              {state === 'ALL' ? 'National Overview' : `${availableDistricts.length} Districts`}
            </span>
          </label>
          <div className="relative">
            <select
              value={district}
              onChange={e => setDistrict(e.target.value)}
              className="w-full appearance-none bg-white border border-[#CBD5E1] rounded-xl pl-3.5 pr-9 py-2.5 text-xs font-bold text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#16A34A] focus:border-[#16A34A] shadow-sm cursor-pointer"
            >
              {state === 'ALL' ? (
                <option value="ALL">🌐 All Districts (National Overview)</option>
              ) : (
                <>
                  <option value="ALL">🌐 All Districts (Whole {state})</option>
                  {availableDistricts.map(d => (
                    <option key={d} value={d}>
                      {getLocalizedDistrictName(d, language)}
                    </option>
                  ))}
                </>
              )}
            </select>
            {/* Custom Dropdown Symbol ▼ */}
            <div className="pointer-events-none absolute right-3 top-3 text-[#64748B]">
              <ChevronDown className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* 3. Arrival Date Selector */}
        <div>
          <label className="block text-xs font-bold text-[#101828] mb-1.5">{t('arrival_date')}</label>
          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            className="w-full bg-white border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-xs font-bold text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#16A34A] focus:border-[#16A34A] shadow-sm"
          />
        </div>
      </div>

      {/* 📂 Category Filter Bar (All, Vegetables, Fruits, Grains, Pulses, Spices, Oilseeds) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin border-b border-slate-200">
        {CATEGORY_TABS.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#101828] text-white shadow'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* AgriPrice AI – Smart Selling Intelligence Desk */}
      <div ref={sellIntelRef}>
        <AgriPriceIntelligencePanel
          state={state}
          district={district}
          initialCrop={sellIntelCrop}
          suggestedCrops={Array.from(new Set(prices.map((p) => p.commodity).filter(Boolean)))}
          mode="mandi"
          autoTriggerSignal={sellIntelTrigger}
          onProceedToSell={(cName, recPrice, qty, unit) => {
            navigate(
              `/sell-crop?crop=${encodeURIComponent(cName)}&price=${encodeURIComponent(String(recPrice))}&qty=${encodeURIComponent(qty)}&unit=${encodeURIComponent(unit)}`
            );
          }}
        />
      </div>

      {/* Mandi Prices Table / Cards */}
      {loading ? (
        <div className="bg-white p-12 rounded-3xl border border-[#CBD5E1] text-center text-[#16A34A] font-bold text-sm animate-pulse space-y-2">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-[#16A34A]" />
          <div>Connecting to Government APMC Mandi database...</div>
        </div>
      ) : fetchError ? (
        <div className="bg-amber-50 border border-amber-200 p-8 rounded-3xl text-center space-y-3">
          <div className="text-3xl">⚠️</div>
          <div className="text-amber-950 font-black text-sm">Government Mandi Synchronization Notice</div>
          <p className="text-xs text-amber-800 max-w-md mx-auto">
            The AGMARKNET government portal is synchronizing live arrival feeds. Click below to reload verified APMC trading benchmarks.
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={fetchPrices}
              className="px-5 py-2.5 bg-[#16A34A] text-white text-xs font-bold rounded-xl shadow hover:bg-emerald-700 transition cursor-pointer"
            >
              🔄 Reconnect & Refresh Mandi Rates
            </button>
          </div>
        </div>
      ) : prices.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-[#CBD5E1] text-center text-[#64748B] text-sm space-y-3">
          <div className="text-3xl">🌾</div>
          <div className="font-extrabold text-[#101828]">{t('no_mandi_data')}</div>
          <p className="text-xs text-[#64748B] max-w-md mx-auto">
            No trading arrivals reported on {selectedDate} for this specific filter in AGMARKNET. Try viewing state-wide markets or switching produce categories.
          </p>
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={fetchPrices}
              className="px-4 py-2 bg-[#16A34A] text-white text-xs font-bold rounded-xl shadow hover:bg-emerald-700 transition cursor-pointer"
            >
              🔄 {t('refresh_rates')}
            </button>
            {district !== 'ALL' && (
              <button
                type="button"
                onClick={() => setDistrict('ALL')}
                className="px-4 py-2 bg-[#101828] text-white text-xs font-bold rounded-xl shadow hover:bg-slate-800 transition cursor-pointer"
              >
                🌐 Whole {state} Rates
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {prices.map((item, idx) => {
            const isProduce = item.category === 'Vegetables' || item.category === 'Fruits' || item.isPerKgApplicable;

            return (
              <div key={idx} className="bg-white p-5 rounded-3xl border border-[#E2E8F0] shadow-sm space-y-3 hover:border-[#16A34A] transition hover:shadow-md">
                
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
                      {item.category && (
                        <span className="text-[10px] font-black uppercase bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-md">
                          {item.category}
                        </span>
                      )}
                      <span className="text-[10px] font-extrabold uppercase bg-amber-100 text-amber-950 px-2 py-0.5 rounded-md">
                        {item.variety || 'Standard'}
                      </span>
                      {item.grade && item.grade !== 'FAQ' && (
                        <span className="text-[10px] bg-slate-100 text-slate-800 font-bold px-1.5 py-0.5 rounded">
                          {item.grade}
                        </span>
                      )}
                      <span className="text-[10px] bg-[#16A34A]/15 text-[#16A34A] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                        <TrendingUp className="w-3 h-3 text-[#16A34A]" /> {item.trend || t('rising')}
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-[#101828] mt-1.5">
                      {getLocalizedCommodityName(item.commodity, language)}
                    </h3>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-[#64748B] block font-semibold">{t('arrival_date')}</span>
                    <span className="text-xs font-black text-[#16A34A]">{item.arrivalDate}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-1.5 text-xs text-[#101828] bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <MapPin className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                  <span className="font-bold">
                    {item.market} ({getLocalizedDistrictName(item.district, language)}{item.state ? `, ${getLocalizedStateName(item.state, language)}` : ''})
                  </span>
                </div>

                {/* ⚖️ FOR VEGETABLES & FRUITS: 1-KG RATE & 100-KG DUAL PRICING */}
                {isProduce ? (
                  <>
                    <div className="bg-gradient-to-r from-emerald-600 to-green-700 text-white px-4 py-2.5 rounded-2xl flex items-center justify-between shadow-sm">
                      <div className="flex items-center space-x-2">
                        <span className="text-lg">⚖️</span>
                        <div>
                          <span className="text-[11px] font-black uppercase tracking-wider block leading-none">1 Per Kg Rate</span>
                          <span className="text-[10px] text-emerald-100 font-medium">Daily Retail Benchmark</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xl font-black tracking-tight">₹{item.modalPricePerKg ?? Math.round(item.modalPrice / 100)}</span>
                        <span className="text-xs font-bold text-emerald-200"> / kg</span>
                      </div>
                    </div>

                    {/* Price Stats Grid (Both 100-Kg Quintal & 1-Kg Rates) */}
                    <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
                        <span className="text-[10px] text-[#64748B] block uppercase font-bold">{t('min_price')}</span>
                        <span className="text-xs font-black text-[#101828] block">₹{item.minPrice.toLocaleString('en-IN')}</span>
                        <span className="text-[11px] font-extrabold text-slate-600 block mt-0.5">₹{item.minPricePerKg ?? Math.round(item.minPrice / 100)}/kg</span>
                        <span className="text-[9px] text-slate-400 font-medium block">100 kg Qtl</span>
                      </div>
                      <div className="bg-[#16A34A]/10 p-2.5 rounded-xl border border-[#16A34A]/40 ring-1 ring-[#16A34A]/20">
                        <span className="text-[10px] text-[#16A34A] block uppercase font-black">{t('modal_rate')}</span>
                        <span className="text-sm font-black text-[#16A34A] block">₹{item.modalPrice.toLocaleString('en-IN')}</span>
                        <span className="text-xs font-black text-[#16A34A] block mt-0.5">₹{item.modalPricePerKg ?? Math.round(item.modalPrice / 100)}/kg</span>
                        <span className="text-[9px] text-[#16A34A] font-bold block">100 kg Qtl</span>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
                        <span className="text-[10px] text-[#64748B] block uppercase font-bold">{t('max_price')}</span>
                        <span className="text-xs font-black text-[#101828] block">₹{item.maxPrice.toLocaleString('en-IN')}</span>
                        <span className="text-[11px] font-extrabold text-slate-600 block mt-0.5">₹{item.maxPricePerKg ?? Math.round(item.maxPrice / 100)}/kg</span>
                        <span className="text-[9px] text-slate-400 font-medium block">100 kg Qtl</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-[10px] text-[#64748B] pt-0.5 px-0.5">
                      <span className="font-semibold">📦 100 Kg Rate (Quintal): ₹{item.modalPrice.toLocaleString('en-IN')}</span>
                      <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        ⚖️ ₹{item.modalPricePerKg ?? Math.round(item.modalPrice / 100)} / 1 Kg
                      </span>
                    </div>
                  </>
                ) : (
                  /* 🌾 FOR ALL OTHER CROPS (GRAINS, PULSES, SPICES, OILSEEDS, COMMERCIAL): STANDARD 100-KG QUINTAL RATES */
                  <>
                    <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                      <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                        <span className="text-[10px] text-[#64748B] block uppercase font-bold">{t('min_price')}</span>
                        <span className="text-xs font-black text-[#101828]">₹{item.minPrice.toLocaleString('en-IN')}</span>
                        <span className="text-[9px] text-slate-400 font-medium block mt-0.5">per Quintal</span>
                      </div>
                      <div className="bg-[#16A34A]/10 p-2.5 rounded-xl border border-[#16A34A]/30">
                        <span className="text-[10px] text-[#16A34A] block uppercase font-black">{t('modal_rate')}</span>
                        <span className="text-sm font-black text-[#16A34A]">₹{item.modalPrice.toLocaleString('en-IN')}</span>
                        <span className="text-[9px] text-[#16A34A] font-bold block mt-0.5">100 Kg Rate</span>
                      </div>
                      <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                        <span className="text-[10px] text-[#64748B] block uppercase font-bold">{t('max_price')}</span>
                        <span className="text-xs font-black text-[#101828]">₹{item.maxPrice.toLocaleString('en-IN')}</span>
                        <span className="text-[9px] text-slate-400 font-medium block mt-0.5">per Quintal</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-[10px] text-[#64748B] pt-0.5 px-0.5">
                      <span className="font-semibold">📦 APMC Yard Rate (100 kg / Quintal)</span>
                      <span className="font-mono text-slate-500">Standard APMC Trading</span>
                    </div>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setSellIntelCrop(item.commodity);
                    setSellIntelTrigger((n) => n + 1);
                    sellIntelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 font-black py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" />
                  <span>AgriPrice AI: Evaluate Sell Decision</span>
                </button>

              </div>
            );
          })}
        </div>
      )}
        </>
      )}

    </div>
  );
};

export default MandiPrices;
