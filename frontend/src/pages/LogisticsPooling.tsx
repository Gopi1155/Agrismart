import React from 'react';
import { useAuth } from '../context/AuthContext';
import BackButton from '../components/BackButton';
import GuestLockedNotice from '../components/GuestLockedNotice';
import LogisticsPoolBoard from '../components/LogisticsPoolBoard';
import { Truck } from 'lucide-react';

const LogisticsPooling: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const isDriver = user?.role === 'DELIVERY_PARTNER';

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <BackButton />

      <div className="bg-[#101828] text-white p-6 sm:p-8 rounded-3xl shadow-xl border border-[#1E293B] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1.5">
          <span className="text-[10px] bg-amber-400 text-gray-950 font-black px-3 py-1 rounded-full uppercase tracking-wider inline-block">
            Smart Logistics Pooling &amp; Freight Splitter
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2">
            <Truck className="w-7 h-7 text-emerald-400" aria-hidden="true" />
            <span>Shared APMC Mandi Transport</span>
          </h1>
          <p className="text-xs text-[#94A3B8] max-w-2xl">
            Match nearby farmers in your mandal heading to the same APMC yard, share pickup/tractor freight transparently, and track live pickup-to-delivery milestones.
          </p>
        </div>
      </div>

      {!isAuthenticated ? (
        <GuestLockedNotice
          title="Smart Logistics Pooling Locked in Guest Mode"
          role={isDriver ? 'DELIVERY_PARTNER' : 'FARMER'}
        />
      ) : (
        <LogisticsPoolBoard mode={isDriver ? 'DRIVER' : 'FARMER'} />
      )}
    </div>
  );
};

export default LogisticsPooling;
