import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  TrendingUp,
  FlaskConical,
  Sprout,
  Tractor,
  Wrench,
  Bug,
  Activity,
  QrCode,
  ShoppingCart,
  ClipboardList,
  User as UserIcon,
  HelpCircle,
  ShieldCheck,
  Store,
  Truck,
  Fish,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Landmark
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage, LanguageCode } from '../context/LanguageContext';

const SIDEBAR_EXTRA: Record<
  LanguageCode,
  { privacyPolicy: string; districtHubs: string; fishMandi: string; aeratorsEquip: string; pondServices: string }
> = {
  en: { privacyPolicy: 'Privacy & Policy', districtHubs: 'District Hubs', fishMandi: 'Fish & Mandi Rates', aeratorsEquip: 'Aerators & Equipment', pondServices: 'Pond & Lab Services' },
  te: { privacyPolicy: 'గోప్యత & విధానం', districtHubs: 'జిల్లా కేంద్రాలు', fishMandi: 'చేపలు & మండి ధరలు', aeratorsEquip: 'ఏరేటర్లు & యంత్రాలు', pondServices: 'చెరువు & ల్యాబ్ సేవలు' },
  hi: { privacyPolicy: 'गोपनीयता और नीति', districtHubs: 'जिला केंद्र', fishMandi: 'मछली और मंडी भाव', aeratorsEquip: 'एरेटर और उपकरण', pondServices: 'तालाब और लैब सेवाएँ' },
  ta: { privacyPolicy: 'தனியுரிமை & கொள்கை', districtHubs: 'மாவட்ட மையங்கள்', fishMandi: 'மீன் & மண்டி விலை', aeratorsEquip: 'ஏரேட்டர்கள் & கருவிகள்', pondServices: 'குளம் & ஆய்வக சேவைகள்' },
  kn: { privacyPolicy: 'ಗೌಪ್ಯತೆ ಮತ್ತು ನೀತಿ', districtHubs: 'ಜಿಲ್ಲಾ ಕೇಂದ್ರಗಳು', fishMandi: 'ಮೀನು ಮತ್ತು ಮಂಡಿ ದರ', aeratorsEquip: 'ಏರೇಟರ್‌ಗಳು ಮತ್ತು ಉಪಕರಣ', pondServices: 'ಕೊಳ ಮತ್ತು ಲ್ಯಾಬ್ ಸೇವೆಗಳು' },
  ml: { privacyPolicy: 'സ്വകാര്യത & നയം', districtHubs: 'ജില്ലാ ഹബ്ബുകൾ', fishMandi: 'മത്സ്യവും മണ്ടി വിലയും', aeratorsEquip: 'എയറേറ്ററുകൾ & യന്ത്രങ്ങൾ', pondServices: 'കുളം & ലാബ് സേവനങ്ങൾ' },
  mr: { privacyPolicy: 'गोपनीयता व धोरण', districtHubs: 'जिल्हा केंद्रे', fishMandi: 'मासे व मंडी भाव', aeratorsEquip: 'एअरेटर व यंत्रे', pondServices: 'तलाव व लॅब सेवा' },
  bn: { privacyPolicy: 'গোপনীয়তা ও নীতি', districtHubs: 'জেলা কেন্দ্র', fishMandi: 'মাছ ও মান্ডি দাম', aeratorsEquip: 'এয়ারেটর ও যন্ত্রপাতি', pondServices: 'পুকুর ও ল্যাব সেবা' },
  gu: { privacyPolicy: 'ગોપનીયતા અને નીતિ', districtHubs: 'જિલ્લા કેન્દ્રો', fishMandi: 'માછલી અને મંડી ભાવ', aeratorsEquip: 'એરેટર્સ અને સાધનો', pondServices: 'તળાવ અને લેબ સેવાઓ' },
  pa: { privacyPolicy: 'ਗੋਪਨੀਯਤਾ ਤੇ ਨੀਤੀ', districtHubs: 'ਜ਼ਿਲ੍ਹਾ ਕੇਂਦਰ', fishMandi: 'ਮੱਛੀ ਤੇ ਮੰਡੀ ਭਾਅ', aeratorsEquip: 'ਏਅਰੇਟਰ ਤੇ ਮਸ਼ੀਨਾਂ', pondServices: 'ਤਲਾਬ ਤੇ ਲੈਬ ਸੇਵਾਵਾਂ' },
  or: { privacyPolicy: 'ଗୋପନୀୟତା ଓ ନୀତି', districtHubs: 'ଜିଲ୍ଲା କେନ୍ଦ୍ର', fishMandi: 'ମାଛ ଓ ମଣ୍ଡି ଦର', aeratorsEquip: 'ଏରେଟର ଓ ଯନ୍ତ୍ରପାତି', pondServices: 'ପୋଖରୀ ଓ ଲ୍ୟାବ ସେବା' },
  as: { privacyPolicy: 'গোপনীয়তা আৰু নীতি', districtHubs: 'জিলা কেন্দ্ৰ', fishMandi: 'মাছ আৰু মণ্ডি দাম', aeratorsEquip: 'এয়াৰেটৰ আৰু যন্ত্ৰপাতি', pondServices: 'পুখুৰী আৰু লেব সেৱা' },
  ur: { privacyPolicy: 'رازداری اور پالیسی', districtHubs: 'ضلعی مراکز', fishMandi: 'مچھلی اور منڈی نرخ', aeratorsEquip: 'ایریٹرز اور آلات', pondServices: 'تالاب اور لیب خدمات' }
};

interface SidebarItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  section?: 'main' | 'bottom';
}

const HIDDEN_ROUTES = ['/', '/roles', '/login', '/register', '/privacy-policy', '/terms'];

const getRoleFromPath = (path: string): string | null => {
  if (path.startsWith('/agri-shop')) return 'AGRI_SHOP';
  if (path.startsWith('/delivery-partner')) return 'DELIVERY_PARTNER';
  if (path.startsWith('/equipment-provider')) return 'EQUIPMENT_PROVIDER';
  if (path.startsWith('/service-provider')) return 'SERVICE_PROVIDER';
  if (path.startsWith('/consumer-market')) return 'CONSUMER';
  if (path.startsWith('/aquaculture')) return 'AQUACULTURE_PROVIDER';
  if (path.startsWith('/farmer-dashboard')) return 'FARMER';
  return null;
};

const RoleSidebar: React.FC = () => {
  const { user, isAuthenticated, isGuest, guestRole } = useAuth();
  const { t, language } = useLanguage();
  const extra = SIDEBAR_EXTRA[language] || SIDEBAR_EXTRA.en;
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (HIDDEN_ROUTES.includes(location.pathname)) {
    return null;
  }

  if (!isAuthenticated && !isGuest) {
    return null;
  }

  const activeRole = String(
    user?.role ||
      getRoleFromPath(location.pathname) ||
      guestRole ||
      localStorage.getItem('agrismart_selected_role') ||
      'FARMER'
  ).toUpperCase();

  const buildItemsForRole = (role: string): SidebarItem[] => {
    const commonBottom: SidebarItem[] = [
      { to: '/my-requests', label: t('my_requests') || 'Requests & Orders', icon: ClipboardList, section: 'bottom' },
      { to: `/profile?role=${encodeURIComponent(role)}`, label: t('profile') || 'Account', icon: UserIcon, section: 'bottom' },
      { to: '/contact-us', label: t('contact_us') || 'Help & Support', icon: HelpCircle, section: 'bottom' },
      { to: '/privacy-policy', label: extra.privacyPolicy, icon: ShieldCheck, section: 'bottom' }
    ];

    switch (role) {
      case 'CONSUMER':
        return [
          { to: '/consumer-market', label: t('dashboard') || 'Dashboard', icon: LayoutDashboard, section: 'main' },
          { to: '/mandi-prices', label: t('mandi_prices') || 'Mandi Prices', icon: TrendingUp, section: 'main' },
          { to: '/cart', label: t('cart') || 'Cart', icon: ShoppingCart, section: 'main' },
          ...commonBottom
        ];
      case 'AGRI_SHOP':
        return [
          { to: '/agri-shop-portal', label: t('dashboard') || 'Dashboard', icon: Store, section: 'main' },
          { to: '/fertilizers', label: t('fertilizers') || 'Fertilizers Catalog', icon: FlaskConical, section: 'main' },
          { to: '/product-scanner', label: t('product_scanner') || 'Product Scanner', icon: QrCode, section: 'main' },
          { to: '/mandi-prices', label: t('mandi_prices') || 'Mandi Prices', icon: TrendingUp, section: 'main' },
          ...commonBottom
        ];
      case 'EQUIPMENT_PROVIDER':
        return [
          { to: '/equipment-provider-portal', label: t('dashboard') || 'Dashboard', icon: LayoutDashboard, section: 'main' },
          { to: '/equipment', label: t('equipment') || 'Equipment Fleet', icon: Tractor, section: 'main' },
          { to: '/services', label: t('services') || 'Farm Services', icon: Wrench, section: 'main' },
          { to: '/govt-schemes', label: 'Govt Subsidies & SMAM', icon: Landmark, section: 'main' },
          { to: '/mandi-prices', label: t('mandi_prices') || 'Mandi Prices', icon: TrendingUp, section: 'main' },
          ...commonBottom
        ];
      case 'SERVICE_PROVIDER':
        return [
          { to: '/service-provider-portal', label: t('dashboard') || 'Dashboard', icon: LayoutDashboard, section: 'main' },
          { to: '/services', label: t('services') || 'Services Catalog', icon: Wrench, section: 'main' },
          { to: '/govt-schemes', label: 'Drone & Govt Grants', icon: Landmark, section: 'main' },
          { to: '/disease-detection', label: t('disease_detect') || 'Disease Detection', icon: Bug, section: 'main' },
          { to: '/predictive-analytics', label: t('predictive_analytics') || 'Yield & Risk Forecast', icon: Activity, section: 'main' },
          ...commonBottom
        ];
      case 'DELIVERY_PARTNER':
        return [
          { to: '/delivery-partner-portal', label: t('dashboard') || 'Dashboard', icon: Truck, section: 'main' },
          { to: '/logistics-pooling', label: 'Shared Mandi Pools', icon: Truck, section: 'main' },
          { to: '/mandi-prices', label: extra.districtHubs, icon: TrendingUp, section: 'main' },
          ...commonBottom
        ];
      case 'AQUACULTURE':
      case 'AQUACULTURE_PROVIDER':
        return [
          { to: '/aquaculture', label: t('dashboard') || 'Dashboard', icon: Fish, section: 'main' },
          { to: '/mandi-prices', label: extra.fishMandi, icon: TrendingUp, section: 'main' },
          { to: '/logistics-pooling', label: 'Logistics Pooling', icon: Truck, section: 'main' },
          { to: '/govt-schemes', label: 'PMMSY & Aqua Subsidies', icon: Landmark, section: 'main' },
          { to: '/equipment', label: extra.aeratorsEquip, icon: Tractor, section: 'main' },
          { to: '/services', label: extra.pondServices, icon: Wrench, section: 'main' },
          { to: '/product-scanner', label: t('product_scanner') || 'Feed & Product Scan', icon: QrCode, section: 'main' },
          ...commonBottom
        ];
      case 'FARMER':
      default:
        return [
          { to: '/farmer-dashboard', label: t('dashboard') || 'Dashboard', icon: LayoutDashboard, section: 'main' },
          { to: '/mandi-prices', label: t('mandi_prices') || 'Mandi Prices', icon: TrendingUp, section: 'main' },
          { to: '/fertilizers', label: t('fertilizers') || 'Fertilizers', icon: FlaskConical, section: 'main' },
          { to: '/sell-crop', label: t('sell_crop') || 'Sell Harvest', icon: Sprout, section: 'main' },
          { to: '/logistics-pooling', label: 'Logistics Pooling', icon: Truck, section: 'main' },
          { to: '/govt-schemes', label: 'Govt Schemes & PMFBY', icon: Landmark, section: 'main' },
          { to: '/equipment', label: t('equipment') || 'Equipment', icon: Tractor, section: 'main' },
          { to: '/services', label: t('services') || 'Services', icon: Wrench, section: 'main' },
          { to: '/crop-recommendation', label: t('crop_recommendation') || 'Crop Suitability', icon: Sprout, section: 'main' },
          { to: '/disease-detection', label: t('disease_detect') || 'Disease Detection', icon: Bug, section: 'main' },
          { to: '/predictive-analytics', label: t('predictive_analytics') || 'Yield & Risk Forecast', icon: Activity, section: 'main' },
          { to: '/product-scanner', label: t('product_scanner') || 'Product Scanner', icon: QrCode, section: 'main' },
          { to: '/cart', label: t('cart') || 'Cart', icon: ShoppingCart, section: 'main' },
          ...commonBottom
        ];
    }
  };

  const items = buildItemsForRole(activeRole);
  const mainItems = items.filter((i) => i.section !== 'bottom');
  const bottomItems = items.filter((i) => i.section === 'bottom');

  const isRouteActive = (targetTo: string) => {
    const cleanTarget = targetTo.split('?')[0];
    return location.pathname === cleanTarget;
  };

  const renderLinks = (isMobile = false) => (
    <div className="flex flex-col h-full justify-between py-3 px-2.5 overflow-y-auto">
      <div className="space-y-0.5">
        {!collapsed && !isMobile && (
          <div className="flex items-center justify-between px-2.5 pb-2 mb-1 border-b border-[#E4EDE4]">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5F7265]">
              {t(activeRole === 'AQUACULTURE_PROVIDER' ? 'aquaculture' : activeRole.toLowerCase()) || activeRole.replace(/_/g, ' ')}
            </span>
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="p-1 rounded-lg text-[#6B7F71] hover:text-[#16A34A] hover:bg-emerald-50 transition cursor-pointer"
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </div>
        )}

        {collapsed && !isMobile && (
          <div className="flex justify-center pb-2 mb-1 border-b border-[#E4EDE4]">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              className="p-1.5 rounded-lg text-[#6B7F71] hover:text-[#16A34A] hover:bg-emerald-50 transition cursor-pointer"
              title="Expand sidebar"
              aria-label="Expand sidebar"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        {mainItems.map((item) => {
          const Icon = item.icon;
          const active = isRouteActive(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              title={collapsed && !isMobile ? item.label : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-colors ${
                active
                  ? 'bg-[#DCF2E3] text-[#15803D] font-bold shadow-[inset_0_0_0_1px_rgba(22,163,74,0.16)]'
                  : 'text-[#4B5E52] hover:bg-[#EAF4EC] hover:text-[#15803D] font-medium'
              } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`}
            >
              <Icon className={`w-[18px] h-[18px] shrink-0 ${active ? 'text-[#16A34A]' : 'text-[#6A7B70]'}`} />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </div>

      <div className="pt-3 mt-3 border-t border-[#E4EDE4] space-y-0.5">
        {bottomItems.map((item) => {
          const Icon = item.icon;
          const active = isRouteActive(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              title={collapsed && !isMobile ? item.label : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition-colors ${
                active
                  ? 'bg-[#DCF2E3] text-[#15803D] font-bold'
                  : 'text-[#4B5E52] hover:bg-[#EAF4EC] hover:text-[#15803D] font-medium'
              } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`}
            >
              <Icon className={`w-[18px] h-[18px] shrink-0 ${active ? 'text-[#16A34A]' : 'text-[#6A7B70]'}`} />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Soft-Mint Sidebar (matches Picture 2 layout) */}
      <aside
        aria-label="Role navigation sidebar"
        className={`hidden md:block shrink-0 bg-[#F4F8F4] border-r border-[#DCE7DD] sticky top-20 h-[calc(100vh-5rem)] transition-all duration-200 ${
          collapsed ? 'w-[68px]' : 'w-60'
        }`}
      >
        {renderLinks(false)}
      </aside>

      {/* Mobile Floating Drawer Trigger */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="md:hidden fixed bottom-5 left-4 z-40 bg-[#F4F8F4] hover:bg-[#E7F2E8] text-[#15803D] border border-[#BBDEC4] font-bold text-xs px-3.5 py-2.5 rounded-full shadow-lg flex items-center gap-2 cursor-pointer"
        aria-label="Open navigation menu"
      >
        <Menu className="w-4 h-4 text-[#16A34A]" />
        <span>Menu</span>
      </button>

      {/* Mobile Slide-Over Sidebar */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-[#F4F8F4] border-r border-[#DCE7DD] h-full shadow-2xl flex flex-col z-10">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#DCE7DD]">
              <span className="text-xs font-black uppercase tracking-wider text-[#15803D]">
                {activeRole.replace(/_/g, ' ')} Menu
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg text-[#4B5E52] hover:bg-emerald-100"
                aria-label="Close navigation menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">{renderLinks(true)}</div>
          </aside>
        </div>
      )}
    </>
  );
};

export default RoleSidebar;
