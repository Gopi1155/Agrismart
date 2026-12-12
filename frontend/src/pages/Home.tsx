import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { UserRole } from '../types';
import SplashAndLanguageFlow from '../components/SplashAndLanguageFlow';

interface HomeProps {
  initialStep?: 'splash' | 'language' | 'roles' | 'auth-choice';
}

const Home: React.FC<HomeProps> = ({ initialStep }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const stepParam = searchParams.get('step') as any;
  const computedInitialStep = initialStep || (location.pathname === '/roles' ? 'roles' : stepParam || 'splash');

  const handleRoleDashboard = (role: UserRole) => {
    localStorage.setItem('agrismart_selected_role', role);
    localStorage.setItem('agrismart_guest_role', role);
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
  };

  // User requested visiting the website shows the main flow rather than auto-jumping to farmer dashboard

  return (
    <SplashAndLanguageFlow
      key={computedInitialStep + location.pathname + (stepParam || '')}
      initialStep={computedInitialStep}
      onExploreRole={(role) => handleRoleDashboard(role)}
    />
  );
};

export default Home;
