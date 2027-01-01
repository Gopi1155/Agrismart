import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage, SUPPORTED_LANGUAGES, LanguageCode } from '../context/LanguageContext';
import { Home, LayoutDashboard, PhoneCall, User as UserIcon, LogOut, Menu, X, Globe, ClipboardList } from 'lucide-react';
import DistrictSupportWidget from './DistrictSupportWidget';
import { AgriSmartLogo } from './AgriSmartLogo';

const Navbar: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const getRolePortalInfo = (r?: string) => {
    switch (r) {
      case 'FARMER': return { title: `👨‍🌾 ${t('farmer')} ${t('dashboard')}`, path: '/farmer-dashboard' };
      case 'CONSUMER': return { title: `🛒 ${t('consumer')} ${t('portal')}`, path: '/consumer-market' };
      case 'AGRI_SHOP': return { title: `🏪 ${t('agri_shop')} ${t('portal')}`, path: '/agri-shop-portal' };
      case 'EQUIPMENT_PROVIDER': return { title: `🚜 ${t('equipment_provider')} ${t('portal')}`, path: '/equipment-provider-portal' };
      case 'SERVICE_PROVIDER': return { title: `🛠️ ${t('service_provider')} ${t('portal')}`, path: '/service-provider-portal' };
      case 'DELIVERY_PARTNER': return { title: `🚚 ${t('delivery_partner')} ${t('portal')}`, path: '/delivery-partner-portal' };
      case 'AQUACULTURE_PROVIDER':
      case 'AQUACULTURE': return { title: `🐟 ${t('aquaculture')}`, path: '/aquaculture' };
      default: return { title: `👨‍🌾 ${t('farmer')} ${t('dashboard')}`, path: '/farmer-dashboard' };
    }
  };

  const location = useLocation();

  const getRoleFromPath = (path: string): string | null => {
    if (path.startsWith('/agri-shop')) return 'AGRI_SHOP';
    if (path.startsWith('/delivery-partner')) return 'DELIVERY_PARTNER';
    if (path.startsWith('/equipment-provider')) return 'EQUIPMENT_PROVIDER';
    if (path.startsWith('/service-provider')) return 'SERVICE_PROVIDER';
    if (path.startsWith('/consumer-market')) return 'CONSUMER';
    if (path.startsWith('/aquaculture')) return 'AQUACULTURE';
    if (path.startsWith('/farmer-dashboard')) return 'FARMER';
    return null;
  };

  const searchParams = new URLSearchParams(location.search);
  const queryRole = searchParams.get('role');
  const pathRole = getRoleFromPath(location.pathname) || queryRole;

  if (pathRole) {
    localStorage.setItem('agrismart_selected_role', pathRole);
    localStorage.setItem('agrismart_guest_role', pathRole);
  }

  const activeRole = pathRole || localStorage.getItem('agrismart_selected_role') || user?.role || 'FARMER';
  const rolePortal = getRolePortalInfo(activeRole);

  return (
    <>
      <nav className="bg-[#0B1220]/85 backdrop-blur-xl border-b border-white/10 text-[#F8FAFC] sticky top-0 z-40 shadow-[0_8px_32px_rgba(2,6,23,0.35)] transition-all">
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent pointer-events-none" />
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 sm:h-20">
            
            {/* Logo -> Redirects to Roles Selection Page */}
            <Link to="/roles" className="group transition-transform duration-300 hover:scale-[1.02]" title={t('home')}>
              <AgriSmartLogo layout="horizontal" size={30} theme="dark" showTagline />
            </Link>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center space-x-3">
              
              {/* Home Page -> Roles Selection Button */}
              <Link
                to="/roles"
                className="bg-white/5 hover:bg-white/10 border border-white/15 text-[#F8FAFC] hover:text-emerald-300 text-xs font-bold px-4 py-2.5 rounded-full flex items-center space-x-2 transition shadow-md hover:border-emerald-400/50 group backdrop-blur-md"
                title={t('home')}
              >
                <Home className="w-4 h-4 text-[#22C55E] group-hover:scale-110 transition-transform" />
                <span>{t('home')}</span>
              </Link>

              {/* Language Switcher Dropdown */}
              <div className="relative notranslate">
                <button
                  onClick={() => setLangMenuOpen(!langMenuOpen)}
                  className="bg-white/5 hover:bg-white/10 border border-white/15 hover:border-amber-400/40 text-amber-300 text-xs font-bold px-3.5 py-2.5 rounded-full flex items-center space-x-2 transition shadow-md backdrop-blur-md cursor-pointer"
                >
                  <Globe className="w-4 h-4 text-amber-400" />
                  <span className="uppercase tracking-wider">{language}</span>
                </button>

                {langMenuOpen && (
                  <div className="absolute right-0 mt-2 w-72 max-h-96 overflow-y-auto bg-[#0B1220]/95 backdrop-blur-xl text-[#F8FAFC] rounded-2xl shadow-2xl border border-white/15 p-2 space-y-1 z-50 custom-scrollbar animate-rise-in">
                    <div className="px-3 py-2 border-b border-white/10 text-[11px] font-bold text-amber-400 uppercase tracking-wider flex items-center justify-between">
                      <span>🇮🇳 All India Languages</span>
                      <span className="text-[10px] text-slate-400 font-normal">13 Supported</span>
                    </div>
                    {SUPPORTED_LANGUAGES.map(lang => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setLanguage(lang.code);
                          setLangMenuOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
                          language === lang.code ? 'bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-400/40' : 'hover:bg-white/10 text-slate-300 hover:text-white'
                        }`}
                      >
                        <div className="flex flex-col">
                          <span className="text-xs font-bold">{lang.flag} {lang.nativeName} <span className="text-[11px] font-normal text-slate-400">({lang.name})</span></span>
                          <span className="text-[9px] text-slate-400 font-normal">{lang.region}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono uppercase">{lang.code}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* District Support Hotline Button - Shown ONLY After Login */}
              {isAuthenticated && user && (
                <button
                  onClick={() => setSupportModalOpen(true)}
                  className="btn-amber text-xs !py-2.5 !px-4 !rounded-full shadow-lg shrink-0 cursor-pointer flex items-center space-x-2"
                  title={`${t('district_support')} - ${user.district || t('district_collector_helpline')}`}
                >
                  <PhoneCall className="w-4 h-4 animate-pulse fill-[#0F172A]" />
                  <span>{t('district_support')}</span>
                </button>
              )}

              {/* User Profile Controls - Always Visible on Upside */}
              {isAuthenticated && user ? (
                <div className="flex items-center space-x-2 bg-white/5 px-3.5 py-2 rounded-full border border-white/15 shadow-md backdrop-blur-md">
                  <div className="flex flex-col text-right">
                    <span className="text-xs font-bold text-[#F8FAFC]">{user.name}</span>
                    <span className="text-[9px] font-semibold text-emerald-400 uppercase tracking-wider">{user.district || 'Guntur'} Territory</span>
                  </div>
                  <div className="h-6 w-px bg-white/15 mx-1"></div>
                  <Link to="/my-requests" title="My AgriSmart Requests" className="p-2 hover:bg-white/10 rounded-full text-amber-400 transition">
                    <ClipboardList className="w-4 h-4" />
                  </Link>
                  <Link to={`/profile?role=${activeRole || 'FARMER'}`} title={t('profile')} className="p-2 hover:bg-white/10 rounded-full text-emerald-400 hover:text-white transition flex items-center space-x-1.5">
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt={user.name} className="w-5 h-5 rounded-full object-cover border border-emerald-400/60" />
                    ) : (
                      <UserIcon className="w-4 h-4" />
                    )}
                    <span className="text-xs font-bold">{t('profile')}</span>
                  </Link>
                  <button onClick={logout} title="Logout" className="p-2 hover:bg-rose-500/20 rounded-full text-rose-400 transition cursor-pointer">
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Link
                    to={`/login?role=${encodeURIComponent(activeRole)}`}
                    className="btn-primary !py-2.5 !px-5 text-xs"
                  >
                    {t('login')}
                  </Link>
                  <Link
                    to={`/register?role=${encodeURIComponent(activeRole)}`}
                    className="bg-white/5 hover:bg-white/15 border border-white/15 text-[#F8FAFC] text-xs font-bold px-4 py-2.5 rounded-full transition shadow-md backdrop-blur-md"
                  >
                    {t('register')}
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Controls */}
            <div className="flex items-center space-x-1.5 md:hidden">
              <Link to="/roles" className="p-2 bg-[#1E293B] text-[#F8FAFC] hover:text-[#16A34A] font-black rounded-xl text-xs flex items-center space-x-1 border border-[#334155]" title={t('home')}>
                <Home className="w-4 h-4 text-[#16A34A]" />
                <span>{t('home')}</span>
              </Link>

              {isAuthenticated && user && (
                <button
                  onClick={() => setSupportModalOpen(true)}
                  className="p-2 bg-[#F59E0B] text-[#101828] rounded-xl text-xs font-black shadow flex items-center"
                  title={t('district_support')}
                >
                  <PhoneCall className="w-4 h-4 fill-[#101828]" />
                </button>
              )}

              <button
                onClick={() => {
                  const codes: any[] = ['en', 'hi', 'te', 'ta', 'kn', 'ml', 'mr', 'bn', 'gu', 'pa', 'or', 'as', 'ur'];
                  const idx = codes.indexOf(language);
                  setLanguage(codes[(idx + 1) % codes.length]);
                }}
                className="notranslate p-2 bg-[#1E293B] text-[#F59E0B] font-black rounded-xl text-xs flex items-center space-x-1 border border-[#334155]"
              >
                <Globe className="w-4 h-4" />
                <span className="uppercase font-mono text-[10px]">{language}</span>
              </button>

              {isAuthenticated ? (
                <Link to={`/profile?role=${activeRole || 'FARMER'}`} className="p-2 bg-[#1E293B] text-[#16A34A] font-black rounded-xl text-xs flex items-center space-x-1 border border-[#334155]" title={t('profile')}>
                  <UserIcon className="w-4 h-4" />
                  <span>{t('profile')}</span>
                </Link>
              ) : (
                <Link to={`/login?role=${encodeURIComponent(activeRole)}`} className="px-2.5 py-2 bg-[#16A34A] text-white font-black rounded-xl text-xs">
                  {t('login')}
                </Link>
              )}

              {isAuthenticated && (
                <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-white bg-[#1E293B] rounded-xl border border-[#334155]">
                  {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              )}
            </div>

          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && isAuthenticated && (
          <div className="md:hidden bg-[#101828] border-t border-[#1E293B] px-4 pt-3 pb-5 space-y-3">
            <div className="pt-2 space-y-2">
              <div className="text-xs text-[#F59E0B] font-black uppercase tracking-wider">{user?.name} ({user?.role})</div>
              <Link to="/roles" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-bold text-[#F8FAFC] bg-[#1E293B]/70 p-2.5 rounded-xl flex items-center space-x-2">
                <Home className="w-4 h-4 text-[#16A34A]" />
                <span>{t('home')} ({t('choose_your_role')})</span>
              </Link>
              <Link to={getRolePortalInfo(activeRole).path} onClick={() => setMobileMenuOpen(false)} className="block text-sm font-black text-[#16A34A] bg-[#1E293B] p-3 rounded-2xl border border-[#16A34A]/30 flex items-center space-x-2">
                <LayoutDashboard className="w-4 h-4" />
                <span>{getRolePortalInfo(activeRole).title}</span>
              </Link>
              <Link to="/my-requests" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-bold text-[#F8FAFC] bg-[#1E293B]/70 p-2.5 rounded-xl">
                📋 My AgriSmart Requests
              </Link>
              <Link to={`/profile?role=${activeRole || 'FARMER'}`} onClick={() => setMobileMenuOpen(false)} className="block text-sm font-bold text-[#F8FAFC] bg-[#1E293B]/70 p-2.5 rounded-xl">
                👤 Profile & Documents
              </Link>
              <button onClick={() => { logout(); setMobileMenuOpen(false); }} className="block w-full text-left text-sm text-rose-400 font-extrabold bg-rose-950/40 p-2.5 rounded-xl border border-rose-800/40">
                🚪 Logout Account
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Support Hotline Modal (Authenticated User's Registered District Only) */}
      {isAuthenticated && user && supportModalOpen && (
        <DistrictSupportWidget
          district={user.district}
          role={user.role || activeRole || 'FARMER'}
          onClose={() => setSupportModalOpen(false)}
        />
      )}
    </>
  );
};

export default Navbar;
