import React, { useState, useEffect } from 'react';
import { Service } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useLoginPrompt } from '../context/LoginPromptContext';
import { getAuthHeaders } from '../utils/authFetch';
import { useNavigate } from 'react-router-dom';
import AgriSmartBanner from '../components/AgriSmartBanner';
import SpeechMicButton from '../components/SpeechMicButton';
import { Wrench, Calendar, MapPin, CheckCircle2, ShieldCheck, Search } from 'lucide-react';

import BackButton from '../components/BackButton';
import GuestLockedNotice from '../components/GuestLockedNotice';

const ServicesPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { requireLogin } = useLoginPrompt();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [serviceList, setServiceList] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [catFilter, setCatFilter] = useState('');
  const [search, setSearch] = useState('');

  // Booking Modal State
  const [targetFilter, setTargetFilter] = useState<'FARMER_SERVICES' | 'PROVIDER_MAINTENANCE' | ''>('');
  const [selectedSrv, setSelectedSrv] = useState<Service | null>(null);
  const [preferredDate, setPreferredDate] = useState('');
  const [acres, setAcres] = useState('');
  const [notes, setNotes] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setServiceList([]);
      setLoading(false);
      return;
    }
    fetchServices();

    // Real-time auto-poll every 3s so newly uploaded technical services appear live!
    const interval = setInterval(() => {
      fetchServicesSilently();
    }, 3000);

    return () => clearInterval(interval);
  }, [catFilter, targetFilter, isAuthenticated]);

  const fetchServices = async () => {
    setLoading(true);
    await fetchServicesSilently();
    setLoading(false);
  };

  const fetchServicesSilently = async () => {
    if (!isAuthenticated) {
      setServiceList([]);
      return;
    }
    try {
      const districtParam = user?.district ? `&district=${encodeURIComponent(user.district)}` : '';
      const url = `/api/services?category=${catFilter}&serviceTarget=${targetFilter}${districtParam}&search=${encodeURIComponent(search)}`;
      const res = await fetch(url, { headers: getAuthHeaders(false) });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setServiceList(data.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSrv) return;
    if (!requireLogin('submit a farm service booking', 'FARMER')) return;

    setBookingError('');
    if (!preferredDate || !acres || Number(acres) <= 0 || !notes.trim()) {
      setBookingError('Please fill in Preferred Date, Land Area (Acres), and Service Details before confirming.');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        requestType: 'SERVICE_BOOKING',
        serviceDetails: {
          serviceId: selectedSrv._id,
          title: selectedSrv.title,
          category: selectedSrv.category,
          preferredDate,
          landAreaAcres: Number(acres),
          notes
        },
        location: {
          village: user?.village || 'Burripalem',
          mandal: user?.mandal || 'Tenali',
          district: user?.district || 'Guntur',
          state: user?.state || 'Andhra Pradesh',
          address: user?.address || ''
        },
        userNotes: `Agricultural Service Request: ${selectedSrv.title} for ${preferredDate}`
      };

      const token = localStorage.getItem('agrismart_token');
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to submit service booking');
      }

      setSelectedSrv(null);
      navigate(`/requests/${data.data._id}`);
    } catch (err: any) {
      alert(err.message || 'Error submitting booking');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      <BackButton />
      
      {/* Header */}
      <div className="bg-gradient-to-r from-agri-700 to-agri-800 text-white p-6 sm:p-8 rounded-3xl shadow-lg">
        <span className="text-xs bg-amber-400 text-gray-950 font-bold px-2.5 py-0.5 rounded-full uppercase">
          {t('services')}
        </span>
        <h1 className="text-2xl sm:text-3xl font-black mt-1">🛠️ {t('farm_services')}</h1>
        <p className="text-xs text-green-100">Dual Classification Services: Field Services for Farmers & Fleet/Equipment Servicing for Providers.</p>
      </div>

      <AgriSmartBanner />

      {/* Target Audience Classification Selector */}
      <div className="bg-gradient-to-r from-purple-900 to-agri-900 p-4 rounded-2xl text-white shadow space-y-2">
        <span className="text-[10px] uppercase font-bold text-amber-300">Service Classification Target</span>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            onClick={() => setTargetFilter('')}
            className={`py-2 px-3 rounded-xl text-xs font-black border transition ${
              targetFilter === '' 
                ? 'bg-amber-400 text-slate-950 border-amber-300 shadow' 
                : 'bg-slate-800/80 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
          >
            🌐 All Services (Farmer + Maintenance)
          </button>
          <button
            onClick={() => setTargetFilter('FARMER_SERVICES')}
            className={`py-2 px-3 rounded-xl text-xs font-black border transition ${
              targetFilter === 'FARMER_SERVICES' 
                ? 'bg-emerald-500 text-white border-emerald-400 shadow' 
                : 'bg-slate-800/80 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
          >
            🌾 Farmer Field Services (Soil, Drone, Labor)
          </button>
          <button
            onClick={() => setTargetFilter('PROVIDER_MAINTENANCE')}
            className={`py-2 px-3 rounded-xl text-xs font-black border transition ${
              targetFilter === 'PROVIDER_MAINTENANCE' 
                ? 'bg-purple-600 text-white border-purple-400 shadow' 
                : 'bg-slate-800/80 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
          >
            🚜 Provider Fleet & Maintenance (Overhaul & Repair)
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white p-4 rounded-2xl border border-agri-100 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-3">
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {[
            { id: '', label: 'All Categories' },
            { id: 'SOIL_TESTING', label: '🧪 Soil Testing' },
            { id: 'DRONE_SPRAYING', label: '🚁 Drone Spraying' },
            { id: 'PEST_CONTROL', label: '🦠 Pest Control' },
            { id: 'FARM_LABOR', label: '👥 Farm Labor' },
            { id: 'EQUIPMENT_REPAIR', label: '🔧 Machinery Repair' }
          ].map(c => (
            <button
              key={c.id}
              onClick={() => setCatFilter(c.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                catFilter === c.id
                  ? 'bg-agri-700 text-white shadow'
                  : 'bg-agri-bg text-gray-700 hover:bg-agri-100'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="w-full sm:w-64 relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" aria-hidden="true" />
          <input
            type="text"
            aria-label="Search service"
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetchServices()}
            placeholder="Search service..."
            className="w-full bg-white border border-gray-300 rounded-xl pl-9 pr-11 py-2 text-xs font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
          />
          <SpeechMicButton
            value={search}
            onResult={setSearch}
            mode="replace"
            ariaLabel="Speak to search service"
          />
        </div>
      </div>

      {/* Grid */}
      {!isAuthenticated ? (
        <GuestLockedNotice
          title="Farm & Drone Services Catalog Locked in Guest Mode"
          role="FARMER"
        />
      ) : loading ? (
        <div className="bg-white p-12 rounded-3xl border border-agri-100 text-center text-agri-700 font-bold text-sm animate-pulse">
          Loading AgriSmart Service Catalog...
        </div>
      ) : serviceList.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-agri-100 text-center text-gray-500 text-sm">
          No services found matching criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {serviceList.map(srv => (
            <div key={srv._id} className="bg-white rounded-3xl border border-agri-100 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition">
              
              <div>
                <div className="h-48 bg-agri-bg relative overflow-hidden">
                  <img src={srv.imageUrl} alt={srv.title} className="w-full h-full object-cover" />
                  <div className="absolute top-3 left-3 right-3 flex justify-between items-center">
                    <span className="bg-agri-700 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-lg uppercase shadow">
                      {srv.category.replace('_', ' ')}
                    </span>
                    <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-lg uppercase shadow ${
                      srv.serviceTarget === 'PROVIDER_MAINTENANCE' ? 'bg-amber-400 text-slate-950 font-black' : 'bg-emerald-600 text-white font-black'
                    }`}>
                      {srv.serviceTarget === 'PROVIDER_MAINTENANCE' ? '🚜 Provider Maint.' : '🌾 Farmer Field'}
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-2">
                  <div className="flex items-center space-x-1 text-xs text-amber-700 font-bold">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>District Coverage: {srv.operatingDistrict}</span>
                  </div>

                  <h3 className="text-base font-black text-gray-900 leading-snug">{srv.title}</h3>
                  <p className="text-xs text-gray-600 line-clamp-2">{srv.description}</p>
                </div>
              </div>

              <div className="p-5 pt-0 space-y-3">
                <div className="pt-3 border-t border-gray-100 flex justify-between items-baseline">
                  <span className="text-xs text-gray-500 font-bold uppercase">Estimated Fee</span>
                  <span className="text-base font-black text-agri-700">{srv.estimatedPrice}</span>
                </div>

                <button
                  onClick={() => {
                    if (!requireLogin('book agricultural services', 'FARMER')) return;
                    setSelectedSrv(srv);
                  }}
                  className="w-full bg-agri-700 hover:bg-agri-800 text-white font-extrabold py-2.5 rounded-xl text-xs shadow transition flex items-center justify-center space-x-1.5"
                >
                  <Wrench className="w-4 h-4" />
                  <span>Book Service via AgriSmart</span>
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Booking Modal */}
      {selectedSrv && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 sm:p-8 space-y-5 border border-agri-100">
            
            <div className="flex justify-between items-start border-b border-gray-100 pb-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase bg-agri-100 text-agri-800 px-2 py-0.5 rounded-md">
                  AgriSmart Service Booking
                </span>
                <h3 className="text-lg font-black text-gray-900 mt-1">{selectedSrv.title}</h3>
              </div>
              <button onClick={() => setSelectedSrv(null)} className="text-gray-400 hover:text-gray-600 font-bold text-xl">✕</button>
            </div>

            <form noValidate onSubmit={handleBookingSubmit} className="space-y-4">
              {bookingError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl text-xs font-bold">
                  {bookingError}
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Preferred Date *</label>
                  <input
                    type="date"
                    required
                    value={preferredDate}
                    onChange={e => setPreferredDate(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Land Area (Acres)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={acres}
                    onChange={e => setAcres(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="srv-booking-notes" className="block text-xs font-bold text-gray-700 mb-1">Service Details & Specific Instructions</label>
                <div className="relative">
                  <textarea
                    id="srv-booking-notes"
                    rows={3}
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="Describe your farm requirements..."
                    className="w-full bg-white border border-gray-300 rounded-xl p-2.5 pr-11 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                  />
                  <SpeechMicButton
                    value={notes}
                    onResult={setNotes}
                    mode="append"
                    position="top"
                    ariaLabel="Speak service details and instructions"
                  />
                </div>
              </div>

              <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-[11px] text-amber-900 space-y-1">
                <span className="font-bold block">🔒 AgriSmart Central Coordination</span>
                <p>AgriSmart District Service Team assigns verified specialists and coordinates execution.</p>
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedSrv(null)}
                  className="w-1/3 py-2.5 border border-gray-300 rounded-xl text-xs font-bold text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-2/3 py-2.5 bg-agri-700 hover:bg-agri-800 text-white rounded-xl text-xs font-bold shadow flex items-center justify-center space-x-1"
                >
                  {submitting ? <span>Processing...</span> : <span>Confirm Booking Request</span>}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default ServicesPage;
