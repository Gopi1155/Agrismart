import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

interface GuestLockedNoticeProps {
  title?: string;
  description?: string;
  role?: UserRole;
}

/**
 * Shared Guest Mode gate rendered across all roles and real-time data views
 * whenever the visitor is not authenticated.
 */
const GuestLockedNotice: React.FC<GuestLockedNoticeProps> = ({
  title = 'Real-Time Data Locked in Guest Mode',
  description = 'Live Mandi Prices, Weather Telemetry, Fertilizers, Machinery, Services, Crop Listings, and Assigned Requests are hidden in Guest Mode across all roles. Please log in or register to view live data.',
  role,
}) => {
  const { guestRole } = useAuth();
  const resolvedRole =
    role ||
    (localStorage.getItem('agrismart_selected_role') as UserRole | null) ||
    guestRole ||
    'FARMER';
  const roleQuery = resolvedRole ? `?role=${encodeURIComponent(resolvedRole)}` : '';

  return (
    <div
      role="status"
      className="bg-slate-900/95 border border-amber-400/35 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5"
    >
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0">
          <Lock className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <span className="inline-block text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full">
            Guest Mode Restricted
          </span>
          <h3 className="text-base sm:text-lg font-black text-white">{title}</h3>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">{description}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <Link
          to={`/login${roleQuery}`}
          className="btn-primary !py-2.5 !px-5 text-xs inline-flex items-center gap-1.5"
        >
          <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Login to View</span>
        </Link>
        <Link
          to={`/register${roleQuery}`}
          className="bg-white/10 hover:bg-white/20 text-white border border-white/25 font-bold px-4 py-2.5 rounded-full text-xs inline-flex items-center gap-1.5 transition"
        >
          <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Register</span>
        </Link>
      </div>
    </div>
  );
};

export default GuestLockedNotice;
