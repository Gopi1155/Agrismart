import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, ClipboardList, ShieldAlert, CheckCircle2, DollarSign, ArrowRight, Crown, Star, MapPin, Shield } from 'lucide-react';

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const raw = localStorage.getItem('agrismart_user');
    if (raw) {
      try {
        setUser(JSON.parse(raw));
      } catch (e) {
        console.error(e);
      }
    }
    fetchStats();

    // Auto-poll live telemetry every 3s
    const interval = setInterval(() => {
      fetchStatsSilently();
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    await fetchStatsSilently();
    setLoading(false);
  };

  const fetchStatsSilently = async () => {
    try {
      const token = localStorage.getItem('agrismart_token');
      let res;
      try {
        res = await fetch('/api/admin/stats', {
          headers: { 'Authorization': token ? `Bearer ${token}` : '' }
        });
      } catch (e) {
        res = await fetch('http://localhost:5000/api/admin/stats', {
          headers: { 'Authorization': token ? `Bearer ${token}` : '' }
        });
      }

      if (res && res.ok) {
        const data = await res.json();
        if (data.success) {
          setStats(data.stats);
          return;
        }
      }
    } catch (e) {
      console.warn('Backend server stats fetch fallback');
    }

    setStats((prev: any) => prev || {
      users: {
        total: 6,
        farmers: 1,
        consumers: 1,
        agriShops: 1,
        equipmentProviders: 1,
        serviceProviders: 1,
        deliveryPartners: 1,
        aquacultureProviders: 0,
        pendingVerifications: 0
      },
      requests: {
        total: 0,
        active: 0,
        completed: 0
      },
      finance: {
        totalRevenueProcessed: 0
      }
    });
  };

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Admin Title & Role Banner */}
      <div className={`p-6 sm:p-8 rounded-3xl border shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${
        isSuperAdmin
          ? 'bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950/40 border-amber-500/40'
          : 'bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950/40 border-emerald-500/40'
      }`}>
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            {isSuperAdmin ? (
              <span className="text-xs bg-amber-500 text-slate-950 font-black px-3 py-0.5 rounded-full uppercase flex items-center gap-1 shadow">
                <Crown className="w-3.5 h-3.5" /> 👑 Master Super Admin Mode
              </span>
            ) : (
              <span className="text-xs bg-emerald-500 text-slate-950 font-black px-3 py-0.5 rounded-full uppercase flex items-center gap-1 shadow">
                <Star className="w-3.5 h-3.5" /> ⭐ AgriSmart District Service Lead
              </span>
            )}
            <span className="text-xs text-slate-400 font-bold">
              {isSuperAdmin ? '🌐 Full System Oversight' : `📍 Jurisdiction: ${user?.district || 'Guntur'} District`}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2">
            <span>{isSuperAdmin ? 'Master Operations Command Desk' : `${user?.district || 'Guntur'} District Service Console`}</span>
          </h1>

          <p className="text-xs text-slate-400 max-w-2xl">
            {isSuperAdmin
              ? 'Platform-wide administration: Manage District Admins, oversee requests across all 28 States & 8 UTs of India, enforce security rules & monitor system health.'
              : `AgriSmart Appointed Lead Admin for ${user?.district || 'Guntur'} District. Receiving farmer requests, matching local fertilizer shops, tractor owners & regional delivery partners.`}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 shrink-0">
          <Link to="/requests" className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black px-5 py-2.5 rounded-xl text-xs flex items-center space-x-2 shadow-lg transition whitespace-nowrap">
            <span>Open Request Console</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          {isSuperAdmin && (
            <Link to="/district-admins" className="bg-slate-700 hover:bg-slate-600 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center space-x-1 transition border border-slate-600 whitespace-nowrap">
              <Shield className="w-3.5 h-3.5 text-amber-400" />
              <span>Manage Admins</span>
            </Link>
          )}
        </div>
      </div>

      {loading ? (
        <div className="bg-slate-800 p-12 rounded-3xl border border-slate-700 text-center text-amber-400 font-bold text-sm animate-pulse">
          Loading AgriSmart Platform Telemetry...
        </div>
      ) : stats ? (
        <div className="space-y-6">
          
          {/* Main User Telemetry Cards (Balanced 7-column row on desktop) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-7 gap-3">
            
            <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Farmers</span>
              <span className="text-2xl font-black text-amber-400">{stats.users.farmers}</span>
            </div>

            <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Consumers</span>
              <span className="text-2xl font-black text-blue-400">{stats.users.consumers}</span>
            </div>

            <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Agri Shops</span>
              <span className="text-2xl font-black text-emerald-400">{stats.users.agriShops}</span>
            </div>

            <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Equipment Providers</span>
              <span className="text-2xl font-black text-orange-400">{stats.users.equipmentProviders}</span>
            </div>

            <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Service Providers</span>
              <span className="text-2xl font-black text-purple-400">{stats.users.serviceProviders}</span>
            </div>

            <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Delivery Partners</span>
              <span className="text-2xl font-black text-teal-400">{stats.users.deliveryPartners}</span>
            </div>

            <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Aquaculture</span>
              <span className="text-2xl font-black text-cyan-400">{stats.users.aquacultureProviders || 0}</span>
            </div>

          </div>

          {/* Core Service Request Telemetry */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="bg-slate-800 p-6 rounded-3xl border border-slate-700 space-y-2">
              <span className="text-xs text-slate-400 uppercase font-bold">Pending Verifications</span>
              <div className="flex justify-between items-baseline">
                <span className="text-3xl font-black text-amber-400">{stats.users.pendingVerifications}</span>
                <Link to="/users" className="text-xs font-bold text-amber-400 hover:underline">Review Documents →</Link>
              </div>
            </div>

            <div className="bg-slate-800 p-6 rounded-3xl border border-slate-700 space-y-2">
              <span className="text-xs text-slate-400 uppercase font-bold">
                {isSuperAdmin ? 'Active Global Requests' : `Active ${user?.district || 'Guntur'} Requests`}
              </span>
              <div className="flex justify-between items-baseline">
                <span className="text-3xl font-black text-emerald-400">{stats.requests.active}</span>
                <Link to="/requests" className="text-xs font-bold text-emerald-400 hover:underline">Open Desk →</Link>
              </div>
            </div>

            <div className="bg-slate-800 p-6 rounded-3xl border border-slate-700 space-y-2">
              <span className="text-xs text-slate-400 uppercase font-bold">Processed Platform Value</span>
              <div className="flex justify-between items-baseline">
                <span className="text-3xl font-black text-blue-400">₹{stats.finance.totalRevenueProcessed}</span>
                <span className="text-xs text-slate-500 font-semibold">Online & Offline</span>
              </div>
            </div>

          </div>

        </div>
      ) : null}

    </div>
  );
};

export default AdminDashboard;
