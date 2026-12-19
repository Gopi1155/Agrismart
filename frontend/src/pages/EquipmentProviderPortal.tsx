import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useLoginPrompt } from '../context/LoginPromptContext';
import { RequestData } from '../types';
import AgriSmartBanner from '../components/AgriSmartBanner';
import BackButton from '../components/BackButton';
import SpeechMicButton from '../components/SpeechMicButton';
import GuestLockedNotice from '../components/GuestLockedNotice';
import { Tractor, CheckCircle2, Plus, Wrench, Shield, Phone, AlertCircle, Headphones } from 'lucide-react';

const EquipmentProviderPortal: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { requireLogin } = useLoginPrompt();
  const { t } = useLanguage();
  const [assignedRequests, setAssignedRequests] = useState<RequestData[]>([]);
  const [myEquipment, setMyEquipment] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [equipmentType, setEquipmentType] = useState('TRACTOR');
  const [modelNumber, setModelNumber] = useState('');
  const [specifications, setSpecifications] = useState('');
  const [operatingDistrict, setOperatingDistrict] = useState(user?.district || 'Guntur');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    localStorage.setItem('agrismart_selected_role', 'EQUIPMENT_PROVIDER');
    localStorage.setItem('agrismart_guest_role', 'EQUIPMENT_PROVIDER');
    fetchData();
  }, [isAuthenticated]);

  const fetchData = async () => {
    const token = localStorage.getItem('agrismart_token');
    if (!isAuthenticated || !token) {
      setAssignedRequests([]);
      setMyEquipment([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const resReq = await fetch('/api/requests', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const dataReq = await resReq.json();
      if (dataReq.success) {
        setAssignedRequests(dataReq.data);
      }

      // Fetch equipment
      const resEq = await fetch('/api/equipment', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const dataEq = await resEq.json();
      if (dataEq.success) {
        setMyEquipment(dataEq.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (reqId: string, newStatus: string, note: string) => {
    if (!requireLogin('manage equipment rental assignments', 'EQUIPMENT_PROVIDER', true)) return;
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
      if (data.success) fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddEquipment = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');

    if (!name.trim() || !operatingDistrict.trim() || !modelNumber.trim() || !specifications.trim()) {
      setMsg('Please fill in Equipment Name, Operating District, Model/Specs, and Specifications before adding.');
      return;
    }

    setSubmitting(true);

    try {
      const token = localStorage.getItem('agrismart_token');
      const res = await fetch('/api/equipment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name,
          equipmentType,
          modelNumber,
          specifications,
          ratePerHpOrHour: 'District Coordinated Rate',
          operatingDistrict,
          providerPhone: user?.phone,
          providerName: user?.name
        })
      });

      const data = await res.json();
      if (data.success) {
        setMsg('✓ Machinery successfully uploaded & registered to AgriSmart Pool!');
        setName('');
        setModelNumber('');
        setSpecifications('');
        setTimeout(() => {
          setShowAddModal(false);
          setMsg('');
          fetchData();
        }, 1200);
      } else {
        setMsg(data.message || 'Failed to upload machinery');
      }
    } catch (err: any) {
      setMsg(err.message || 'Error connecting to backend server');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

      {/* Portal Header */}
      <div className="bg-gradient-to-r from-orange-700 to-agri-800 text-white p-6 sm:p-8 rounded-3xl shadow-lg flex justify-between items-center">
        <div>
          <span className="text-xs bg-amber-400 text-gray-950 font-bold px-2.5 py-0.5 rounded-full uppercase">
            {t('equipment_portal')}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black mt-1">🚜 {t('equipment_portal')}</h1>
          <p className="text-xs text-orange-100 mt-1">Upload machinery listings & fulfill admin-coordinated farmer rentals</p>
        </div>
        <button
          onClick={() => {
            if (!requireLogin('register farm machinery for rental', 'EQUIPMENT_PROVIDER', true)) return;
            setShowAddModal(true);
          }}
          className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-black px-4 py-2.5 rounded-2xl text-xs flex items-center space-x-1.5 shadow-lg transition"
        >
          <Plus className="w-4 h-4" />
          <span>{t('add_equipment')}</span>
        </button>
      </div>

      <AgriSmartBanner />

      {!isAuthenticated ? (
        <GuestLockedNotice
          title="Equipment Fleet & Bookings Locked in Guest Mode"
          role="EQUIPMENT_PROVIDER"
        />
      ) : (
        <>
      {/* Uploaded Machinery Inventory Section */}
      <div className="bg-white p-6 rounded-3xl border border-agri-100 shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="font-extrabold text-gray-900 uppercase text-xs">My Registered Equipment Fleet</h3>
            <p className="text-[11px] text-gray-500">Visible to local farmers and Central Admin Control Panel</p>
          </div>
          <span className="bg-agri-100 text-agri-800 font-extrabold text-xs px-2.5 py-1 rounded-full">
            {myEquipment.length} Registered Machines
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {myEquipment.map(eq => (
            <div key={eq._id} className="border border-gray-200 p-4 rounded-2xl flex items-start space-x-3 bg-agri-bg">
              <div className="w-12 h-12 bg-amber-100 border border-amber-300 rounded-xl flex items-center justify-center text-xl shrink-0">
                🚜
              </div>
              <div className="space-y-1 flex-1 text-xs">
                <div className="flex justify-between items-start">
                  <h4 className="font-extrabold text-gray-900">{eq.name}</h4>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-2 py-0.5 rounded-full uppercase">
                    Available
                  </span>
                </div>
                <p className="text-gray-500">Model: {eq.modelNumber || 'Standard'}</p>
                <p className="text-[10px] text-amber-900 font-bold">🛡️ AgriSmart Coordinated Rate</p>
                <p className="text-[10px] text-gray-600">📍 District: {eq.operatingDistrict}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Assigned Requests Section */}
      <div className="space-y-4">
        <h3 className="font-extrabold text-gray-900 uppercase text-xs">Assigned AgriSmart Equipment Bookings</h3>

        {loading ? (
          <div className="bg-white p-12 rounded-3xl text-center text-xs animate-pulse">Loading assigned machinery requests...</div>
        ) : assignedRequests.length === 0 ? (
          <div className="bg-white p-8 rounded-3xl text-center text-xs text-gray-500">No machinery bookings currently assigned.</div>
        ) : (
          assignedRequests.map(req => (
            <div key={req._id} className="bg-white p-6 rounded-3xl border border-agri-100 shadow-sm space-y-3">
              <div className="flex justify-between items-start border-b pb-2">
                <div>
                  <span className="text-xs font-bold text-agri-700">{req.requestId}</span>
                  <h4 className="text-sm font-black text-gray-900">{req.equipmentDetails?.name || req.equipmentName || 'Equipment Booking'}</h4>
                </div>
                <span className="text-xs font-bold uppercase bg-orange-50 text-orange-800 px-2.5 py-1 rounded-lg border border-orange-200">
                  {req.status.replace(/_/g, ' ')}
                </span>
              </div>

              <div className="text-xs space-y-1.5 text-gray-700 bg-amber-50/60 p-3 rounded-2xl border border-amber-200/60">
                <p>👤 <strong>Requested For:</strong> {req.farmerName || 'District Farmer'} (Location: {req.location?.village}, {req.location?.mandal}, {req.location?.district})</p>
                <p className="text-[11px] text-amber-900 font-semibold flex items-center space-x-1">
                  <Headphones className="w-3.5 h-3.5 text-agri-700 shrink-0" />
                  <span><strong>Middleman Protection:</strong> Direct customer contact & field dispatch coordinated via AgriSmart Central Admin Hub.</span>
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t">
                <button
                  onClick={() => handleUpdateStatus(req._id, 'AVAILABILITY_CONFIRMED', 'Equipment Provider confirmed machinery & operator readiness')}
                  className="bg-agri-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl"
                >
                  ✓ Accept Booking Assignment
                </button>
                <button
                  onClick={() => handleUpdateStatus(req._id, 'COMPLETED', 'Machinery field work successfully executed')}
                  className="bg-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl"
                >
                  🏁 Mark Field Work Completed
                </button>
              </div>
            </div>
          ))
        )}
      </div>
        </>
      )}

      {/* Modal: Add New Equipment */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl relative border border-agri-100 max-h-[88vh] flex flex-col my-auto overflow-hidden">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center p-5 sm:p-6 border-b border-gray-100 shrink-0 bg-white">
              <div className="flex items-center space-x-2">
                <div className="w-9 h-9 bg-amber-100 rounded-xl flex items-center justify-center text-lg">🚜</div>
                <h3 className="font-black text-gray-900 text-base">Add New Equipment to Rental Pool</h3>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600 font-bold text-lg cursor-pointer">✕</button>
            </div>

            {msg && (
              <div className="px-5 sm:px-6 pt-3 shrink-0">
                <div className={`p-3 rounded-xl text-xs font-bold ${msg.includes('✓') ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800'}`}>
                  {msg}
                </div>
              </div>
            )}

            {/* Scrollable Form Body */}
            <form noValidate id="add-equipment-form" onSubmit={handleAddEquipment} className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-4 text-xs scrollbar-thin">
              <div>
                <label htmlFor="eq-prov-name" className="block font-bold text-gray-700 mb-1">Equipment Name *</label>
                <div className="relative">
                  <input
                    id="eq-prov-name"
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="e.g. Mahindra 575 DI 45 HP Tractor"
                    className="w-full bg-white border border-gray-300 rounded-xl pl-3 pr-11 py-2 text-sm font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                  />
                  <SpeechMicButton
                    value={name}
                    onResult={setName}
                    mode="replace"
                    ariaLabel="Speak equipment name"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Category / Type</label>
                  <select
                    value={equipmentType}
                    onChange={e => setEquipmentType(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                  >
                    <option value="TRACTOR">Tractor</option>
                    <option value="HARVESTER">Combine Harvester</option>
                    <option value="DRONE">Spraying Drone</option>
                    <option value="ROTAVATOR">Rotavator</option>
                    <option value="CULTIVATOR">Cultivator / Tiller</option>
                    <option value="OTHER">Other Machinery</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Operating District</label>
                  <input
                    type="text"
                    required
                    value={operatingDistrict}
                    onChange={e => setOperatingDistrict(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Model / Specs</label>
                <input
                  type="text"
                  value={modelNumber}
                  onChange={e => setModelNumber(e.target.value)}
                  placeholder="e.g. 2024 Heavy Duty"
                  className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="eq-prov-specs" className="block font-bold text-gray-700 mb-1">Specifications / Notes</label>
                <div className="relative">
                  <textarea
                    id="eq-prov-specs"
                    rows={2}
                    value={specifications}
                    onChange={e => setSpecifications(e.target.value)}
                    placeholder="e.g. Includes experienced driver and fuel"
                    className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 pr-11 text-xs font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                  />
                  <SpeechMicButton
                    value={specifications}
                    onResult={setSpecifications}
                    mode="append"
                    position="top"
                    ariaLabel="Speak equipment specifications or notes"
                  />
                </div>
              </div>
            </form>

            {/* Permanent Fixed Footer */}
            <div className="p-4 sm:p-5 border-t border-gray-100 bg-gray-50/90 shrink-0 flex items-center gap-3 shadow-[0_-4px_16px_rgba(0,0,0,0.04)]">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="w-1/2 py-3 bg-white border border-gray-300 text-gray-700 rounded-xl text-xs font-bold hover:bg-gray-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="add-equipment-form"
                disabled={submitting}
                className="w-1/2 py-3 bg-[#16A34A] hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md hover:shadow-lg transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Adding Equipment...' : '➕ Add Equipment'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default EquipmentProviderPortal;
