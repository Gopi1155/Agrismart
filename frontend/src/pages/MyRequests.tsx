import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { RequestData } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import AgriSmartBanner from '../components/AgriSmartBanner';
import { ClipboardList, Clock, ChevronRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import BackButton, { getDashboardPathForRole } from '../components/BackButton';

const MyRequests: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const queryRole = searchParams.get('role');
  const activeRole = queryRole || localStorage.getItem('agrismart_selected_role') || user?.role || 'FARMER';

  const [requests, setRequests] = useState<RequestData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();

    // Auto-poll live requests every 3s
    const interval = setInterval(() => {
      fetchRequestsSilently();
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchRequests = async () => {
    setLoading(true);
    await fetchRequestsSilently();
    setLoading(false);
  };

  const fetchRequestsSilently = async () => {
    try {
      const token = localStorage.getItem('agrismart_token');
      const res = await fetch('/api/requests', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setRequests(data.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED':
      case 'DELIVERED':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'PAYMENT_PENDING':
      case 'PAYMENT_CONFIRMED':
        return 'bg-amber-100 text-amber-900 border-amber-200';
      default:
        return 'bg-blue-100 text-blue-900 border-blue-200';
    }
  };

  const getRoleCreateAction = () => {
    switch (activeRole) {
      case 'FARMER':
        return { label: 'Submit New Input Request', path: '/fertilizers' };
      case 'CONSUMER':
        return { label: 'Go to Consumer Market', path: '/consumer-market' };
      case 'AGRI_SHOP':
        return { label: 'Go to Agri Shop Portal', path: '/agri-shop-portal' };
      case 'EQUIPMENT_PROVIDER':
        return { label: 'Go to Equipment Portal', path: '/equipment-provider-portal' };
      case 'SERVICE_PROVIDER':
        return { label: 'Go to Service Portal', path: '/service-provider-portal' };
      case 'DELIVERY_PARTNER':
        return { label: 'Go to Delivery Portal', path: '/delivery-partner-portal' };
      case 'AQUACULTURE':
      case 'AQUACULTURE_PROVIDER':
        return { label: 'Go to Aquaculture Hub', path: '/aquaculture' };
      default:
        return { label: 'Go to Dashboard', path: getDashboardPathForRole(activeRole) };
    }
  };

  const action = getRoleCreateAction();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      <BackButton
        fallbackPath={getDashboardPathForRole(activeRole)}
        customText={`Back to ${activeRole.replace('_', ' ')} Portal`}
      />
      
      {/* Header */}
      <div className="bg-gradient-to-r from-agri-700 to-agri-800 text-white p-6 sm:p-8 rounded-3xl shadow-lg flex justify-between items-center">
        <div>
          <span className="text-xs bg-amber-400 text-gray-950 font-bold px-2.5 py-0.5 rounded-full uppercase">
            {t('my_requests')}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black mt-1">📋 {t('my_requests_title')}</h1>
        </div>
        <ClipboardList className="w-10 h-10 text-amber-400 shrink-0" />
      </div>

      <AgriSmartBanner />

      {loading ? (
        <div className="bg-white p-12 rounded-3xl border border-agri-100 text-center text-agri-700 font-bold text-sm animate-pulse">
          Fetching AgriSmart request records...
        </div>
      ) : requests.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-agri-100 text-center space-y-3">
          <p className="text-gray-500 text-sm">No requests found in your account.</p>
          <Link to={action.path} className="inline-block bg-agri-700 text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-agri-800 shadow">
            {action.label}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map(req => (
            <div key={req._id} className="bg-white p-5 rounded-3xl border border-agri-100 shadow-sm space-y-3 hover:border-agri-500 transition">
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-gray-100 pb-3">
                <div>
                  <span className="text-xs font-black text-agri-700">{req.requestId}</span>
                  <span className="text-[10px] text-gray-400 block">{new Date(req.createdAt).toLocaleString()}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`text-[11px] font-extrabold px-3 py-1 rounded-full border uppercase ${getStatusBadge(req.status)}`}>
                    {req.status.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-gray-500 block">Request Category</span>
                  <span className="font-bold text-gray-900">{req.requestType.replace('_', ' ')}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Assigned Provider</span>
                  <span className="font-bold text-agri-700">{req.assignedProviderName || 'AgriSmart Assigning...'}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Total Amount</span>
                  <span className="font-black text-gray-900">₹{req.totalAmount}</span>
                </div>
              </div>

              <div className="pt-2 flex justify-between items-center border-t border-gray-100">
                <span className="text-[11px] text-gray-500 font-semibold">📍 {req.location?.district} District Hub</span>
                <Link
                  to={`/requests/${req._id}`}
                  className="text-xs font-extrabold text-agri-700 hover:text-agri-600 flex items-center space-x-1"
                >
                  <span>Track Lifecycle</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default MyRequests;
