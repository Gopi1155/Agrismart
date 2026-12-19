import React, { useState, useEffect } from 'react';
import { Equipment } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useLoginPrompt } from '../context/LoginPromptContext';
import { getAuthHeaders } from '../utils/authFetch';
import { useNavigate } from 'react-router-dom';
import AgriSmartBanner from '../components/AgriSmartBanner';
import SpeechMicButton from '../components/SpeechMicButton';
import { Tractor, Calendar, Clock, MapPin, CheckCircle2, ShieldCheck, Search } from 'lucide-react';

import BackButton from '../components/BackButton';
import GuestLockedNotice from '../components/GuestLockedNotice';

const EquipmentPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { requireLogin } = useLoginPrompt();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('');
  const [search, setSearch] = useState('');

  // Booking Modal State
  const [selectedEq, setSelectedEq] = useState<Equipment | null>(null);
  const [bookingDate, setBookingDate] = useState('');
  const [hoursNeeded, setHoursNeeded] = useState('');
  const [acres, setAcres] = useState('');
  const [notes, setNotes] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setEquipmentList([]);
      setLoading(false);
      return;
    }
    fetchEquipment();

    // Real-time auto-poll every 3s so newly uploaded equipment appears live!
    const interval = setInterval(() => {
      fetchEquipmentSilently();
    }, 3000);

    return () => clearInterval(interval);
  }, [typeFilter, isAuthenticated]);

  const fetchEquipment = async () => {
    setLoading(true);
    await fetchEquipmentSilently();
    setLoading(false);
  };

  const fetchEquipmentSilently = async () => {
    if (!isAuthenticated) {
      setEquipmentList([]);
      return;
    }
    try {
      const districtParam = user?.district ? `&district=${encodeURIComponent(user.district)}` : '';
      const url = `/api/equipment?equipmentType=${typeFilter}${districtParam}&search=${encodeURIComponent(search)}`;
      const res = await fetch(url, { headers: getAuthHeaders(false) });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setEquipmentList(data.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEq) return;
    if (!requireLogin('submit an equipment rental booking', 'FARMER')) return;

    setBookingError('');
    if (!bookingDate || !hoursNeeded || Number(hoursNeeded) <= 0 || !acres || Number(acres) <= 0 || !notes.trim()) {
      setBookingError('Please fill in Required Date, Estimated Hours, Land Area, and Field Requirement details.');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        requestType: 'EQUIPMENT_RENTAL',
        equipmentDetails: {
          equipmentId: selectedEq._id,
          name: selectedEq.name,
          equipmentType: selectedEq.equipmentType,
          startDate: bookingDate,
          durationHours: Number(hoursNeeded),
          landAreaAcres: Number(acres),
          requirementNotes: notes
        },
        location: {
          village: user?.village || 'Burripalem',
          mandal: user?.mandal || 'Tenali',
          district: user?.district || 'Guntur',
          state: user?.state || 'Andhra Pradesh',
          address: user?.address || ''
        },
        userNotes: `Equipment Booking Request: ${selectedEq.name} for ${bookingDate}`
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
        throw new Error(data.message || 'Failed to submit equipment request');
      }

      setSelectedEq(null);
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
      <div className="bg-gradient-to-r from-agri-700 to-agri-800 text-white p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-xs bg-amber-400 text-gray-950 font-bold px-2.5 py-0.5 rounded-full uppercase">
            {t('equipment')}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black mt-1">🚜 {t('equipment_rentals')}</h1>
          <p className="text-xs text-green-100">Rent Tractors, Harvesters, Rotavators & Drones. Coordinated by AgriSmart District Team.</p>
        </div>
        {user?.role === 'EQUIPMENT_PROVIDER' && (
          <button
            onClick={() => navigate('/equipment-provider-portal')}
            className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-black px-4 py-2.5 rounded-2xl text-xs flex items-center space-x-1.5 shadow-lg transition shrink-0"
          >
            <span>➕ {t('add_equipment')}</span>
          </button>
        )}
      </div>

      <AgriSmartBanner />

      {/* Filter Tabs */}
      <div className="bg-white p-4 rounded-2xl border border-agri-100 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-3">
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {['', 'TRACTOR', 'HARVESTER', 'DRONE', 'ROTAVATOR', 'CULTIVATOR'].map(t => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                typeFilter === t
                  ? 'bg-agri-700 text-white shadow'
                  : 'bg-agri-bg text-gray-700 hover:bg-agri-100'
              }`}
            >
              {t === '' ? 'All Machinery' : t}
            </button>
          ))}
        </div>

        <div className="w-full sm:w-64 relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" aria-hidden="true" />
          <input
            type="text"
            aria-label="Search machinery"
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetchEquipment()}
            placeholder="Search machinery..."
            className="w-full bg-white border border-gray-300 rounded-xl pl-9 pr-11 py-2 text-xs font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
          />
          <SpeechMicButton
            value={search}
            onResult={setSearch}
            mode="replace"
            ariaLabel="Speak to search machinery"
          />
        </div>
      </div>

      {/* Grid */}
      {!isAuthenticated ? (
        <GuestLockedNotice
          title="Machinery & Equipment Listings Locked in Guest Mode"
          role="FARMER"
        />
      ) : loading ? (
        <div className="bg-white p-12 rounded-3xl border border-agri-100 text-center text-agri-700 font-bold text-sm animate-pulse">
          Loading AgriSmart Machinery Listings...
        </div>
      ) : equipmentList.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-agri-100 text-center text-gray-500 text-sm">
          No equipment found matching criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {equipmentList.map(eq => (
            <div key={eq._id} className="bg-white rounded-3xl border border-agri-100 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition">
              
              <div>
                <div className="h-48 bg-agri-bg relative overflow-hidden">
                  <img src={eq.imageUrl} alt={eq.name} className="w-full h-full object-cover" />
                  <span className="absolute top-3 left-3 bg-agri-700 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-lg uppercase shadow">
                    {eq.equipmentType}
                  </span>
                </div>

                <div className="p-5 space-y-2">
                  <div className="flex items-center space-x-1 text-xs text-amber-700 font-bold">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>District: {eq.operatingDistrict}</span>
                  </div>

                  <h3 className="text-base font-black text-gray-900 leading-snug">{eq.name}</h3>
                  <p className="text-xs text-gray-600 line-clamp-2">{eq.specifications}</p>
                </div>
              </div>

              <div className="p-5 pt-0 space-y-3">
                <div className="pt-3 border-t border-gray-100 flex justify-between items-baseline">
                  <span className="text-xs text-gray-500 font-bold uppercase">Pricing</span>
                  <span className="text-xs font-black text-agri-700 bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-md">
                    🛡️ AgriSmart Coordinated Rate
                  </span>
                </div>

                <button
                  onClick={() => {
                    if (!requireLogin('book farm machinery & equipment', 'FARMER')) return;
                    setSelectedEq(eq);
                  }}
                  className="w-full bg-agri-700 hover:bg-agri-800 text-white font-extrabold py-2.5 rounded-xl text-xs shadow transition flex items-center justify-center space-x-1.5"
                >
                  <Tractor className="w-4 h-4" />
                  <span>Book Equipment via AgriSmart</span>
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Equipment Booking Modal */}
      {selectedEq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 sm:p-8 space-y-5 border border-agri-100">
            
            <div className="flex justify-between items-start border-b border-gray-100 pb-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase bg-agri-100 text-agri-800 px-2 py-0.5 rounded-md">
                  AgriSmart Equipment Booking
                </span>
                <h3 className="text-lg font-black text-gray-900 mt-1">{selectedEq.name}</h3>
              </div>
              <button onClick={() => setSelectedEq(null)} className="text-gray-400 hover:text-gray-600 font-bold text-xl">✕</button>
            </div>

            <form noValidate onSubmit={handleBookingSubmit} className="space-y-4">
              {bookingError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl text-xs font-bold">
                  {bookingError}
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Required Date *</label>
                  <input
                    type="date"
                    required
                    value={bookingDate}
                    onChange={e => setBookingDate(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Estimated Hours *</label>
                  <input
                    type="number"
                    required
                    value={hoursNeeded}
                    onChange={e => setHoursNeeded(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                  />
                </div>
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

              <div>
                <label htmlFor="eq-booking-notes" className="block text-xs font-bold text-gray-700 mb-1">Field Requirement & Soil Type</label>
                <div className="relative">
                  <textarea
                    id="eq-booking-notes"
                    rows={2}
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl p-2.5 pr-11 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                  />
                  <SpeechMicButton
                    value={notes}
                    onResult={setNotes}
                    mode="append"
                    position="top"
                    ariaLabel="Speak field requirement and soil type"
                  />
                </div>
              </div>

              <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-[11px] text-amber-900 space-y-1">
                <span className="font-bold block">🔒 AgriSmart Direct Protection</span>
                <p>AgriSmart District Service Team receives your requirement, verifies machinery availability, and routes the assignment.</p>
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedEq(null)}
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

export default EquipmentPage;
