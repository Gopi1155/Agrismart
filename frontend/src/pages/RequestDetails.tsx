import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { RequestData } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import AgriSmartBanner from '../components/AgriSmartBanner';
import { ClipboardList, CheckCircle2, Clock, ShieldCheck, PhoneCall, CreditCard, ArrowLeft, Truck } from 'lucide-react';

const RequestDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [request, setRequest] = useState<RequestData | null>(null);
  const [loading, setLoading] = useState(true);
  const [paymentProcessing, setPaymentProcessing] = useState(false);

  useEffect(() => {
    if (id) fetchRequestDetails();
  }, [id]);

  const fetchRequestDetails = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('agrismart_token');
      const res = await fetch(`/api/requests/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setRequest(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleMakePayment = async (method: 'ONLINE' | 'OFFLINE') => {
    if (!request) return;
    setPaymentProcessing(true);

    try {
      const token = localStorage.getItem('agrismart_token');
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          requestId: request._id,
          amount: request.totalAmount || 500,
          paymentMethod: method,
          transactionReference: `TXN-${Date.now()}`
        })
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Payment recording failed');
      }

      fetchRequestDetails();
    } catch (err: any) {
      alert(err.message || 'Error executing payment');
    } finally {
      setPaymentProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center text-agri-700 font-bold text-sm animate-pulse">
        Loading AgriSmart Request Details...
      </div>
    );
  }

  if (!request) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center text-gray-500 text-sm">
        Request record not found.
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      <Link to="/my-requests" className="inline-flex items-center space-x-1 text-xs font-bold text-agri-700 hover:text-agri-600">
        <ArrowLeft className="w-4 h-4" />
        <span>{t('back')} {t('my_requests')}</span>
      </Link>

      {/* Header */}
      <div className="bg-gradient-to-r from-agri-700 to-agri-800 text-white p-6 sm:p-8 rounded-3xl shadow-lg space-y-3">
        <div className="flex justify-between items-start">
          <div>
            <span className="text-xs bg-amber-400 text-gray-950 font-extrabold px-2.5 py-0.5 rounded-full uppercase">
              {t('request_details_title')} #{request.requestId}
            </span>
            <h1 className="text-2xl font-black mt-1">{request.requestType.replace('_', ' ')}</h1>
          </div>
          <span className="text-xs bg-white/20 text-white font-bold px-3 py-1 rounded-full uppercase">
            {request.status.replace(/_/g, ' ')}
          </span>
        </div>
      </div>

      <AgriSmartBanner />

      {/* Lifecycle Status Progress Stepper */}
      <div className="bg-white rounded-3xl border border-agri-100 shadow-sm p-6 sm:p-8 space-y-4">
        <h3 className="text-xs font-extrabold text-gray-800 uppercase tracking-wider">
          AgriSmart Coordination Lifecycle
        </h3>

        <div className="space-y-4">
          {request.statusHistory.map((sh, idx) => (
            <div key={idx} className="flex items-start space-x-3 text-xs">
              <div className="w-7 h-7 bg-agri-100 text-agri-700 font-bold rounded-full flex items-center justify-center shrink-0">
                ✓
              </div>
              <div className="bg-agri-50 p-3 rounded-xl border border-agri-100 w-full space-y-1">
                <div className="flex justify-between">
                  <span className="font-bold text-gray-900">{sh.status.replace(/_/g, ' ')}</span>
                  <span className="text-[10px] text-gray-500">{new Date(sh.timestamp).toLocaleString()}</span>
                </div>
                <p className="text-gray-600 text-[11px]">{sh.note}</p>
                <p className="text-[10px] text-agri-700 font-bold">Updated By: {sh.updatedByName || 'AgriSmart Service Team'}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Details Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <div className="bg-white rounded-3xl border border-agri-100 shadow-sm p-6 space-y-3 text-xs">
          <h4 className="font-extrabold text-gray-900 uppercase tracking-wider border-b pb-2">Assigned Logistics & Service Team</h4>
          
          <div>
            <span className="text-gray-500 block">AgriSmart Service Coordinator</span>
            <span className="font-bold text-gray-900">{request.assignedTeamMemberName || 'AgriSmart District Hub'}</span>
          </div>

          <div>
            <span className="text-gray-500 block">Assigned Verified Provider</span>
            <span className="font-bold text-agri-700">{request.assignedProviderName || 'Matching local provider...'}</span>
          </div>

          <div>
            <span className="text-gray-500 block">Delivery Partner</span>
            <span className="font-bold text-gray-900">{request.assignedDeliveryPartnerName || 'Logistics being scheduled'}</span>
          </div>

          <div>
            <span className="text-gray-500 block">Delivery Location</span>
            <span className="font-medium text-gray-800">{request.location?.village}, {request.location?.mandal}, {request.location?.district}</span>
          </div>
        </div>

        {/* Payment Action Box */}
        <div className="bg-white rounded-3xl border border-agri-100 shadow-sm p-6 space-y-4 text-xs">
          <h4 className="font-extrabold text-gray-900 uppercase tracking-wider border-b pb-2">Payment Details</h4>

          <div className="flex justify-between text-sm font-black">
            <span>Total Amount:</span>
            <span className="text-agri-700">₹{request.totalAmount}</span>
          </div>

          <div>
            <span className="text-gray-500 block">Payment Status</span>
            <span className="font-extrabold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              {request.paymentStatus} ({request.paymentMethod})
            </span>
          </div>

          {request.paymentStatus === 'PENDING' && (
            <div className="space-y-2 pt-2 border-t border-gray-100">
              <span className="font-bold text-gray-800 block">Choose Payment Method</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleMakePayment('ONLINE')}
                  disabled={paymentProcessing}
                  className="bg-agri-700 hover:bg-agri-800 text-white font-bold py-2 rounded-xl text-xs flex items-center justify-center space-x-1"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Online UPI / Card</span>
                </button>
                <button
                  onClick={() => handleMakePayment('OFFLINE')}
                  disabled={paymentProcessing}
                  className="bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold py-2 rounded-xl text-xs flex items-center justify-center space-x-1"
                >
                  <span>Pay Cash to Team</span>
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Uploaded Crop / Produce Photos (for Crop Selling Requests) */}
      {request.cropDetails && (request.cropDetails.cropName || (request.cropDetails.photos && request.cropDetails.photos.length > 0)) && (
        <div className="bg-white rounded-3xl border border-agri-100 shadow-sm p-6 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
            <h4 className="font-extrabold text-gray-900 uppercase tracking-wider">
              Submitted Harvest &amp; Produce Details
            </h4>
            {request.cropDetails.cropName && (
              <span className="font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                🌾 {request.cropDetails.cropName} ({request.cropDetails.quantity} {request.cropDetails.unit || 'Quintal'})
              </span>
            )}
          </div>
          {request.cropDetails.photos && request.cropDetails.photos.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {request.cropDetails.photos.map((photoSrc, idx) => (
                <div key={idx} className="rounded-2xl overflow-hidden border border-agri-100 bg-slate-50 shadow-sm aspect-video">
                  <img
                    src={photoSrc}
                    alt={`${request.cropDetails?.cropName || 'Crop'} photo ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
};

export default RequestDetails;
