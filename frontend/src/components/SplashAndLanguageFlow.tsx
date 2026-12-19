import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage, SUPPORTED_LANGUAGES, LanguageCode } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { AgriSmartLogo } from './AgriSmartLogo';
import {
  ArrowRight,
  ArrowLeft,
  Check,
  LogIn,
  UserPlus,
  Sprout,
  ShoppingCart,
  Tractor,
  Store,
  Wrench,
  Truck,
  Fish,
  ShieldCheck
} from 'lucide-react';

interface RoleItem {
  role: UserRole;
  title: string;
  nativeTitleKey: string;
  descKey: string;
  tagline: string;
  badge: string;
  bgImage: string;
  icon: React.ReactNode;
  iconBg: string;
}

const ROLES: RoleItem[] = [
  {
    role: 'FARMER',
    title: 'Farmer',
    nativeTitleKey: 'farmer',
    descKey: 'farmer_desc',
    tagline: 'Mandi rates, inputs, crop sales & AI advisory',
    badge: 'Mandi & Crop Desk',
    bgImage: '/roles/farmer.jpg',
    icon: <Sprout className="w-5 h-5" />,
    iconBg: 'bg-emerald-100/95 text-[#16A34A]'
  },
  {
    role: 'CONSUMER',
    title: 'Consumer',
    nativeTitleKey: 'consumer',
    descKey: 'consumer_desc',
    tagline: 'Direct wholesale crop purchase and verified market prices',
    badge: 'Direct Farm Fresh',
    bgImage: '/roles/consumer.jpg',
    icon: <ShoppingCart className="w-5 h-5" />,
    iconBg: 'bg-blue-100/95 text-[#3B82F6]'
  },
  {
    role: 'EQUIPMENT_PROVIDER',
    title: 'Equipment Provider',
    nativeTitleKey: 'equipment_provider',
    descKey: 'equipment_desc',
    tagline: 'Tractors, combine harvesters, rotavators & sprayers',
    badge: 'Machinery Rentals',
    bgImage: '/roles/equipment.jpg',
    icon: <Tractor className="w-5 h-5" />,
    iconBg: 'bg-amber-100/95 text-[#F59E0B]'
  },
  {
    role: 'AGRI_SHOP',
    title: 'Agri Shop',
    nativeTitleKey: 'agri_shop',
    descKey: 'agri_shop_desc',
    tagline: 'Verified fertilizers, seeds & pesticide inventory',
    badge: 'Dealer Portal',
    bgImage: '/roles/agrishop.jpg',
    icon: <Store className="w-5 h-5" />,
    iconBg: 'bg-purple-100/95 text-purple-600'
  },
  {
    role: 'SERVICE_PROVIDER',
    title: 'Service Provider',
    nativeTitleKey: 'service_provider',
    descKey: 'service_desc',
    tagline: 'Soil testing labs, drone spraying, pest control & repairs',
    badge: 'Technical Services',
    bgImage: '/roles/service.jpg',
    icon: <Wrench className="w-5 h-5" />,
    iconBg: 'bg-cyan-100/95 text-cyan-600'
  },
  {
    role: 'DELIVERY_PARTNER',
    title: 'Delivery Partner',
    nativeTitleKey: 'delivery_partner',
    descKey: 'delivery_desc',
    tagline: 'AgriSmart Express rural cargo & logistics fleet',
    badge: 'Rural Logistics',
    bgImage: '/roles/delivery.jpg',
    icon: <Truck className="w-5 h-5" />,
    iconBg: 'bg-pink-100/95 text-pink-600'
  },
  {
    role: 'AQUACULTURE_PROVIDER',
    title: 'Aquaculture Hub',
    nativeTitleKey: 'aquaculture',
    descKey: 'aquaculture_desc',
    tagline: 'Fish & shrimp pond testing, feeds, aerators & advice',
    badge: 'Aqua Hub',
    bgImage: '/roles/aquaculture.jpg',
    icon: <Fish className="w-5 h-5" />,
    iconBg: 'bg-teal-100/95 text-teal-600'
  }
];

interface SplashAndLanguageFlowProps {
  initialStep?: 'splash' | 'language' | 'roles' | 'auth-choice';
  onExploreRole?: (role: UserRole) => void;
}

const SplashAndLanguageFlow: React.FC<SplashAndLanguageFlowProps> = ({
  initialStep = 'splash',
  onExploreRole
}) => {
  const { language, setLanguage, t } = useLanguage();
  const { enterGuestMode, exitGuestMode } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<'splash' | 'language' | 'roles' | 'auth-choice'>(initialStep);
  const [tempSelectedLang, setTempSelectedLang] = useState<LanguageCode>(language);
  const [selectedRole, setSelectedRole] = useState<UserRole>('FARMER');

  useEffect(() => {
    setTempSelectedLang(language);
  }, [language]);

  // Exact 2-Second Logo Splash Timer (auto-advances smoothly to language without flash)
  useEffect(() => {
    if (step === 'splash') {
      const timer = setTimeout(() => {
        setStep('language');
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [step]);

  const handleSelectLanguage = (code: LanguageCode) => {
    setTempSelectedLang(code);
    setLanguage(code); // Immediately set and store in LanguageContext & localStorage
  };

  const handleContinueToRoles = () => {
    setLanguage(tempSelectedLang);
    setStep('roles');
  };

  const handleContinueToAuth = () => {
    localStorage.setItem('agrismart_selected_role', selectedRole);
    setStep('auth-choice');
  };

  const handleLogin = (role: UserRole) => {
    exitGuestMode();
    localStorage.setItem('agrismart_selected_role', role);
    navigate(`/login?role=${role}`);
  };

  const handleRegister = (role: UserRole) => {
    exitGuestMode();
    localStorage.setItem('agrismart_selected_role', role);
    navigate(`/register?role=${role}`);
  };

  const handleGuestVisit = (role: UserRole) => {
    enterGuestMode(role);
    if (onExploreRole) {
      onExploreRole(role);
    } else {
      switch (role) {
        case 'FARMER':
          navigate('/farmer-dashboard');
          break;
        case 'CONSUMER':
          navigate('/consumer-market');
          break;
        case 'AGRI_SHOP':
          navigate('/agri-shop-portal');
          break;
        case 'EQUIPMENT_PROVIDER':
          navigate('/equipment-provider-portal');
          break;
        case 'SERVICE_PROVIDER':
          navigate('/service-provider-portal');
          break;
        case 'DELIVERY_PARTNER':
          navigate('/delivery-partner-portal');
          break;
        case 'AQUACULTURE_PROVIDER':
        case 'AQUACULTURE':
          navigate('/aquaculture');
          break;
        default:
          navigate('/farmer-dashboard');
          break;
      }
    }
  };

  const selectedRoleItem = ROLES.find(r => r.role === selectedRole) || ROLES[0];

  return (
    <div className={`fixed inset-0 z-50 overflow-y-auto font-['Plus_Jakarta_Sans',sans-serif] bg-[#F8FAFC] ${step === 'splash' ? 'flex items-center justify-center' : ''}`}>
      
      {/* ======================================================== */}
      {/* SCREEN 1: SPLASH SCREEN (MATCHES PROTOTYPE SCREEN 1)     */}
      {/* (NO SKIP BUTTON - SMOOTH 2 SECONDS AUTO-TRANSITION)      */}
      {/* ======================================================== */}
      {step === 'splash' && (
        <div
          onClick={() => setStep('language')}
          className="relative w-full h-full min-h-screen flex flex-col justify-between p-6 sm:p-10 select-none cursor-pointer overflow-hidden animate-fade-in bg-[#064e3b]"
          style={{
            backgroundImage: `
              radial-gradient(ellipse at 50% 40%, rgba(254, 240, 138, 0.4) 0%, rgba(22, 163, 74, 0.25) 35%, rgba(16, 24, 40, 0.85) 100%),
              url('/splash-bg.png'),
              linear-gradient(to bottom, #7dd3fc 0%, #fef08a 40%, #15803d 75%, #064e3b 100%)
            `,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          {/* Subtle Ambient Light Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-sky-500/20 via-emerald-800/20 to-[#0a2313]/90 pointer-events-none"></div>

          {/* Top subtle indicator without skip button */}
          <div className="relative z-10 flex items-center justify-center w-full max-w-md mx-auto pt-2">
            <span className="text-[11px] font-bold text-white/95 bg-black/30 backdrop-blur-md px-3.5 py-1 rounded-full border border-white/20">
              AgriSmart <span className="text-[#60A5FA]">2.0</span>
            </span>
          </div>

          {/* Center: Floating White Card with New AgriSmart 2.0 Emblem & Wordmark */}
          <div className="relative z-10 text-center my-auto py-8">
            <div className="inline-block bg-white/95 backdrop-blur-md px-9 py-7 rounded-3xl shadow-[0_16px_50px_rgba(0,0,0,0.35)] border border-white/80 animate-float-slow">
              <AgriSmartLogo size={76} theme="light" showTagline className="mx-auto" />
            </div>
          </div>

          {/* Lower Third: Hero Caption & Animated Green Progress Pill from Prototype */}
          <div className="relative z-10 w-full max-w-md mx-auto space-y-6 pb-6 text-center">
            
            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
                Connecting Farmers<br />
                to Better Opportunities
              </h2>
              <p className="text-xs font-semibold text-emerald-100 drop-shadow">
                Real-time Mandi Rates • Verified Inputs • Centralized Coordination
              </p>
            </div>

            {/* Pill Progress Bar (Hardware Accelerated via Pure CSS) */}
            <div className="pt-2">
              <div className="flex items-center justify-center space-x-2.5">
                <div className="w-24 h-2.5 rounded-full bg-white/30 overflow-hidden relative shadow-[0_0_12px_rgba(22,163,74,0.8)]">
                  <div className="h-full bg-gradient-to-r from-[#22C55E] to-[#16A34A] rounded-full animate-splash-progress shadow-[0_0_8px_#22C55E]"></div>
                </div>
                <div className="w-10 h-2.5 rounded-full bg-white/40"></div>
                <div className="w-10 h-2.5 rounded-full bg-white/40"></div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* SCREEN 2: LANGUAGE SELECTION (MATCHES PROTOTYPE SCREEN 2)*/}
      {/* ======================================================== */}
      {step === 'language' && (
        <div className="w-full min-h-screen flex flex-col justify-between p-4 sm:p-6 animate-fade-in relative overflow-hidden bg-slate-950">
          
          {/* Scenic Agriculture Background Image + Soft Light-Dark Overlay */}
          <div
            className="fixed inset-0 pointer-events-none z-0"
            style={{
              backgroundImage: `url('/language-bg.jpg')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/30 via-slate-950/15 to-slate-950/40"></div>
          </div>

          <div className="w-full max-w-6xl mx-auto flex-1 flex flex-col justify-between py-3 sm:py-6 relative z-10">
            
            {/* Top Bar with Back Arrow & Header */}
            <div>
              <div className="flex items-center space-x-3.5 mb-5 sm:mb-6">
                <button
                  type="button"
                  onClick={() => setStep('splash')}
                  aria-label={t('back')}
                  className="w-11 h-11 rounded-full bg-white/90 backdrop-blur-md border border-white/50 shadow-sm flex items-center justify-center text-[#101828] hover:bg-white transition cursor-pointer shrink-0"
                  title={t('back')}
                >
                  <ArrowLeft className="w-5 h-5 stroke-[2]" aria-hidden="true" />
                </button>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">
                    {t('select_language')}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-100/90 font-normal drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
                    {t('select_language_subtitle')}
                  </p>
                </div>
              </div>

              {/* Full-Page Language Cards Grid (All 13 languages visible cleanly with larger tap cards) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
                {SUPPORTED_LANGUAGES.map((lang) => {
                  const isSelected = tempSelectedLang === lang.code;
                  return (
                    <div
                      key={lang.code}
                      onClick={() => handleSelectLanguage(lang.code)}
                      className={`p-4 sm:p-5 rounded-3xl border transition-all duration-200 flex items-center justify-between cursor-pointer backdrop-blur-md min-h-[78px] ${
                        isSelected
                          ? 'bg-white/95 border-[#16A34A] ring-2 ring-[#16A34A]/35 shadow-xl'
                          : 'bg-white/85 border-white/50 hover:bg-white/95 hover:border-white shadow-sm'
                      }`}
                    >
                      <div className="flex items-center space-x-3.5 min-w-0">
                        <span className="text-2xl sm:text-3xl shrink-0">{lang.flag}</span>
                        <div className="min-w-0">
                          <div className={`font-extrabold text-base sm:text-lg truncate ${isSelected ? 'text-[#16A34A]' : 'text-[#101828]'}`}>
                            {lang.nativeName}
                          </div>
                          <div className="text-xs text-[#64748B] font-medium truncate">
                            {lang.name} <span className="text-[11px] text-[#94A3B8]">• {lang.region}</span>
                          </div>
                        </div>
                      </div>

                      {/* Circular Radio Indicator */}
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all shrink-0 ml-2.5 ${
                        isSelected
                          ? 'border border-[#16A34A] bg-[#16A34A] text-white shadow-sm'
                          : 'border border-[#CBD5E1] bg-white'
                      }`}>
                        {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-white"></div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Section with Continue Green Pill Button */}
            <div className="pt-6 pb-2 max-w-lg w-full mx-auto">
              <button
                type="button"
                onClick={handleContinueToRoles}
                className="w-full btn-primary !py-4 !text-base font-bold shadow-xl cursor-pointer"
              >
                <span>{t('continue_btn')}</span>
                <ArrowRight className="w-5 h-5 stroke-[2]" aria-hidden="true" />
              </button>

              <p className="text-xs text-center text-slate-100 font-normal mt-3 drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]">
                {t('current_selection')}: <strong className="font-semibold text-white">{SUPPORTED_LANGUAGES.find(l => l.code === tempSelectedLang)?.nativeName} ({SUPPORTED_LANGUAGES.find(l => l.code === tempSelectedLang)?.name})</strong>
              </p>
            </div>

          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* SCREEN 3: ROLE SELECTION (MATCHES PROTOTYPE SCREEN 3)    */}
      {/* (FARMER & RELATED ROLES BACKGROUND + LIGHT DARK OVERLAY) */}
      {/* ======================================================== */}
      {step === 'roles' && (
        <div className="w-full min-h-screen flex flex-col justify-between p-4 sm:p-6 animate-fade-in relative overflow-hidden bg-slate-900">
          
          {/* Subtle Softened All-Roles Background Image + Light-Dark Tint (Low Visual Weight) */}
          <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-slate-900">
            <div
              className="absolute inset-0 opacity-40 blur-[1px] scale-105"
              style={{
                backgroundImage: `url('/roles-bg.jpg?v=2')`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/25 via-transparent to-slate-950/35"></div>
          </div>

          <div className="w-full max-w-7xl mx-auto flex-1 flex flex-col justify-between py-3 sm:py-6 relative z-10">
            
            {/* Top Bar with Back Arrow & Header */}
            <div>
              <div className="flex items-center space-x-3.5 mb-5 sm:mb-6">
                <button
                  type="button"
                  onClick={() => setStep('language')}
                  aria-label={t('back')}
                  className="w-11 h-11 rounded-full bg-white/90 backdrop-blur-md border border-white/50 shadow-sm flex items-center justify-center text-[#101828] hover:bg-white transition cursor-pointer shrink-0"
                  title={t('back')}
                >
                  <ArrowLeft className="w-5 h-5 stroke-[2]" aria-hidden="true" />
                </button>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">
                    {t('choose_your_role')}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-100/90 font-normal drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
                    {t('select_role_desc')}
                  </p>
                </div>
              </div>

              {/* Larger Full-Page Roles Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {ROLES.map((item) => {
                  const isSelected = selectedRole === item.role;
                  return (
                    <div
                      key={item.role}
                      onClick={() => {
                        if (selectedRole === item.role) {
                          handleContinueToAuth();
                        } else {
                          setSelectedRole(item.role);
                        }
                      }}
                      className={`group p-5 sm:p-6 rounded-3xl border bg-slate-900 transition-all duration-200 cursor-pointer flex flex-col justify-between relative overflow-hidden min-h-[205px] sm:min-h-[230px] ${
                        isSelected
                          ? 'border-[#22C55E]/90 ring-2 ring-[#22C55E]/50 shadow-2xl -translate-y-0.5'
                          : 'border-white/25 hover:border-white/70 shadow-lg'
                      }`}
                    >
                      {/* Dedicated Role Background Photo (Softened Weight) */}
                      <img
                        src={item.bgImage}
                        alt={item.title}
                        className="absolute inset-0 w-full h-full object-cover object-[center_22%] opacity-85 group-hover:opacity-95 transition-all duration-500 group-hover:scale-105 pointer-events-none"
                      />
                      {/* Gentle Light-Dark Bottom Gradient Scrim */}
                      <div
                        className={`absolute inset-0 transition-opacity duration-200 pointer-events-none ${
                          isSelected
                            ? 'bg-gradient-to-t from-emerald-950/65 via-slate-950/20 to-transparent'
                            : 'bg-gradient-to-t from-slate-950/65 via-slate-950/20 to-transparent group-hover:from-slate-950/50'
                        }`}
                      ></div>

                      <div className="flex items-start justify-between mb-3 relative z-10">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-md border border-white/40 backdrop-blur-sm ${item.iconBg}`}>
                          {React.cloneElement(item.icon as React.ReactElement, { className: 'w-6 h-6' })}
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-full bg-slate-950/55 backdrop-blur-sm text-white/95 border border-white/25">
                            {t(item.nativeTitleKey)}
                          </span>
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                            isSelected
                              ? 'bg-[#22C55E] text-white shadow-sm'
                              : 'border border-white/75 bg-slate-950/25'
                          }`}>
                            {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1 relative z-10">
                        <h3 className={`font-extrabold text-lg sm:text-xl drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)] ${isSelected ? 'text-emerald-300' : 'text-white'}`}>
                          {t(item.nativeTitleKey)}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-100/95 leading-snug line-clamp-2 drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]">
                          {t(item.descKey) || t(item.nativeTitleKey + '_desc') || item.tagline}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Section: Continue Button to Auth Choice Page */}
            <div className="pt-6 pb-2 space-y-2.5 max-w-lg w-full mx-auto">
              <button
                type="button"
                onClick={handleContinueToAuth}
                className="w-full btn-primary !py-4 !text-base font-bold shadow-xl flex items-center justify-center gap-2 cursor-pointer hover:brightness-105 active:scale-[0.98] transition-all"
              >
                <span>{t('continue_as')} {t(selectedRoleItem.nativeTitleKey)}</span>
                <ArrowRight className="w-5 h-5 stroke-[2]" aria-hidden="true" />
              </button>

              <p className="text-xs text-center text-slate-100 font-normal drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]">
                {t('active_language')}: <strong className="font-semibold text-white">{SUPPORTED_LANGUAGES.find(l => l.code === tempSelectedLang)?.nativeName}</strong> • {t('tap_back_to_change')}
              </p>
            </div>

          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* SCREEN 4: OTHER PAGE - LOGIN OR REGISTER BUTTONS         */}
      {/* (DISPLAYED AFTER ROLE SELECTION AS REQUESTED)            */}
      {/* ======================================================== */}
      {step === 'auth-choice' && (
        <div className="w-full min-h-screen flex flex-col justify-between p-4 sm:p-6 animate-fade-in relative overflow-hidden bg-slate-950">
          
          {/* Selected Role Background Image + Soft Light-Dark Overlay */}
          <div
            className="fixed inset-0 pointer-events-none z-0"
            style={{
              backgroundImage: `url('${selectedRoleItem.bgImage}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center 25%'
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/35 via-slate-950/20 to-slate-950/45"></div>
          </div>

          <div className="w-full max-w-xl sm:max-w-2xl mx-auto flex-1 flex flex-col justify-between py-3 sm:py-6 relative z-10">
            
            {/* Top Bar with Back Arrow to Role Selection */}
            <div>
              <div className="flex items-center space-x-3.5 mb-6 sm:mb-8">
                <button
                  type="button"
                  onClick={() => setStep('roles')}
                  aria-label={t('back')}
                  className="w-11 h-11 rounded-full bg-white/90 backdrop-blur-md border border-white/60 shadow-md flex items-center justify-center text-[#101828] hover:bg-white transition cursor-pointer shrink-0"
                  title={t('back')}
                >
                  <ArrowLeft className="w-5 h-5 stroke-[2]" aria-hidden="true" />
                </button>
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-emerald-900 bg-emerald-100/95 px-3 py-1 rounded-full border border-emerald-200 shadow-sm inline-block">
                    {t('step_account_access')}
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)] mt-1">
                    {t(selectedRoleItem.nativeTitleKey)} {t('portal')}
                  </h1>
                </div>
              </div>

              {/* Transparent Glass Hero Card for Selected Role */}
              <div className="bg-slate-950/35 backdrop-blur-md rounded-3xl p-8 sm:p-10 border border-white/25 shadow-2xl text-center space-y-6 text-white">
                <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-3xl flex items-center justify-center mx-auto shadow-lg border border-white/40 ${selectedRoleItem.iconBg}`}>
                  {React.cloneElement(selectedRoleItem.icon as React.ReactElement, { className: 'w-10 h-10 sm:w-12 sm:h-12' })}
                </div>

                <div className="space-y-2">
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white drop-shadow-sm">
                    {t('welcome_user')}, {t(selectedRoleItem.nativeTitleKey)}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-md mx-auto">
                    {t(selectedRoleItem.descKey) || t(selectedRoleItem.nativeTitleKey + '_desc') || selectedRoleItem.tagline}
                  </p>
                </div>

                <div className="bg-white/10 border border-white/20 rounded-2xl p-3.5 text-xs sm:text-sm text-slate-100 flex items-center justify-center gap-2.5 backdrop-blur-sm">
                  <ShieldCheck className="w-5 h-5 text-emerald-300 shrink-0" aria-hidden="true" />
                  <span>{t('verified_platform_secure')}</span>
                </div>

                {/* Primary Action: Login and Register Buttons */}
                <div className="space-y-3.5 pt-2">
                  <button
                    type="button"
                    onClick={() => handleLogin(selectedRole)}
                    className="w-full btn-primary !py-4 text-base font-bold rounded-full flex items-center justify-center gap-2.5 shadow-xl cursor-pointer hover:brightness-105 active:scale-[0.98] transition-all"
                  >
                    <LogIn className="w-5 h-5" aria-hidden="true" />
                    <span>{t('login')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRegister(selectedRole)}
                    className="w-full bg-white/15 hover:bg-white/25 border border-white/40 text-white !py-4 text-base font-bold rounded-full flex items-center justify-center gap-2.5 shadow-sm cursor-pointer active:scale-[0.98] transition-all backdrop-blur-sm"
                  >
                    <UserPlus className="w-5 h-5" aria-hidden="true" />
                    <span>{t('register')}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Section with Guest Visit (View Only) & Language */}
            <div className="pt-5 pb-2 text-center space-y-2.5">
              <button
                type="button"
                onClick={() => handleGuestVisit(selectedRole)}
                className="btn-text text-sm font-bold text-emerald-300 hover:text-emerald-200 hover:underline flex items-center justify-center gap-2 mx-auto py-1.5 cursor-pointer drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]"
              >
                <span>{t('continue_to_dashboard_guest')} (View Only)</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <p className="text-xs text-slate-200 font-medium drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]">
                {t('active_language')}: <strong className="text-white">{SUPPORTED_LANGUAGES.find(l => l.code === tempSelectedLang)?.nativeName}</strong>
              </p>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default SplashAndLanguageFlow;
