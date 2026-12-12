import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { ArrowLeft } from 'lucide-react';

interface BackButtonProps {
  fallbackPath?: string;
  customText?: string;
}

export const getDashboardPathForRole = (role?: string | null): string => {
  switch (role) {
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
    case 'AQUACULTURE':
    case 'AQUACULTURE_PROVIDER':
      return '/aquaculture';
    case 'FARMER':
    default:
      return '/farmer-dashboard';
  }
};

const BackButton: React.FC<BackButtonProps> = ({ fallbackPath, customText }) => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();

  const getDashboardPath = (): string => {
    // If a non-root fallback path was explicitly provided, use it
    if (fallbackPath && fallbackPath !== '/' && fallbackPath !== '') {
      return fallbackPath;
    }

    // Prioritize the user's currently selected / active role from localStorage
    const storedRole = localStorage.getItem('agrismart_selected_role') ||
                       localStorage.getItem('agrismart_active_role') ||
                       localStorage.getItem('agrismart_guest_role');
    if (storedRole) {
      return getDashboardPathForRole(storedRole);
    }

    // Next check logged in user role
    if (isAuthenticated && user?.role) {
      return getDashboardPathForRole(user.role);
    }

    // Check cached user from localStorage
    try {
      const savedUserStr = localStorage.getItem('agrismart_user');
      if (savedUserStr) {
        const parsed = JSON.parse(savedUserStr);
        if (parsed?.role) {
          return getDashboardPathForRole(parsed.role);
        }
      }
    } catch {
      // Ignore JSON parse errors
    }

    return '/farmer-dashboard';
  };

  const handleBack = () => {
    navigate(getDashboardPath());
  };

  return (
    <button
      onClick={handleBack}
      className="inline-flex items-center space-x-2 bg-white hover:bg-emerald-50 text-[#064E3B] border-2 border-emerald-400 font-extrabold px-4 py-2.5 rounded-2xl text-xs shadow-md transition transform hover:-translate-x-1 cursor-pointer mb-4"
    >
      <ArrowLeft className="w-4 h-4 text-[#064E3B] stroke-[3]" />
      <span className="text-[#064E3B] font-black">{customText || t('back_to_dashboard')}</span>
    </button>
  );
};

export default BackButton;
