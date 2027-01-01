import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useLoginPrompt } from '../context/LoginPromptContext';
import { RequestData } from '../types';
import AgriSmartBanner from '../components/AgriSmartBanner';
import BackButton from '../components/BackButton';
import GuestLockedNotice from '../components/GuestLockedNotice';
import LogisticsPoolBoard from '../components/LogisticsPoolBoard';
import { Truck, CheckCircle2, MapPin } from 'lucide-react';

const DeliveryPartnerPortal: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const { requireLogin } = useLoginPrompt();
  const { t } = useLanguage();
  const [assignedDeliveries, setAssignedDeliveries] = useState<RequestData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    localStorage.setItem('agrismart_selected_role', 'DELIVERY_PARTNER');
    localStorage.setItem('agrismart_guest_role', 'DELIVERY_PARTNER');
    fetchAssignedDeliveries();

    // Auto-poll assigned deliveries every 3s
    const interval = setInterval(() => {
      fetchAssignedDeliveriesSilently();
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchAssignedDeliveries = async () => {
    setLoading(true);
    await fetchAssignedDeliveriesSilently();
    setLoading(false);
  };

  const fetchAssignedDeliveriesSilently = async () => {
    try {
      const token = localStorage.getItem('agrismart_token');
      if (!isAuthenticated || !token) {
        setAssignedDeliveries([]);
        return;
      }
      const res = await fetch('/api/requests', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setAssignedDeliveries(data.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateStatus = async (reqId: string, newStatus: string, note: string) => {
    if (!requireLogin('update consignment delivery status', 'DELIVERY_PARTNER', true)) return;
    try {
      const token = localStorage.getItem('agrismart_token');
      const res = await fetch(`/api/requests/${reqId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus, note })
      });

      const data = await res.json();
      if (data.success) fetchAssignedDeliveries();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">

      <div className="bg-gradient-to-r from-emerald-700 to-agri-800 text-white p-6 sm:p-8 rounded-3xl shadow-lg flex justify-between items-center">
        <div>
          <span className="text-xs bg-amber-400 text-gray-950 font-bold px-2.5 py-0.5 rounded-full uppercase">
            {t('delivery_partner')}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black mt-1">🚚 {t('delivery_portal')}</h1>
        </div>
        <Truck className="w-10 h-10 text-amber-300 shrink-0" />
      </div>

      <AgriSmartBanner />

      <div className="space-y-4">
        <h3 className="font-extrabold text-gray-900 uppercase text-xs">Assigned Delivery Orders</h3>

        {!isAuthenticated ? (
          <GuestLockedNotice
            title="Delivery Partner Consignments Locked in Guest Mode"
            role="DELIVERY_PARTNER"
          />
        ) : loading ? (
          <div className="bg-white p-12 rounded-3xl text-center text-xs animate-pulse">Loading assigned delivery tasks...</div>
        ) : assignedDeliveries.length === 0 ? (
          <div className="bg-white p-8 rounded-3xl text-center text-xs text-gray-500">No active delivery assignments.</div>
        ) : (
          assignedDeliveries.map(req => (
            <div key={req._id} className="bg-white p-6 rounded-3xl border border-agri-100 shadow-sm space-y-3">
              <div className="flex justify-between items-start border-b pb-2">
                <div>
                  <span className="text-xs font-bold text-agri-700">{req.requestId}</span>
                  <h4 className="text-sm font-black text-gray-900">Items: {req.items?.[0]?.title || 'Agri Cargo'}</h4>
                </div>
                <span className="text-xs font-bold uppercase bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-lg border border-emerald-200">
                  {req.status.replace(/_/g, ' ')}
                </span>
              </div>

              <div className="text-xs space-y-1 text-gray-600">
                <p>📍 Destination: {req.location?.village}, {req.location?.mandal}, {req.location?.district}</p>
                <p>📞 Requester Contact: Controlled via AgriSmart Dispatch</p>
              </div>

              {/* Status Action Workflow: ASSIGNED -> ACCEPTED -> AT PICKUP -> PICKED UP -> IN TRANSIT -> DELIVERED -> COMPLETED */}
              <div className="flex flex-wrap gap-2 pt-2 border-t">
                <button
                  onClick={() => handleUpdateStatus(req._id, 'OUT_FOR_DELIVERY', 'Delivery Partner picked up consignment and is in transit')}
                  className="bg-amber-500 text-gray-950 text-xs font-bold px-3 py-1.5 rounded-xl hover:bg-amber-600"
                >
                  🚚 Out for Delivery
                </button>
                <button
                  onClick={() => handleUpdateStatus(req._id, 'DELIVERED', 'Consignment delivered to destination with proof')}
                  className="bg-agri-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl hover:bg-agri-800"
                >
                  ✓ Confirm Delivery
                </button>
                <button
                  onClick={() => handleUpdateStatus(req._id, 'COMPLETED', 'Delivery and payment cycle completed')}
                  className="bg-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl"
                >
                  🏁 Complete Job
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {isAuthenticated && (
        <div className="pt-2">
          <LogisticsPoolBoard mode="DRIVER" />
        </div>
      )}
    </div>
  );
};

export default DeliveryPartnerPortal;
