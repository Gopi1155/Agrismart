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
import { Wrench, Plus, CheckCircle2, Shield, Phone, AlertCircle, Headphones } from 'lucide-react';

const ServiceProviderPortal: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { requireLogin } = useLoginPrompt();
  const { t } = useLanguage();
  const [assignedRequests, setAssignedRequests] = useState<RequestData[]>([]);
  const [myServices, setMyServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('SOIL_TESTING');
  const [serviceTarget, setServiceTarget] = useState<'FARMER_SERVICES' | 'PROVIDER_MAINTENANCE'>('FARMER_SERVICES');
  const [estimatedPrice, setEstimatedPrice] = useState('');
  const [description, setDescription] = useState('');
  const [operatingDistrict, setOperatingDistrict] = useState(user?.district || 'Guntur');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    localStorage.setItem('agrismart_selected_role', 'SERVICE_PROVIDER');
    localStorage.setItem('agrismart_guest_role', 'SERVICE_PROVIDER');
    if (!isAuthenticated) {
      setAssignedRequests([]);
      setMyServices([]);
      setLoading(false);
      return;
    }
    fetchData();

    // Auto-poll assigned requests every 3s
    const interval = setInterval(() => {
      fetchDataSilently();
    }, 3000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const fetchData = async () => {
    setLoading(true);
    await fetchDataSilently();
    setLoading(false);
  };

  const fetchDataSilently = async () => {
    const token = localStorage.getItem('agrismart_token');
    if (!isAuthenticated || !token) {
      setAssignedRequests([]);
      setMyServices([]);
      return;
    }
    try {
      const resReq = await fetch('/api/requests', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const dataReq = await resReq.json();
      if (dataReq.success && Array.isArray(dataReq.data)) {
        setAssignedRequests(dataReq.data);
      }

      // Fetch services
      const resSrv = await fetch('/api/services', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const dataSrv = await resSrv.json();
      if (dataSrv.success && Array.isArray(dataSrv.data)) {
        setMyServices(dataSrv.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateStatus = async (reqId: string, newStatus: string, note: string) => {
    if (!requireLogin('manage assigned technical service bookings', 'SERVICE_PROVIDER', true)) return;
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

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');

    if (!title.trim() || !estimatedPrice.trim() || !operatingDistrict.trim() || !description.trim()) {
      setMsg('Please fill in Service Title, Estimated Price Rate, Operating District, and Description before uploading.');
      return;
    }

    setSubmitting(true);

    try {
      const token = localStorage.getItem('agrismart_token');
      const res = await fetch('/api/services', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          category,
          serviceTarget,
          estimatedPrice,
          description,
          operatingDistrict,
          providerPhone: user?.phone,
          providerName: user?.name
        })
      });

      const data = await res.json();
      if (data.success) {
        setMsg('✓ Technical service registered & uploaded to AgriSmart Pool!');
        setTitle('');
        setDescription('');
        setTimeout(() => {
          setShowAddModal(false);
          setMsg('');
          fetchData();
        }, 1200);
      } else {
        setMsg(data.message || 'Failed to upload service');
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
      <div className="bg-gradient-to-r from-purple-700 to-agri-800 text-white p-6 sm:p-8 rounded-3xl shadow-lg flex justify-between items-center">
        <div>
          <span className="text-xs bg-amber-400 text-gray-950 font-bold px-2.5 py-0.5 rounded-full uppercase">
            {t('service_portal')}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black mt-1">🛠️ {t('service_portal')}</h1>
          <p className="text-xs text-purple-100 mt-1">Upload technical services & fulfill admin-assigned farmer requests</p>
        </div>
        <button
          onClick={() => {
            if (!requireLogin('add technical agricultural service packages', 'SERVICE_PROVIDER', true)) return;
            setShowAddModal(true);
          }}
          className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-black px-4 py-2.5 rounded-2xl text-xs flex items-center space-x-1.5 shadow-lg transition"
        >
          <Plus className="w-4 h-4" />
          <span>{t('add_service')}</span>
        </button>
      </div>

      <AgriSmartBanner />

      {!isAuthenticated ? (
        <GuestLockedNotice
          title="Service Listings & Assigned Jobs Locked in Guest Mode"
          role="SERVICE_PROVIDER"
        />
      ) : (
        <>
      {/* Uploaded Services Listing */}
      <div className="bg-white p-6 rounded-3xl border border-agri-100 shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="font-extrabold text-gray-900 uppercase text-xs">My Registered Technical Services</h3>
            <p className="text-[11px] text-gray-500">Visible to farmers and Central Admin Control Panel</p>
          </div>
          <span className="bg-purple-100 text-purple-800 font-extrabold text-xs px-2.5 py-1 rounded-full">
            {myServices.length} Active Services
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {myServices.map(srv => (
            <div key={srv._id} className="border border-gray-200 p-4 rounded-2xl flex items-start space-x-3 bg-agri-bg">
              <div className="w-12 h-12 bg-purple-100 border border-purple-300 rounded-xl flex items-center justify-center text-xl shrink-0">
                🛠️
              </div>
              <div className="space-y-1 flex-1 text-xs">
                <div className="flex justify-between items-start gap-1">
                  <h4 className="font-extrabold text-gray-900">{srv.title}</h4>
                  <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase shrink-0 ${
                    srv.serviceTarget === 'PROVIDER_MAINTENANCE' 
                      ? 'bg-amber-100 text-amber-900 border border-amber-300' 
                      : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                  }`}>
                    {srv.serviceTarget === 'PROVIDER_MAINTENANCE' ? '🚜 Fleet Maint.' : '🌾 Field Service'}
                  </span>
                </div>
                <p className="text-gray-500 line-clamp-2">{srv.description}</p>
                <p className="font-black text-purple-900">{srv.estimatedPrice}</p>
                <p className="text-[10px] text-gray-600">📍 District: {srv.operatingDistrict}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Assigned Requests Section */}
      <div className="space-y-4">
        <h3 className="font-extrabold text-gray-900 uppercase text-xs">Assigned AgriSmart Field Service Requests</h3>

        {loading ? (
          <div className="bg-white p-12 rounded-3xl text-center text-xs animate-pulse">Loading assigned service requests...</div>
        ) : assignedRequests.length === 0 ? (
          <div className="bg-white p-8 rounded-3xl text-center text-xs text-gray-500">No service jobs currently assigned.</div>
        ) : (
          assignedRequests.map(req => (
            <div key={req._id} className="bg-white p-6 rounded-3xl border border-agri-100 shadow-sm space-y-3">
              <div className="flex justify-between items-start border-b pb-2">
                <div>
                  <span className="text-xs font-bold text-agri-700">{req.requestId}</span>
                  <h4 className="text-sm font-black text-gray-900">{req.serviceDetails?.title || req.serviceCategory || 'Agronomic Service'}</h4>
                </div>
                <span className="text-xs font-bold uppercase bg-purple-50 text-purple-800 px-2.5 py-1 rounded-lg border border-purple-200">
                  {req.status.replace(/_/g, ' ')}
                </span>
              </div>

              <div className="text-xs space-y-1.5 text-gray-700 bg-purple-50/60 p-3 rounded-2xl border border-purple-200/60">
                <p>👤 <strong>Requested For:</strong> {req.farmerName || 'District Farmer'} (Location: {req.location?.village}, {req.location?.mandal}, {req.location?.district})</p>
                <p className="text-[11px] text-purple-950 font-semibold flex items-center space-x-1">
                  <Headphones className="w-3.5 h-3.5 text-purple-700 shrink-0" />
                  <span><strong>Middleman Protection:</strong> Direct customer contact & field visit scheduling coordinated via AgriSmart Central Admin Hub.</span>
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t">
                <button
                  onClick={() => handleUpdateStatus(req._id, 'AVAILABILITY_CONFIRMED', 'Service Specialist confirmed appointment slot')}
                  className="bg-agri-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl"
                >
                  ✓ Accept Service Job
                </button>
                <button
                  onClick={() => handleUpdateStatus(req._id, 'COMPLETED', 'Agronomic service execution completed')}
                  className="bg-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl"
                >
                  🏁 Service Completed
                </button>
              </div>
            </div>
          ))
        )}
      </div>
        </>
      )}

      {/* Modal: Upload New Service */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl relative border border-agri-100 max-h-[88vh] flex flex-col my-auto overflow-hidden">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center p-5 sm:p-6 border-b border-gray-100 shrink-0 bg-white">
              <div className="flex items-center space-x-2">
                <div className="w-9 h-9 bg-purple-100 rounded-xl flex items-center justify-center text-lg">🛠️</div>
                <h3 className="font-black text-gray-900 text-base">Upload Technical Agronomic Service</h3>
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
            <form noValidate id="add-service-form" onSubmit={handleAddService} className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-4 text-xs scrollbar-thin">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Service Target Audience *</label>
                <select
                  value={serviceTarget}
                  onChange={e => setServiceTarget(e.target.value as any)}
                  className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                >
                  <option value="FARMER_SERVICES">🌾 Farmer Field Service (Soil Testing, Drone Spraying, Labor)</option>
                  <option value="PROVIDER_MAINTENANCE">🚜 Fleet & Equipment Maintenance (Tractor Overhaul, Drone Calibration)</option>
                </select>
              </div>

              <div>
                <label htmlFor="srv-prov-title" className="block font-bold text-gray-700 mb-1">Service Title *</label>
                <div className="relative">
                  <input
                    id="srv-prov-title"
                    type="text"
                    required
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="e.g. 12-Parameter Lab Soil & Nutrient Testing"
                    className="w-full bg-white border border-gray-300 rounded-xl pl-3 pr-11 py-2 text-sm font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                  />
                  <SpeechMicButton
                    value={title}
                    onResult={setTitle}
                    mode="replace"
                    ariaLabel="Speak service title"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                  >
                    <option value="SOIL_TESTING">Soil Testing</option>
                    <option value="DRONE_SPRAYING">Drone Spraying</option>
                    <option value="PEST_CONTROL">Pest Inspection & Control</option>
                    <option value="FARM_LABOR">Skilled Farm Labor Crew</option>
                    <option value="EQUIPMENT_REPAIR">Tractor/Machine Repair</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Estimated Price Rate *</label>
                  <input
                    type="text"
                    required
                    value={estimatedPrice}
                    onChange={e => setEstimatedPrice(e.target.value)}
                    placeholder="e.g. ₹450 / Soil Sample"
                    className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-bold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                  />
                </div>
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

              <div>
                <label htmlFor="srv-prov-desc" className="block font-bold text-gray-700 mb-1">Service Description & Scope</label>
                <div className="relative">
                  <textarea
                    id="srv-prov-desc"
                    rows={3}
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Describe soil parameters tested, chemical sprays applied, or labor availability"
                    className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 pr-11 text-xs font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                  />
                  <SpeechMicButton
                    value={description}
                    onResult={setDescription}
                    mode="append"
                    position="top"
                    ariaLabel="Speak service description and scope"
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
                form="add-service-form"
                disabled={submitting}
                className="w-1/2 py-3 bg-[#16A34A] hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md hover:shadow-lg transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Uploading...' : '✓ Upload Service'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default ServiceProviderPortal;
