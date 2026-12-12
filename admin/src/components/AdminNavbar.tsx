import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Shield, Users, ClipboardList, PhoneCall, History, LogOut, Crown, Star, MapPin, Globe, ChevronDown, Menu, X } from 'lucide-react';
import { applyDistrictAdminTranslation } from './AdminRouteLanguageSync';

const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', flag: '🇮🇳' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', flag: '🇮🇳' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', flag: '🇮🇳' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', flag: '🇮🇳' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', flag: '🇮🇳' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', flag: '🇮🇳' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', flag: '🇮🇳' },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ిଆ', flag: '🇮🇳' },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া', flag: '🇮🇳' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', flag: '🇮🇳' }
];

const AdminNavbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<any>(null);
  const [districtAdminLang, setDistrictAdminLang] = useState<string>(() => {
    return localStorage.getItem('agrismart_district_admin_lang') || 'en';
  });
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem('agrismart_user');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        setUser(parsed);
        if (parsed.preferredLanguage && !localStorage.getItem('agrismart_district_admin_lang')) {
          setDistrictAdminLang(parsed.preferredLanguage);
        }
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const handleDistrictLangChange = (code: string) => {
    setDistrictAdminLang(code);
    localStorage.setItem('agrismart_district_admin_lang', code);
    setIsLangDropdownOpen(false);
    applyDistrictAdminTranslation(code, true);

    const token = localStorage.getItem('agrismart_token');
    if (token) {
      fetch('/api/auth/language', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ language: code })
      }).catch(e => console.warn(e));
    }
  };

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const activeLangObj = SUPPORTED_LANGUAGES.find(l => l.code === districtAdminLang) || SUPPORTED_LANGUAGES[0];

  const handleLogout = () => {
    localStorage.removeItem('agrismart_token');
    localStorage.removeItem('agrismart_user');
    navigate('/login');
  };

  const navItems = [
    { to: '/', label: 'Dashboard', icon: Shield, colorClass: 'text-amber-400', highlight: false },
    { to: '/users', label: 'User Governance', icon: Users, colorClass: 'text-emerald-400', highlight: false },
    { to: '/requests', label: 'Request Console', icon: ClipboardList, colorClass: 'text-amber-400', highlight: true },
    ...(isSuperAdmin
      ? [
          { to: '/district-admins', label: 'District Admins', icon: Crown, colorClass: 'text-amber-400', highlight: true },
          { to: '/districts', label: 'District Hotlines', icon: PhoneCall, colorClass: 'text-amber-400', highlight: false },
          { to: '/audit-logs', label: 'Audit Logs', icon: History, colorClass: 'text-blue-400', highlight: false }
        ]
      : [])
  ];

  return (
    <nav className="bg-slate-900/95 backdrop-blur-xl border-b border-slate-800 text-white sticky top-0 z-40 shadow-2xl transition-all font-['Plus_Jakarta_Sans',sans-serif]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Top Utility Row: Brand & Role on Left, Language & Exit on Right */}
        <div className="flex justify-between items-center gap-3 py-3">
          <Link to="/" className="flex items-center gap-3 min-w-0 group">
            <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center text-xl font-black shadow-lg shrink-0 group-hover:scale-105 transition-transform duration-300 ${
              isSuperAdmin ? 'bg-gradient-to-tr from-amber-500 to-amber-600 text-slate-950' : 'bg-gradient-to-tr from-emerald-500 to-emerald-600 text-slate-950'
            }`}>
              {isSuperAdmin ? '👑' : '⭐'}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-base sm:text-lg font-black tracking-tight text-white whitespace-nowrap">
                  AGRISMART ADMIN
                </span>
                {isSuperAdmin ? (
                  <span className="text-[10px] bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black px-2.5 py-0.5 rounded-full uppercase inline-flex items-center gap-1 shadow-sm whitespace-nowrap shrink-0">
                    <Crown className="w-3 h-3 fill-slate-950" />
                    <span>Super Admin</span>
                  </span>
                ) : (
                  <span className="text-[10px] bg-gradient-to-r from-emerald-500 to-emerald-600 text-slate-950 font-black px-2.5 py-0.5 rounded-full uppercase inline-flex items-center gap-1 shadow-sm whitespace-nowrap shrink-0">
                    <Star className="w-3 h-3 fill-slate-950" />
                    <span>Service Provider Lead</span>
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 font-semibold truncate">
                {isSuperAdmin ? (
                  <span className="text-amber-400">🌐 All India Platform Oversight (28 States &amp; 8 UTs)</span>
                ) : (
                  <span className="text-emerald-400 inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-emerald-400 inline shrink-0" />
                    <span>Territory Jurisdiction: {user?.district || 'Guntur'} District</span>
                  </span>
                )}
              </p>
            </div>
          </Link>

          {/* Right Controls: Language + Exit Admin + Mobile Menu */}
          <div className="flex items-center gap-2 shrink-0 text-xs font-black">
            {isSuperAdmin ? (
              <div
                className="hidden sm:flex bg-slate-800/80 border border-slate-700/80 px-3 py-2 rounded-xl items-center gap-2 text-xs font-bold text-slate-300 shadow-sm whitespace-nowrap"
                title="Super Admin Standard System Operating Language: English"
              >
                <span className="text-sm">🇬🇧</span>
                <span className="font-extrabold text-white">English</span>
                <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 font-black px-1.5 py-0.5 rounded uppercase tracking-wider">
                  Standard
                </span>
              </div>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                  className="bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/50 px-3 py-2 rounded-xl flex items-center gap-1.5 transition text-xs font-black shadow-sm text-emerald-300 whitespace-nowrap"
                  title="Choose District Admin Language"
                >
                  <Globe className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-sm">{activeLangObj.flag}</span>
                  <span className="text-emerald-300 font-black hidden sm:inline">{activeLangObj.nativeName}</span>
                  <ChevronDown className="w-3 h-3 text-emerald-400" />
                </button>

                {isLangDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-60 max-h-80 overflow-y-auto bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl z-50 p-2 space-y-1">
                    <div className="px-2.5 py-1.5 text-[10px] uppercase font-black tracking-wider text-slate-400 border-b border-slate-800 flex items-center justify-between">
                      <span>🇮🇳 District Language</span>
                      <span className="text-emerald-400 font-mono text-[9px]">Live Translate</span>
                    </div>
                    {SUPPORTED_LANGUAGES.map(lang => (
                      <button
                        key={lang.code}
                        onClick={() => handleDistrictLangChange(lang.code)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs transition ${
                          districtAdminLang === lang.code
                            ? 'bg-emerald-500/20 text-emerald-300 font-black'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5">
                          <span className="text-sm">{lang.flag}</span>
                          <div>
                            <div className="font-bold text-white">{lang.nativeName}</div>
                            <div className="text-[10px] text-slate-400">{lang.name}</div>
                          </div>
                        </div>
                        {districtAdminLang === lang.code && (
                          <span className="text-[10px] bg-emerald-500 text-slate-950 font-black px-1.5 py-0.5 rounded-full">✓</span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <button
              onClick={handleLogout}
              className="hidden sm:inline-flex bg-rose-950/80 hover:bg-rose-900 border border-rose-700/60 text-rose-200 px-3.5 py-2 rounded-xl items-center gap-1.5 transition font-black shadow whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-rose-400" />
              <span>Exit Admin</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 transition"
              aria-label="Toggle admin navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Desktop Secondary Navigation Strip: Single-line clean tabs, never overflows */}
        <div className="hidden md:flex items-center gap-2 py-2.5 border-t border-slate-800/80 overflow-x-auto text-xs font-black">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition whitespace-nowrap shrink-0 border ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                    : item.highlight
                    ? 'bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/30 text-amber-300'
                    : 'bg-slate-800/70 hover:bg-slate-800 border-slate-700/80 text-slate-200 hover:text-amber-300'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-slate-950' : item.colorClass}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Mobile Collapsible Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-3 border-t border-slate-800 space-y-2 text-xs font-black">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`px-3.5 py-2.5 rounded-xl flex items-center gap-2 border transition ${
                      isActive
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-slate-950' : item.colorClass}`} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
            <button
              onClick={handleLogout}
              className="w-full bg-rose-950/80 hover:bg-rose-900 border border-rose-700/60 text-rose-200 px-3.5 py-2.5 rounded-xl flex items-center justify-center gap-2 font-black"
            >
              <LogOut className="w-4 h-4 text-rose-400" />
              <span>Exit Admin</span>
            </button>
          </div>
        )}

      </div>
    </nav>
  );
};

export default AdminNavbar;
