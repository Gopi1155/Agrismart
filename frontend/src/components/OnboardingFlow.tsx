import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage, SUPPORTED_LANGUAGES, LanguageCode } from '../context/LanguageContext';
import { UserRole } from '../types';
import { getRoleBgImage } from '../utils/roleMedia';
import { AgriSmartLogo } from './AgriSmartLogo';
import { Globe, ArrowRight, CheckCircle2, UserCheck, Shield, ChevronRight } from 'lucide-react';

interface OnboardingFlowProps {
  onComplete?: () => void;
}

const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ onComplete }) => {
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();

  // Step 1: Splash (2 sec) -> Step 2: Language -> Step 3: Role -> Step 4: Auth Choice (Register / Login)
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedRole, setSelectedRole] = useState<UserRole>('FARMER');

  useEffect(() => {
    // 2-Second Animated Logo Splash Timer
    if (step === 1) {
      const timer = setTimeout(() => {
        setStep(2); // Automatically advance to Language Selection after 2 seconds
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [step]);

  const handleLanguageSelect = (code: LanguageCode) => {
    setLanguage(code);
    setStep(3); // Advance to Role selection
  };

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setStep(4); // Advance to Register / Login option
  };

  const handleActionRegister = () => {
    if (onComplete) onComplete();
    navigate(`/register?role=${selectedRole}&lang=${language}`);
  };

  const handleActionLogin = () => {
    if (onComplete) onComplete();
    navigate(`/login?role=${selectedRole}&lang=${language}`);
  };

  const handleActionGuest = () => {
    if (onComplete) onComplete();
    navigate('/');
  };

  const bgImageUrl =
    step === 1
      ? '/splash-bg.png'
      : step === 2
      ? '/language-bg.jpg'
      : step === 4
      ? getRoleBgImage(selectedRole)
      : '/roles-bg.jpg?v=2';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900 text-white p-4 overflow-y-auto">
      {/* Subtle Background Image Layer (Reduced Visual Weight on Roles) */}
      <div
        className={`fixed inset-0 pointer-events-none ${step === 3 ? 'opacity-40 blur-[1px] scale-105' : 'opacity-85'}`}
        style={{
          backgroundImage: `url('${bgImageUrl}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      />
      {/* Light Dark Overlay & Subtle Pattern for Crisp Contrast */}
      <div className="fixed inset-0 bg-gradient-to-b from-slate-950/25 via-transparent to-slate-950/35 pointer-events-none"></div>
      <div className="fixed inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none"></div>

      <div className="max-w-xl w-full mx-auto relative z-10">

        {/* STEP 1: 2-Second Logo Splash Screen */}
        {step === 1 && (
          <div className="text-center space-y-6 animate-fade-in py-12">
            <div className="inline-block bg-white/95 backdrop-blur-md px-9 py-7 rounded-3xl shadow-2xl border border-white/80 animate-float-slow">
              <AgriSmartLogo size={72} theme="light" showTagline />
            </div>

            {/* 2-Second Progress Bar */}
            <div className="w-48 h-1.5 bg-agri-900/60 rounded-full mx-auto overflow-hidden border border-agri-600">
              <div className="h-full bg-amber-400 animate-[pulse_1s_infinite] w-full transition-all duration-2000"></div>
            </div>

            <p className="text-[11px] text-green-200 font-semibold tracking-wider uppercase">
              Central Service Coordination Layer Loading...
            </p>
          </div>
        )}

        {/* STEP 2: Language Selection Screen */}
        {step === 2 && (
          <div className="bg-white text-gray-900 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 border border-agri-100 animate-fade-in">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-agri-50 text-agri-700 rounded-2xl flex items-center justify-center mx-auto text-2xl">
                <Globe className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black text-gray-900">
                Select Your Language / భాషను ఎంచుకోండి
              </h2>
              <p className="text-xs text-gray-500 font-medium">
                Choose your preferred language for AgriSmart platform & support
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {SUPPORTED_LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => handleLanguageSelect(lang.code)}
                  className={`p-4 rounded-2xl border text-center transition flex flex-col items-center justify-center space-y-1 hover:border-agri-500 hover:shadow-md ${
                    language === lang.code
                      ? 'bg-agri-50 border-agri-500 ring-2 ring-agri-500/20'
                      : 'bg-agri-bg border-agri-200'
                  }`}
                >
                  <span className="text-2xl">{lang.flag}</span>
                  <span className="font-black text-sm text-gray-900">{lang.nativeName}</span>
                  <span className="text-[10px] text-gray-500 font-semibold">{lang.name}</span>
                </button>
              ))}
            </div>

            <button
              onClick={() => setStep(3)}
              className="w-full bg-agri-700 hover:bg-agri-800 text-white font-extrabold py-3 rounded-xl text-xs flex items-center justify-center space-x-2 transition shadow"
            >
              <span>{t('continue') || 'Continue to Role Selection'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STEP 3: Role Selection Screen */}
        {step === 3 && (
          <div className="bg-white text-gray-900 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 border border-agri-100 animate-fade-in">
            
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">
                  Step 2 of 3
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-gray-900 mt-1">
                  {t('select_role')}
                </h2>
              </div>
              <button
                onClick={() => setStep(2)}
                className="text-xs font-bold text-agri-700 hover:underline flex items-center space-x-1"
              >
                <Globe className="w-3.5 h-3.5" />
                <span className="uppercase">{language}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1 custom-scrollbar">
              {[
                { id: 'FARMER', title: t('farmer'), icon: '👨‍🌾', desc: t('farmer_desc') },
                { id: 'CONSUMER', title: t('consumer'), icon: '🛒', desc: t('consumer_desc') },
                { id: 'AGRI_SHOP', title: t('agri_shop'), icon: '🏪', desc: t('agri_shop_desc') },
                { id: 'EQUIPMENT_PROVIDER', title: t('equipment_provider'), icon: '🚜', desc: t('equipment_desc') },
                { id: 'SERVICE_PROVIDER', title: t('service_provider'), icon: '🛠️', desc: t('service_desc') },
                { id: 'DELIVERY_PARTNER', title: t('delivery_partner'), icon: '🚚', desc: t('delivery_desc') },
                { id: 'AQUACULTURE_PROVIDER', title: t('aquaculture'), icon: '🐟', desc: t('aquaculture_desc') }
              ].map((r) => (
                <button
                  key={r.id}
                  onClick={() => handleRoleSelect(r.id as UserRole)}
                  className={`group relative overflow-hidden p-3.5 rounded-2xl border text-left transition flex items-start space-x-3 min-h-[96px] ${
                    selectedRole === r.id
                      ? 'border-[#22C55E]/90 ring-1 ring-[#22C55E]/40 shadow-lg'
                      : 'border-white/25 hover:border-white/65 shadow-sm'
                  }`}
                >
                  <img
                    src={getRoleBgImage(r.id)}
                    alt={r.title}
                    className="absolute inset-0 w-full h-full object-cover object-[center_22%] transition-transform duration-500 group-hover:scale-105 pointer-events-none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/20 to-transparent pointer-events-none"></div>
                  <span className="text-2xl shrink-0 relative z-10 drop-shadow">{r.icon}</span>
                  <div className="relative z-10">
                    <h4 className="font-bold text-sm text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]">{r.title}</h4>
                    <p className="text-[11px] text-slate-100/95 leading-tight mt-0.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]">{r.desc}</p>
                  </div>
                </button>
              ))}
            </div>

          </div>
        )}

        {/* STEP 4: Register / Login Choice Screen */}
        {step === 4 && (
          <div className="bg-white text-gray-900 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 border border-agri-100 animate-fade-in text-center">
            
            <div className="w-16 h-16 bg-amber-100 text-amber-800 rounded-3xl flex items-center justify-center mx-auto text-3xl shadow-inner">
              {selectedRole === 'FARMER' && '👨🌾'}
              {selectedRole === 'CONSUMER' && '🛒'}
              {selectedRole === 'AGRI_SHOP' && '🏪'}
              {selectedRole === 'EQUIPMENT_PROVIDER' && '🚜'}
              {selectedRole === 'SERVICE_PROVIDER' && '🛠️'}
              {selectedRole === 'DELIVERY_PARTNER' && '🚚'}
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-extrabold uppercase bg-agri-100 text-agri-800 px-3 py-1 rounded-full">
                Selected Role: {t(selectedRole.toLowerCase())}
              </span>
              <h2 className="text-2xl font-black text-gray-900 mt-2">
                How would you like to proceed?
              </h2>
              <p className="text-xs text-gray-500">
                Register a new {selectedRole.replace('_', ' ')} account or login with existing phone number.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 pt-2">
              <button
                onClick={handleActionRegister}
                className="w-full bg-agri-700 hover:bg-agri-800 text-white font-extrabold py-3.5 rounded-2xl text-sm shadow-lg transition flex items-center justify-center space-x-2"
              >
                <span>{t('register')}</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                onClick={handleActionLogin}
                className="w-full bg-amber-400 hover:bg-amber-500 text-gray-950 font-extrabold py-3.5 rounded-2xl text-sm shadow transition flex items-center justify-center space-x-2"
              >
                <span>{t('login')}</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                onClick={handleActionGuest}
                className="w-full bg-agri-bg hover:bg-agri-100 text-gray-700 font-bold py-3 rounded-xl text-xs border border-agri-200 transition"
              >
                {t('continue_as_guest')}
              </button>
            </div>

            <div className="pt-2 border-t border-gray-100 flex justify-between items-center text-xs">
              <button onClick={() => setStep(3)} className="text-gray-500 hover:underline">
                ← Change Role
              </button>
              <button onClick={() => setStep(2)} className="text-gray-500 hover:underline">
                🌐 Change Language ({language.toUpperCase()})
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};

export default OnboardingFlow;
