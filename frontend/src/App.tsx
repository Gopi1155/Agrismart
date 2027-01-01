import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { LanguageProvider } from './context/LanguageContext';
import { LoginPromptProvider } from './context/LoginPromptContext';
import { UserRole } from './types';

import Navbar from './components/Navbar';
import GuestBanner from './components/GuestBanner';
import Footer from './components/Footer';
import RouteLanguageSync from './components/RouteLanguageSync';
import MultilingualVoiceAssistant from './components/MultilingualVoiceAssistant';
import RoleSidebar from './components/RoleSidebar';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import FarmerDashboard from './pages/FarmerDashboard';
import MandiPrices from './pages/MandiPrices';
import Fertilizers from './pages/Fertilizers';
import SellCrop from './pages/SellCrop';
import EquipmentPage from './pages/Equipment';
import ServicesPage from './pages/Services';
import CropRecommendation from './pages/CropRecommendation';
import DiseaseDetection from './pages/DiseaseDetection';
import ProductScanner from './pages/ProductScanner';
import Cart from './pages/Cart';
import MyRequests from './pages/MyRequests';
import RequestDetails from './pages/RequestDetails';
import Profile from './pages/Profile';
import ContactUs from './pages/ContactUs';
import AquacultureDashboard from './pages/AquacultureDashboard';
import PrivacyPolicy from './pages/PrivacyPolicy';
import LogisticsPooling from './pages/LogisticsPooling';
import GovtSchemes from './pages/GovtSchemes';

import ConsumerMarket from './pages/ConsumerMarket';
import AgriShopPortal from './pages/AgriShopPortal';
import EquipmentProviderPortal from './pages/EquipmentProviderPortal';
import ServiceProviderPortal from './pages/ServiceProviderPortal';
import DeliveryPartnerPortal from './pages/DeliveryPartnerPortal';

const getRoleDashboardPath = (role?: string): string => {
  switch (role) {
    case 'FARMER':
      return '/farmer-dashboard';
    case 'CONSUMER':
      return '/consumer-market';
    case 'AGRI_SHOP':
      return '/agri-shop-portal';
    case 'EQUIPMENT_PROVIDER':
      return '/equipment-provider-portal';
    case 'SERVICE_PROVIDER':
      return '/service-provider-portal';
    case 'DELIVERY_PARTNER':
      return '/delivery-partner-portal';
    case 'AQUACULTURE_PROVIDER':
    case 'AQUACULTURE':
      return '/aquaculture';
    default:
      return '/farmer-dashboard';
  }
};

const ProtectedRoute: React.FC<{
  children: React.ReactElement;
  allowedRoles?: UserRole[];
  allowGuest?: boolean;
}> = ({
  children,
  allowedRoles,
  allowGuest = false
}) => {
  const { user, token, isAuthenticated, isGuest, guestRole, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm font-bold text-slate-600">
        Verifying authenticated session...
      </div>
    );
  }

  if (isAuthenticated && user && token) {
    if (allowedRoles && allowedRoles.length > 0) {
      const isAdmin = user.role === 'ADMIN' || user.role === 'SUPER_ADMIN';
      if (!isAdmin && !allowedRoles.includes(user.role)) {
        return <Navigate to={getRoleDashboardPath(user.role)} replace />;
      }
    }
    return children;
  }

  if (allowGuest && isGuest) {
    if (allowedRoles && allowedRoles.length > 0 && guestRole && !allowedRoles.includes(guestRole)) {
      return <Navigate to={getRoleDashboardPath(guestRole)} replace />;
    }
    return children;
  }

  const selectedRole = localStorage.getItem('agrismart_selected_role');
  const loginPath = selectedRole ? `/login?role=${encodeURIComponent(selectedRole)}` : '/login';
  return <Navigate to={loginPath} state={{ from: location }} replace />;
};

const AppContent: React.FC = () => {
  React.useEffect(() => {
    fetch('/api/health').catch(() => {});
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-mesh-canvas text-agri-text font-sans">
      <RouteLanguageSync />

      <Navbar />
      <GuestBanner />
      
      <div className="flex flex-1 min-w-0">
        <RoleSidebar />
        <main className="flex-1 min-w-0 pb-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/roles" element={<Home initialStep="roles" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<PrivacyPolicy />} />
          <Route path="/contact-us" element={<ProtectedRoute><ContactUs /></ProtectedRoute>} />

          {/* Visitable Role Portals & Catalogs (Guest Read-Only Preview Allowed; Actions Require Login) */}
          <Route path="/farmer-dashboard" element={<ProtectedRoute allowGuest allowedRoles={['FARMER']}><FarmerDashboard /></ProtectedRoute>} />
          <Route path="/mandi-prices" element={<ProtectedRoute allowGuest><MandiPrices /></ProtectedRoute>} />
          <Route path="/fertilizers" element={<ProtectedRoute allowGuest><Fertilizers /></ProtectedRoute>} />
          <Route path="/sell-crop" element={<ProtectedRoute allowGuest allowedRoles={['FARMER']}><SellCrop /></ProtectedRoute>} />
          <Route path="/equipment" element={<ProtectedRoute allowGuest><EquipmentPage /></ProtectedRoute>} />
          <Route path="/services" element={<ProtectedRoute allowGuest><ServicesPage /></ProtectedRoute>} />
          <Route path="/crop-recommendation" element={<ProtectedRoute allowGuest><CropRecommendation /></ProtectedRoute>} />
          <Route path="/disease-detection" element={<ProtectedRoute allowGuest><DiseaseDetection /></ProtectedRoute>} />
          <Route path="/predictive-analytics" element={<ProtectedRoute allowGuest><DiseaseDetection initialTab="predictive" /></ProtectedRoute>} />
          <Route path="/product-scanner" element={<ProtectedRoute allowGuest><ProductScanner /></ProtectedRoute>} />
          <Route path="/logistics-pooling" element={<ProtectedRoute allowGuest allowedRoles={['FARMER', 'DELIVERY_PARTNER', 'AQUACULTURE_PROVIDER', 'AQUACULTURE']}><LogisticsPooling /></ProtectedRoute>} />
          <Route path="/govt-schemes" element={<ProtectedRoute allowGuest allowedRoles={['FARMER', 'AQUACULTURE_PROVIDER', 'AQUACULTURE', 'EQUIPMENT_PROVIDER', 'SERVICE_PROVIDER']}><GovtSchemes /></ProtectedRoute>} />
          <Route path="/aquaculture" element={<ProtectedRoute allowGuest allowedRoles={['AQUACULTURE_PROVIDER', 'AQUACULTURE']}><AquacultureDashboard /></ProtectedRoute>} />

          {/* Private User Data Routes (Strictly Login-Only) */}
          <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
          <Route path="/my-requests" element={<ProtectedRoute><MyRequests /></ProtectedRoute>} />
          <Route path="/requests/:id" element={<ProtectedRoute><RequestDetails /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

          {/* Role Specific Portals (Guest Read-Only Preview Allowed; Actions Require Login) */}
          <Route path="/consumer-market" element={<ProtectedRoute allowGuest allowedRoles={['CONSUMER']}><ConsumerMarket /></ProtectedRoute>} />
          <Route path="/agri-shop-portal" element={<ProtectedRoute allowGuest allowedRoles={['AGRI_SHOP']}><AgriShopPortal /></ProtectedRoute>} />
          <Route path="/equipment-provider-portal" element={<ProtectedRoute allowGuest allowedRoles={['EQUIPMENT_PROVIDER']}><EquipmentProviderPortal /></ProtectedRoute>} />
          <Route path="/service-provider-portal" element={<ProtectedRoute allowGuest allowedRoles={['SERVICE_PROVIDER']}><ServiceProviderPortal /></ProtectedRoute>} />
          <Route path="/delivery-partner-portal" element={<ProtectedRoute allowGuest allowedRoles={['DELIVERY_PARTNER']}><DeliveryPartnerPortal /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </main>
      </div>

      <Footer />
      <MultilingualVoiceAssistant />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <LanguageProvider>
      <AuthProvider>
        <CartProvider>
          <Router>
            <LoginPromptProvider>
              <AppContent />
            </LoginPromptProvider>
          </Router>
        </CartProvider>
      </AuthProvider>
    </LanguageProvider>
  );
};

export default App;
