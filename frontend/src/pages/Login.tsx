import React, { useState } from 'react';
import { useNavigate, useSearchParams, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { UserRole } from '../types';
import { fetchAuthWithRetry } from '../utils/authFetch';
import { getRoleBgImage } from '../utils/roleMedia';
import { AgriSmartLeafIcon } from '../components/AgriSmartLogo';
import {
  LogIn,
  AlertCircle,
  Phone,
  Lock,
  Clock,
  XCircle,
  Eye,
  EyeOff,
  PhoneCall,
  X,
  MessageCircle
} from 'lucide-react';

const Login: React.FC = () => {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const regWaDelivery = (location.state as any)?.whatsappDelivery || null;

  const roleParam = (searchParams.get('role') as UserRole | null) || (localStorage.getItem('agrismart_selected_role') as UserRole | null);
  const roleBgImage = getRoleBgImage(roleParam);
  const pendingParam = searchParams.get('pending');
  const phoneParam = searchParams.get('phone');
  const waConnectParam = searchParams.get('wa');

  const [phone, setPhone] = useState(phoneParam || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [pendingNotice, setPendingNotice] = useState(pendingParam === 'true');
  const [rejectionNotice, setRejectionNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // District Collector / District Admin Forgot Password Modal
  const [showForgotModal, setShowForgotModal] = useState(false);

  const getRoleTitle = (r: UserRole) => {
    switch (r) {
      case 'FARMER': return `👨‍🌾 ${t('farmer')}`;
      case 'CONSUMER': return `🛒 ${t('consumer')}`;
      case 'AGRI_SHOP': return `🏪 ${t('agri_shop')}`;
      case 'EQUIPMENT_PROVIDER': return `🚜 ${t('equipment_provider')}`;
      case 'SERVICE_PROVIDER': return `🛠️ ${t('service_provider')}`;
      case 'DELIVERY_PARTNER': return `🚚 ${t('delivery_partner')}`;
      case 'AQUACULTURE_PROVIDER':
      case 'AQUACULTURE': return `🐟 ${t('aquaculture')}`;
      default: return r;
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setPendingNotice(false);
    setRejectionNotice(null);

    if (!phone.trim() || !password.trim()) {
      setError('Please enter both your Phone Number and Password.');
      return;
    }

    setLoading(true);

    try {
      const activeRole = roleParam || localStorage.getItem('agrismart_selected_role') || undefined;
      const { res, data } = await fetchAuthWithRetry('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phone.trim(), password, selectedRole: activeRole })
      });

      if (!data) {
        if (res.status === 400 || res.status === 401 || res.status === 403) {
          setError('Invalid phone number or password. Please check your details and try again.');
        } else {
          setError('Server is starting up or temporarily busy. Please wait a few seconds and click Login again.');
        }
        return;
      }

      if (!res.ok || !data.success) {
        if (data.verificationStatus === 'PENDING') {
          setPendingNotice(true);
        } else if (data.verificationStatus === 'REJECTED') {
          setRejectionNotice(data.rejectionReason || 'Document credentials unverified');
        }
        setError(data.message || 'Invalid phone number or password.');
        return;
      }

      login(data.token, data.user);

      if (data.user.role === 'FARMER') {
        navigate('/farmer-dashboard');
      } else if (data.user.role === 'CONSUMER') {
        navigate('/consumer-market');
      } else if (data.user.role === 'AGRI_SHOP') {
        navigate('/agri-shop-portal');
      } else if (data.user.role === 'EQUIPMENT_PROVIDER') {
        navigate('/equipment-provider-portal');
      } else if (data.user.role === 'SERVICE_PROVIDER') {
        navigate('/service-provider-portal');
      } else if (data.user.role === 'DELIVERY_PARTNER') {
        navigate('/delivery-partner-portal');
      } else if (data.user.role === 'AQUACULTURE_PROVIDER' || data.user.role === 'AQUACULTURE') {
        navigate('/aquaculture');
      } else {
        navigate('/my-requests');
      }
    } catch (err: any) {
      const rawMsg = String(err?.message || '');
      const isJsonOrNet = /json|unexpected end|failed to fetch|network/i.test(rawMsg);
      setError(
        isJsonOrNet
          ? 'Unable to reach server right now. Please check your connection or try again in a few seconds.'
          : rawMsg || 'Invalid credentials or server unavailable'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] w-full py-12 pb-16 -mb-6 px-4 bg-slate-900 overflow-hidden font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Role-Specific Background Image + Soft Light-Dark Overlay */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <img
          src={roleBgImage}
          alt={roleParam || 'AgriSmart'}
          className="w-full h-full object-cover object-[center_25%] opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/30 via-slate-950/15 to-slate-950/40"></div>
      </div>

      <div className="relative z-10 max-w-md mx-auto">
      <div className="bg-slate-950/35 backdrop-blur-md rounded-3xl shadow-2xl border border-white/25 overflow-hidden p-6 sm:p-8 text-white">
        
        {/* Header - Transparent Glass Theme */}
        <div className="text-center space-y-1.5 pb-6">
          <div className="w-12 h-12 rounded-2xl bg-white/95 border border-white/70 flex items-center justify-center mx-auto mb-3 shadow-md p-1.5">
            <AgriSmartLeafIcon size={34} />
          </div>
          <h1 className="text-2xl font-bold text-white drop-shadow-sm">{t('welcome_back')}</h1>
          <p className="text-xs text-slate-200">{t('login')} — AgriSmart <span className="text-[#60A5FA] font-bold">2.0</span></p>
        </div>

        <form noValidate onSubmit={handleLogin} className="space-y-4">
          
          {roleParam && (
            <div className="bg-emerald-500/20 border border-emerald-300/35 text-emerald-100 px-4 py-2 rounded-xl text-xs font-semibold text-center backdrop-blur-sm">
              {t('continue_as')} <span className="font-bold text-white">{getRoleTitle(roleParam)}</span>
            </div>
          )}

          {pendingNotice && (
            <div className="bg-amber-950/60 border border-amber-400/40 text-amber-100 p-4 rounded-2xl text-xs space-y-2 shadow-sm backdrop-blur-sm">
              <div className="font-bold flex items-center space-x-1.5 text-sm text-amber-300">
                <Clock className="w-4 h-4 animate-spin text-amber-400" />
                <span>Registration Pending Admin Approval</span>
              </div>
              <p className="text-[11px] leading-relaxed text-amber-100/90">
                Your account registration, role services, and WhatsApp welcome have been submitted for Admin review. You will receive updates on your registered WhatsApp number and can log in once approved.
              </p>
              {regWaDelivery && (
                <div
                  className={`p-2 rounded-xl border text-[11px] leading-snug ${
                    regWaDelivery.delivered
                      ? 'bg-emerald-950/60 border-emerald-400/40 text-emerald-200'
                      : 'bg-rose-950/60 border-rose-400/40 text-rose-200'
                  }`}
                >
                  <strong>WhatsApp Status ({regWaDelivery.provider || 'unknown'} • {regWaDelivery.status || 'UNKNOWN'}):</strong>{' '}
                  {regWaDelivery.delivered
                    ? `Dispatched to ${regWaDelivery.to || phone}.`
                    : regWaDelivery.errorDetail ||
                      (regWaDelivery.provider === 'sandbox_preview'
                        ? 'Render server is in Preview Mode (WHATSAPP_TOKEN or WHATSAPP_PHONE_NUMBER_ID not set on Render).'
                        : 'Message could not be delivered yet.')}
                </div>
              )}
              {waConnectParam && (
                <a
                  href={waConnectParam}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3 py-1.5 rounded-xl text-[11px] transition shadow"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Connect on WhatsApp (Send HLO)</span>
                </a>
              )}
            </div>
          )}

          {rejectionNotice && (
            <div className="bg-red-950/60 border border-red-400/40 text-red-100 p-4 rounded-2xl text-xs space-y-1.5 shadow-sm backdrop-blur-sm">
              <div className="font-bold flex items-center space-x-1.5 text-sm text-red-300">
                <XCircle className="w-4 h-4 text-red-400" />
                <span>Account Registration Rejected</span>
              </div>
              <p className="font-bold text-xs text-white">
                Admin Reason: <span className="underline">{rejectionNotice}</span>
              </p>
              <p className="text-[11px] text-red-200 leading-relaxed pt-0.5">
                Please re-register with valid document credentials or contact District Support.
              </p>
            </div>
          )}

          {error && !pendingNotice && !rejectionNotice && (
            <div className="bg-red-950/60 border border-red-400/40 text-red-100 px-4 py-3 rounded-xl text-xs flex items-center space-x-2 backdrop-blur-sm">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-300" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-100 mb-1 drop-shadow-sm">{t('phone_number')}</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-200 absolute left-3.5 top-3.5" />
              <input
                type="tel"
                required
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder={t('phone_placeholder')}
                className="glass-field w-full bg-white/15 border border-white/30 rounded-xl pl-10 pr-3 py-2.5 text-sm text-white placeholder-slate-200/75 focus:bg-white/20 focus:outline-none focus:ring-2 focus:ring-[#22C55E] focus:border-[#22C55E] backdrop-blur-sm transition"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-semibold text-slate-100 drop-shadow-sm">{t('password')}</label>
              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                className="text-[11px] text-emerald-300 font-semibold hover:underline cursor-pointer"
              >
                {t('forgot_password')}
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-200 absolute left-3.5 top-3.5" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder={t('password_placeholder')}
                className="glass-field w-full bg-white/15 border border-white/30 rounded-xl pl-10 pr-10 py-2.5 text-sm text-white placeholder-slate-200/75 focus:bg-white/20 focus:outline-none focus:ring-2 focus:ring-[#22C55E] focus:border-[#22C55E] backdrop-blur-sm transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3 text-slate-200 hover:text-emerald-300 transition focus:outline-none cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary !py-3 text-sm cursor-pointer shadow-lg font-semibold"
            >
              {loading ? (
                <span>{t('loading')}</span>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>{t('sign_in')}</span>
                </>
              )}
            </button>
          </div>

          <p className="text-xs text-center text-slate-200 pt-4">
            {t('dont_have_account')}{' '}
            <Link
              to={roleParam ? `/register?role=${roleParam}` : '/register'}
              className="font-bold text-emerald-300 hover:text-emerald-200 hover:underline"
            >
              {t('sign_up')}
            </Link>
          </p>

        </form>
      </div>

      {/* Toll-Free Helpline Password Reset Assistance Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl relative border border-[#E2E8F0] text-[#101828]">
            <button
              onClick={() => setShowForgotModal(false)}
              className="absolute top-4 right-4 text-[#64748B] hover:text-[#101828] p-2 rounded-full hover:bg-slate-100 transition cursor-pointer"
              title={t('cancel')}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-[#16A34A] flex items-center justify-center mx-auto shadow-sm">
                <PhoneCall className="w-8 h-8" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                24/7 Toll-Free Support
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-[#101828]">
                Toll-Free Support Helpline
              </h2>
              <p className="text-xs text-[#64748B] leading-relaxed">
                For password reset assistance and account verification, please call our <strong>24/7 Toll-Free Helpline</strong>.
              </p>
            </div>

            {/* Official Toll-Free Contact Box */}
            <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-4 space-y-2.5 text-center">
              <span className="text-[11px] font-bold text-[#16A34A] uppercase tracking-wider block">
                Toll-Free Number
              </span>
              <a
                href="tel:18001801551"
                className="text-2xl font-black text-[#101828] hover:text-[#16A34A] transition flex items-center justify-center gap-2"
              >
                <PhoneCall className="w-6 h-6 text-[#16A34A] animate-bounce" />
                <span>1800-180-1551</span>
              </a>
              <p className="text-[11px] text-[#64748B]">
                Call with your registered mobile number for instant password reset assistance.
              </p>
            </div>

            <div className="pt-2 space-y-2">
              <a
                href="tel:18001801551"
                className="w-full btn-primary !py-3.5 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Call Toll-Free (1800-180-1551)</span>
              </a>

              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="w-full btn-secondary !py-2.5 text-xs font-bold cursor-pointer"
              >
                {t('back')}
              </button>
            </div>
          </div>
        </div>
      )}

      </div>
    </div>
  );
};

export default Login;
