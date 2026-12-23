import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, LogIn, UserPlus } from 'lucide-react';

const HIDDEN_ON_ROUTES = ['/', '/roles', '/login', '/register'];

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

const GuestBanner: React.FC = () => {
  const { isAuthenticated, isGuest, guestRole } = useAuth();
  const location = useLocation();

  if (isAuthenticated || !isGuest || HIDDEN_ON_ROUTES.includes(location.pathname)) return null;

  const activeRole =
    getRoleFromPath(location.pathname) ||
    localStorage.getItem('agrismart_selected_role') ||
    localStorage.getItem('agrismart_guest_role') ||
    guestRole;
  const roleQuery = activeRole ? `?role=${encodeURIComponent(activeRole)}` : '';

  return (
    <div className="bg-amber-50/90 backdrop-blur-md border-b border-amber-200/80 text-amber-950 px-4 py-2.5 text-xs shadow-sm">
      <div className="w-full px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-semibold">
          <Eye className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            Guest Visitor Mode — Real-time data (Mandi Prices, Weather, Live Catalogs &amp; Requests) is hidden across all roles. Login or Register to view live data.
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to={`/login${roleQuery}`}
            className="btn-primary !py-1.5 !px-3.5 text-xs"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Login</span>
          </Link>
          <Link
            to={`/register${roleQuery}`}
            className="inline-flex items-center gap-1 bg-white/90 hover:bg-white text-amber-900 border border-amber-300 font-bold px-3.5 py-1.5 rounded-full transition shadow-sm"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Register</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default GuestBanner;
