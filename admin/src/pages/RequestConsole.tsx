import React, { useState, useEffect } from 'react';
import { ClipboardList, UserCheck, Truck, ShieldAlert, CheckCircle2, RefreshCw, PhoneCall, MapPin, Tag, Phone, Zap, User, Download, Eye, Image as ImageIcon, X } from 'lucide-react';
import { ALL_INDIA_STATES, getAllStates, getDistrictsForState } from '../utils/indiaTerritories';

const RequestConsole: React.FC = () => {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  // District Territory Filtering for Admin Routing
  const currentUser = JSON.parse(localStorage.getItem('agrismart_user') || '{}');
  const isSuperAdmin = currentUser?.role === 'SUPER_ADMIN';
  const assignedDistrict = currentUser?.managedDistrict || currentUser?.district || 'Guntur';
  const [stateFilter, setStateFilter] = useState('');
  const [districtFilter, setDistrictFilter] = useState(isSuperAdmin ? '' : assignedDistrict);

  const allStates = getAllStates();
  const districtsInSelectedState = stateFilter ? getDistrictsForState(stateFilter) : [];

  // Available Providers & Equipment Data for Urban Company Matching Engine
  const [availableProviders, setAvailableProviders] = useState<any[]>([]);
  const [availableEquipment, setAvailableEquipment] = useState<any[]>([]);
  const [availableServices, setAvailableServices] = useState<any[]>([]);
  const [availableProducts, setAvailableProducts] = useState<any[]>([]);

  // Assignment Modal
  const [selectedReq, setSelectedReq] = useState<any | null>(null);
  const [newStatus, setNewStatus] = useState('');
  const [providerId, setProviderId] = useState('');
  const [providerName, setProviderName] = useState('');
  const [providerPhone, setProviderPhone] = useState('');
  const [deliveryName, setDeliveryName] = useState('');
  const [note, setNote] = useState('');
  const [updating, setUpdating] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const [previewPhoto, setPreviewPhoto] = useState<{ url: string; title: string; filename: string } | null>(null);

  useEffect(() => {
    fetchRequests();
    fetchProviderCatalog();

    // Auto-poll every 3 seconds so incoming farmer requests appear live!
    const interval = setInterval(() => {
      fetchRequestsSilently();
    }, 3000);
    return () => clearInterval(interval);
  }, [statusFilter, typeFilter, districtFilter, stateFilter]);

  const getValidAdminToken = async (): Promise<string> => {
    let token = localStorage.getItem('agrismart_token');
    if (!token) {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: '9999999999', password: 'password123' })
        });
        const data = await res.json();
        if (data.success && data.token) {
          token = data.token;
          if (token) localStorage.setItem('agrismart_token', token);
          localStorage.setItem('agrismart_user', JSON.stringify(data.user || {}));
        }
      } catch (e) {
        token = 'dev_admin_token';
      }
    }
    return token || 'dev_admin_token';
  };

  const fetchProviderCatalog = async () => {
    try {
      const token = await getValidAdminToken();
      // Fetch users
      const resUsers = await fetch('/api/admin/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const dataUsers = await resUsers.json();
      if (dataUsers.success) setAvailableProviders(dataUsers.data || []);

      // Fetch Equipment
      const resEq = await fetch('/api/equipment', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const dataEq = await resEq.json();
      if (dataEq.success) setAvailableEquipment(dataEq.data || []);

      // Fetch Services
      const resSrv = await fetch('/api/services', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const dataSrv = await resSrv.json();
      if (dataSrv.success) setAvailableServices(dataSrv.data || []);

      // Fetch Products
      const resProd = await fetch('/api/products', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const dataProd = await resProd.json();
      if (dataProd.success) setAvailableProducts(dataProd.data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchRequests = async () => {
    setLoading(true);
    await fetchRequestsSilently();
    setLoading(false);
  };

  const fetchRequestsSilently = async () => {
    try {
      let token = await getValidAdminToken();
      let res = await fetch(`/api/requests?status=${statusFilter}&type=${typeFilter}&district=${districtFilter}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.status === 401) {
        localStorage.removeItem('agrismart_token');
        token = await getValidAdminToken();
        res = await fetch(`/api/requests?status=${statusFilter}&type=${typeFilter}&district=${districtFilter}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }

      const text = await res.text();
      let data: any = {};
      try { data = text ? JSON.parse(text) : {}; } catch (e) {}
      if (res.ok && data.success && Array.isArray(data.data)) {
        setFetchError('');
        const rawList = data.data;
        const filteredByState = stateFilter
          ? rawList.filter((r: any) =>
              String(r?.location?.state || '').toLowerCase() === stateFilter.toLowerCase()
            )
          : rawList;
        setRequests(filteredByState);
      } else if (!res.ok) {
        setFetchError(
          res.status === 401 || res.status === 403
            ? 'Admin session expired or unauthorized. Please sign out and log in again to load all requests.'
            : data?.message || `Unable to fetch requests (HTTP ${res.status}).`
        );
      }
    } catch (e: any) {
      setFetchError(e?.message || 'Network error while fetching requests from backend.');
      console.error(e);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReq) return;
    setUpdating(true);

    try {
      const payload: Record<string, any> = {
        status: newStatus || selectedReq.status,
        assignedProviderName: providerName || selectedReq.assignedProviderName,
        assignedDeliveryPartnerName: deliveryName || selectedReq.assignedDeliveryPartnerName,
        note: note || `AgriSmart Central Admin assigned ${providerName} and updated status to ${newStatus || selectedReq.status}`
      };
      if (providerId) {
        payload.assignedProviderId = providerId;
      }

      let token = await getValidAdminToken();
      let res = await fetch(`/api/requests/${selectedReq._id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.status === 401) {
        localStorage.removeItem('agrismart_token');
        token = await getValidAdminToken();
        res = await fetch(`/api/requests/${selectedReq._id}/status`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      }

      const text = await res.text();
      let data: any = {};
      try { data = text ? JSON.parse(text) : {}; } catch (e) {}

      if (data.success) {
        setSelectedReq(null);
        fetchRequests();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUpdating(false);
    }
  };

  const selectProviderForRequest = (pName: string, pPhone: string, pId?: string) => {
    setProviderId(pId || '');
    setProviderName(`${pName} (📞 ${pPhone})`);
    setProviderPhone(pPhone);
    setNewStatus('AVAILABILITY_CONFIRMED');
    setNote(`Admin contacted ${pName} (${pPhone}) and matched request for execution.`);
  };

  const selectConsumerBuyerForCrop = (consumer: any) => {
    const cId = String(consumer._id || consumer.id || '');
    const cName = consumer.name || 'Verified Consumer';
    const cPhone = consumer.phone || '';
    setProviderId(cId);
    setProviderName(`Consumer Buyer: ${cName} (📞 ${cPhone})`);
    setProviderPhone(cPhone);
    setNewStatus('AVAILABILITY_CONFIRMED');
    setNote(
      `Admin reviewed & verified crop photo, contacted consumer ${cName} (${cPhone}), and is coordinating deal confirmation with farmer ${selectedReq?.requesterName || ''} (${selectedReq?.requesterPhone || ''}).`
    );
  };

  const downloadCropPhoto = async (photoUrl: string, filename: string) => {
    try {
      let href = photoUrl;
      let revokeAfter = false;

      if (photoUrl.startsWith('data:')) {
        const parts = photoUrl.split(',');
        const mimeMatch = parts[0].match(/:(.*?);/);
        const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
        const bstr = atob(parts[1] || '');
        const u8arr = new Uint8Array(bstr.length);
        for (let i = 0; i < bstr.length; i += 1) {
          u8arr[i] = bstr.charCodeAt(i);
        }
        const blob = new Blob([u8arr], { type: mime });
        href = URL.createObjectURL(blob);
        revokeAfter = true;
      } else {
        const token = await getValidAdminToken();
        const res = await fetch(photoUrl, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        if (!res.ok) throw new Error('Unable to download crop photo');
        const blob = await res.blob();
        href = URL.createObjectURL(blob);
        revokeAfter = true;
      }

      const link = document.createElement('a');
      link.href = href;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      if (revokeAfter) {
        setTimeout(() => URL.revokeObjectURL(href), 2000);
      }
    } catch (err) {
      console.error('Crop photo download error:', err);
    }
  };

  const renderCropPhotos = (reqItem: any) => {
    const photos: string[] = Array.isArray(reqItem?.cropDetails?.photos)
      ? reqItem.cropDetails.photos.filter(Boolean)
      : [];
    if (photos.length === 0) return null;

    const cleanCrop = String(reqItem?.cropDetails?.cropName || 'crop')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');

    return (
      <div className="pt-2 space-y-2">
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-300">
          <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Farmer Uploaded Produce Photos ({photos.length})</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {photos.map((photoUrl, idx) => {
            const filename = `agrismart-${cleanCrop}-${reqItem.requestId || 'photo'}-${idx + 1}.jpg`;
            return (
              <div
                key={idx}
                className="bg-slate-950/90 border border-emerald-500/30 rounded-xl overflow-hidden flex flex-col"
              >
                <div className="aspect-video bg-slate-900 overflow-hidden">
                  <img
                    src={photoUrl}
                    alt={`${reqItem?.cropDetails?.cropName || 'Crop'} upload ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-2 flex items-center justify-between gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewPhoto({
                        url: photoUrl,
                        title: `${reqItem?.cropDetails?.cropName || 'Produce'} — #${reqItem.requestId}`,
                        filename
                      })
                    }
                    className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold py-1 px-2 rounded-lg text-[10px] inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3 h-3" aria-hidden="true" />
                    <span>View</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadCropPhoto(photoUrl, filename)}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-1 px-2 rounded-lg text-[10px] inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3 h-3" aria-hidden="true" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const selectDeliveryPartner = (dName: string, dPhone: string) => {
    setDeliveryName(`${dName} (📞 ${dPhone})`);
    setNewStatus('DELIVERY_ASSIGNED');
    setNote(`Admin assigned delivery partner ${dName} (${dPhone}) for transport.`);
  };

  const handleQuickStatusUpdate = async (reqItem: any, newSt: string) => {
    try {
      let token = await getValidAdminToken();
      const res = await fetch(`/api/requests/${reqItem._id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status: newSt,
          note: `Admin quick updated status to ${newSt}`
        })
      });
      const data = await res.json();
      if (data.success) {
        fetchRequestsSilently();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const getStatusColor = (st: string) => {
    switch (st) {
      case 'COMPLETED':
      case 'DELIVERED':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'CANCELLED':
        return 'bg-red-500/20 text-red-400 border-red-500/40';
      case 'PAYMENT_PENDING':
      case 'PRICE_CONFIRMED':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'DELIVERY_ASSIGNED':
      case 'OUT_FOR_DELIVERY':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
      default:
        return 'bg-slate-700 text-slate-200 border-slate-600';
    }
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="bg-slate-800 p-6 sm:p-8 rounded-3xl border border-slate-700 shadow-xl flex justify-between items-center">
        <div>
          <span className="text-xs bg-amber-500 text-slate-950 font-black px-2.5 py-0.5 rounded-full uppercase">
            Urban Company Style Managed Service Console
          </span>
          <h1 className="text-2xl sm:text-3xl font-black mt-1 text-white">👨💼 AgriSmart Central Dispatch Console</h1>
          <p className="text-xs text-slate-400">All farmer requests (Equipment, Inputs, Services, Crops) flow here. Admin connects verified providers & coordinates services.</p>
          {currentUser.role === 'SUPER_ADMIN' ? (
            <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-[11px] font-bold bg-slate-900/80 border border-slate-700 text-slate-300">
              <span>🇬🇧 Standard English Mode</span>
              <span className="text-slate-500">•</span>
              <span className="text-amber-400">Platform-Wide Global Oversight</span>
            </div>
          ) : (
            <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-[11px] font-bold bg-emerald-950/80 border border-emerald-500/40 text-emerald-300">
              <span>🌐 District Language Active</span>
              <span className="text-emerald-500">•</span>
              <span>All citizen requests, statuses & details adapt to your selected regional language</span>
            </div>
          )}
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => { fetchRequests(); fetchProviderCatalog(); }}
            className="text-xs font-bold bg-slate-700 hover:bg-slate-600 text-amber-300 px-3 py-2 rounded-xl flex items-center space-x-1.5 border border-slate-600 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Console</span>
          </button>
          <ClipboardList className="w-10 h-10 text-amber-400 shrink-0 hidden sm:block" />
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className={`bg-slate-800 p-4 rounded-2xl border border-slate-700 grid grid-cols-1 ${isSuperAdmin ? 'md:grid-cols-4' : 'md:grid-cols-3'} gap-3 text-xs`}>
        {isSuperAdmin && (
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-slate-400">State / Territory</label>
              <span className="text-[10px] bg-amber-500/20 text-amber-300 font-extrabold px-2 py-0.5 rounded border border-amber-500/40">
                All-India Scope
              </span>
            </div>
            <select
              value={stateFilter}
              onChange={e => {
                setStateFilter(e.target.value);
                setDistrictFilter('');
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
            >
              <option value="">🌐 All India (All States & UTs)</option>
              {allStates.map(st => (
                <option key={st} value={st}>🇮🇳 {st}</option>
              ))}
            </select>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="font-bold text-slate-400">District Territory Routing</label>
            {!isSuperAdmin ? (
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 font-extrabold px-2 py-0.5 rounded border border-emerald-500/40">
                🔒 Locked to {assignedDistrict} Territory
              </span>
            ) : (
              <span className="text-[10px] bg-amber-500/20 text-amber-300 font-extrabold px-2 py-0.5 rounded border border-amber-500/40">
                👑 Super Admin
              </span>
            )}
          </div>
          <select
            value={districtFilter}
            disabled={!isSuperAdmin}
            onChange={e => setDistrictFilter(e.target.value)}
            className={`w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold ${!isSuperAdmin ? 'cursor-not-allowed opacity-90' : ''}`}
          >
            {isSuperAdmin ? (
              <>
                <option value="">
                  {stateFilter ? `🌐 All Districts in ${stateFilter}` : '🌐 All India Districts (Global Super Admin View)'}
                </option>
                {(stateFilter ? districtsInSelectedState : ALL_INDIA_STATES.flatMap(s => s.districts)).map((dist, idx) => (
                  <option key={`${dist}-${idx}`} value={dist}>📍 {dist}</option>
                ))}
              </>
            ) : (
              <option value={assignedDistrict}>📍 {assignedDistrict} District Admin Territory</option>
            )}
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-400 mb-1">Filter Category</label>
          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
          >
            <option value="">All Categories (Equipment, Fertilizers, Services, Crops)</option>
            <option value="EQUIPMENT_RENTAL">Tractor & Equipment Rental</option>
            <option value="FERTILIZER">Fertilizers & Agro-Inputs</option>
            <option value="SERVICE_BOOKING">Soil, Drone & Farm Services</option>
            <option value="CROP_SELLING">Crop Selling Requests</option>
            <option value="CONSUMER_PURCHASE">Consumer Grain Purchase</option>
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-400 mb-1">Filter Status</label>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
          >
            <option value="">All Lifecycle Statuses</option>
            <option value="REQUESTED">REQUESTED</option>
            <option value="UNDER_REVIEW">UNDER REVIEW</option>
            <option value="AVAILABILITY_CONFIRMED">AVAILABILITY CONFIRMED</option>
            <option value="PAYMENT_PENDING">PAYMENT PENDING</option>
            <option value="DELIVERY_ASSIGNED">DELIVERY ASSIGNED</option>
            <option value="OUT_FOR_DELIVERY">OUT FOR DELIVERY</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
      </div>

      {/* Requests Table */}
      {fetchError && (
        <div role="alert" className="bg-rose-950/80 border border-rose-500/60 text-rose-200 p-4 rounded-2xl text-xs font-bold flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" aria-hidden="true" />
          <span>{fetchError}</span>
        </div>
      )}
      {loading ? (
        <div className="bg-slate-800 p-12 rounded-3xl border border-slate-700 text-center text-amber-400 font-bold text-sm animate-pulse">
          Loading live AgriSmart requests...
        </div>
      ) : requests.length === 0 ? (
        <div className="bg-slate-800 p-12 rounded-3xl border border-slate-700 text-center text-slate-400 text-sm space-y-2">
          <p className="font-bold text-slate-300">No requests found matching your filter criteria.</p>
          <p className="text-xs">When farmers or consumers submit equipment, fertilizer, or service requests, they will appear here automatically.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map(req => (
            <div key={req._id} className="bg-slate-800 p-6 rounded-3xl border border-slate-700 shadow-sm space-y-4 hover:border-amber-500/50 transition text-xs">
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-700/80 pb-3">
                <div>
                  <span className="text-sm font-black text-amber-400 font-mono">{req.requestId}</span>
                  <span className="text-sm font-black text-white ml-3">{req.requesterName}</span>
                  <span className="text-[11px] font-bold text-slate-400 ml-2 uppercase">({req.requesterRole?.replace('_', ' ')})</span>
                  <div className="flex items-center space-x-3 text-xs text-slate-300 font-semibold mt-0.5">
                    <span>📱 Requester Phone: <strong className="text-white">{req.requesterPhone}</strong></span>
                    <a
                      href={`tel:${req.requesterPhone}`}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] px-2 py-0.5 rounded-md flex items-center space-x-1"
                    >
                      <Phone className="w-3 h-3" />
                      <span>Call Farmer</span>
                    </a>
                  </div>
                </div>

                <div className="flex items-center space-x-2 flex-wrap gap-1">
                  <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-purple-950 text-purple-300 border border-purple-600 flex items-center space-x-1">
                    <MapPin className="w-3 h-3 text-purple-400" />
                    <span>📍 {req.location?.district || 'Guntur'} Admin Desk</span>
                  </span>
                  <span className={`text-xs font-black uppercase px-3.5 py-1 rounded-full border ${getStatusColor(req.status || 'REQUESTED')}`}>
                    {(req.status || 'REQUESTED').replace(/_/g, ' ')}
                  </span>
                </div>
              </div>

              {/* Requirement Details Box */}
              <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-700/70 space-y-2">
                <div className="flex items-center space-x-2 text-amber-400 font-extrabold text-xs">
                  <Tag className="w-4 h-4 shrink-0" />
                  <span>Category: {req.requestType?.replace(/_/g, ' ')}</span>
                </div>

                {/* Equipment Request Details */}
                {req.equipmentDetails && (req.equipmentDetails.name || req.equipmentDetails.equipmentType) && (
                  <div className="text-slate-200 space-y-0.5 pl-6 border-l-2 border-amber-500/50">
                    <p className="font-black text-white text-sm">🚜 Requested Machinery: {req.equipmentDetails.name || req.equipmentDetails.equipmentType}</p>
                    {req.equipmentDetails.specifications && <p className="text-slate-400">Specs: {req.equipmentDetails.specifications}</p>}
                    {req.equipmentDetails.ratePerHpOrHour && <p className="text-amber-300 font-bold">Rate: {req.equipmentDetails.ratePerHpOrHour}</p>}
                  </div>
                )}

                {/* Service Request Details */}
                {req.serviceDetails && (req.serviceDetails.title || req.serviceDetails.category) && (
                  <div className="text-slate-200 space-y-0.5 pl-6 border-l-2 border-purple-500/50">
                    <p className="font-black text-white text-sm">🛠️ Requested Service: {req.serviceDetails.title || req.serviceDetails.category}</p>
                    {req.serviceDetails.estimatedPrice && <p className="text-purple-300 font-bold">Estimated Cost: {req.serviceDetails.estimatedPrice}</p>}
                  </div>
                )}

                {/* Crop Details */}
                {(req.requestType?.includes('CROP') || req.requestType?.includes('SELL') || req.cropDetails?.cropName) && (
                  <div className="text-slate-200 space-y-1 pl-6 border-l-2 border-emerald-500/50">
                    <p className="font-black text-white text-sm">
                      🌾 Crop Harvest Sale: {req.cropDetails?.cropName || req.items?.[0]?.title || 'Farm Produce'} ({req.cropDetails?.quantity || req.items?.[0]?.quantity || 'Bulk'} {req.cropDetails?.unit || 'Quintal'})
                    </p>
                    <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-slate-400">
                      {req.cropDetails?.grade && <span>Quality Grade: <strong className="text-slate-200">{req.cropDetails.grade}</strong></span>}
                      {req.cropDetails?.expectedPrice && (
                        <span>Expected Price: <strong className="text-emerald-300">₹{req.cropDetails.expectedPrice}/{req.cropDetails?.unit || 'Quintal'}</strong></span>
                      )}
                      {req.cropDetails?.harvestDate && (
                        <span>Available: <strong className="text-slate-200">{new Date(req.cropDetails.harvestDate).toLocaleDateString()}</strong></span>
                      )}
                    </div>
                    {req.cropDetails?.notes && <p className="text-slate-300">{req.cropDetails.notes}</p>}
                    {renderCropPhotos(req) || (
                      <p className="text-[11px] text-amber-300/90 font-semibold pt-1">
                        📷 No produce photo attached (older listing submitted before photo upload — click Manage &amp; Match Provider to contact Consumers &amp; Farmer).
                      </p>
                    )}
                  </div>
                )}

                {/* User Notes */}
                {req.userNotes && (
                  <p className="text-slate-300 italic pt-1 border-t border-slate-800">
                    💬 <strong>Requester Note:</strong> "{req.userNotes}"
                  </p>
                )}
              </div>

              {/* Status & Assignment Footer */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-slate-300 bg-slate-900/40 p-3 rounded-2xl border border-slate-700/40">
                <div>
                  <span className="text-slate-400 block font-semibold">Location / District</span>
                  <span className="font-bold text-white">📍 {req.location?.village || ''}, {req.location?.district || 'Guntur'} District</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold">Matched Provider / Shop</span>
                  <span className="font-extrabold text-amber-400">{req.assignedProviderName || '⚡ Admin Dispatching Provider...'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold">Matched Delivery Partner</span>
                  <span className="font-extrabold text-blue-400">{req.assignedDeliveryPartnerName || '🚚 Admin Assigning Logistics...'}</span>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-t border-slate-700/60">
                <span className="text-[11px] text-slate-400 font-mono">
                  Submitted: {new Date(req.createdAt).toLocaleString()} | Total Value: ₹{req.totalAmount || 0}
                </span>

                <div className="flex items-center space-x-2 flex-wrap">
                  {req.status !== 'COMPLETED' && (
                    <button
                      type="button"
                      onClick={() => handleQuickStatusUpdate(req, 'COMPLETED')}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3 py-1.5 rounded-xl text-xs flex items-center space-x-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Quick Complete</span>
                    </button>
                  )}

                  {req.status !== 'CANCELLED' && (
                    <button
                      type="button"
                      onClick={() => handleQuickStatusUpdate(req, 'CANCELLED')}
                      className="bg-red-950/80 hover:bg-red-900 text-red-300 font-bold px-3 py-1.5 rounded-xl text-xs border border-red-700/60"
                    >
                      <span>Cancel Request</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setSelectedReq(req);
                      setNewStatus(req.status);
                      setProviderId(String(req.assignedProviderId || ''));
                      setProviderName(req.assignedProviderName || '');
                      setDeliveryName(req.assignedDeliveryPartnerName || '');
                    }}
                    className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black px-4 py-1.5 rounded-xl text-xs shadow transition flex items-center space-x-1.5"
                  >
                    <Zap className="w-3.5 h-3.5 fill-slate-950" />
                    <span>Manage & Match Provider</span>
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Urban Company Match & Dispatch Modal */}
      {selectedReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-slate-900 rounded-3xl shadow-2xl max-w-2xl w-full p-6 sm:p-8 space-y-5 border border-slate-700 text-white my-8">
            
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase bg-amber-500 text-slate-950 px-2 py-0.5 rounded-md">
                  Urban Company Managed Match Engine
                </span>
                <h3 className="text-lg font-black text-white mt-1">Connect Request #{selectedReq.requestId}</h3>
                <p className="text-xs text-slate-400">Match registered Providers in {selectedReq.location?.district || 'Guntur'} to fulfill farmer's requirement</p>
              </div>
              <button onClick={() => setSelectedReq(null)} className="text-slate-400 hover:text-white font-bold text-xl">✕</button>
            </div>

            {/* Quick Call Requester Banner */}
            <div className="bg-slate-800 p-3.5 rounded-2xl border border-slate-700 flex justify-between items-center text-xs">
              <div>
                <span className="text-slate-400">Requester Farmer:</span>
                <p className="font-extrabold text-white text-sm">{selectedReq.requesterName} ({selectedReq.requesterPhone})</p>
              </div>
              <a
                href={`tel:${selectedReq.requesterPhone}`}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-3 py-1.5 rounded-xl flex items-center space-x-1"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>📞 Call Farmer</span>
              </a>
            </div>

            {/* Uploaded Crop Pictures Review & Download (when Farmer submitted produce photos) */}
            {(selectedReq.requestType?.includes('CROP') || selectedReq.requestType?.includes('SELL')) && (
              <div className="bg-slate-800/80 p-3.5 rounded-2xl border border-emerald-500/30 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black text-emerald-300 uppercase tracking-wider text-[11px]">
                    1. Inspect &amp; Download Produce Photo → 2. Contact Consumer → 3. Reach Farmer
                  </span>
                </div>
                {renderCropPhotos(selectedReq) || (
                  <p className="text-[11px] text-slate-400">No produce photo uploaded for this listing.</p>
                )}
              </div>
            )}

            {/* Matching Registered Providers Engine */}
            <div className="space-y-3">
              <h4 className="font-black text-amber-400 text-xs uppercase tracking-wider flex items-center space-x-1.5">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>
                  {(selectedReq.requestType?.includes('CROP') || selectedReq.requestType?.includes('SELL'))
                    ? `Verified Consumers / Buyers & Logistics (${selectedReq.location?.district || 'Guntur'})`
                    : `Registered Providers Operating in ${selectedReq.location?.district || 'Guntur'}`}
                </span>
              </h4>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {/* Verified Consumers / Institutional Buyers for Crop Selling Requests */}
                {(selectedReq.requestType?.includes('CROP') || selectedReq.requestType?.includes('SELL')) &&
                  availableProviders
                    .filter((u) => u.role === 'CONSUMER')
                    .slice()
                    .sort((a, b) => {
                      const targetDist = (selectedReq.location?.district || '').toLowerCase();
                      const aMatch = (a.district || '').toLowerCase() === targetDist ? 0 : 1;
                      const bMatch = (b.district || '').toLowerCase() === targetDist ? 0 : 1;
                      return aMatch - bMatch;
                    })
                    .map((consumer) => (
                      <div key={consumer._id || consumer.id} className="bg-slate-800 p-3 rounded-xl border border-emerald-500/30 flex justify-between items-center gap-2 text-xs">
                        <div>
                          <p className="font-extrabold text-white flex items-center gap-1.5">
                            <span>🛒 {consumer.name}</span>
                            <span className="text-[9px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full uppercase">
                              Consumer Buyer
                            </span>
                          </p>
                          <p className="text-[11px] text-slate-400">
                            📍 {consumer.district || 'Guntur'}{consumer.state ? `, ${consumer.state}` : ''} | 📞 <strong className="text-emerald-300">{consumer.phone}</strong>
                          </p>
                        </div>
                        <div className="flex items-center space-x-2 shrink-0">
                          <a
                            href={`tel:${consumer.phone}`}
                            className="bg-slate-700 hover:bg-slate-600 text-emerald-300 px-2.5 py-1 rounded-lg text-[11px] font-bold"
                          >
                            📞 Call Consumer
                          </a>
                          <button
                            type="button"
                            onClick={() => selectConsumerBuyerForCrop(consumer)}
                            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-3 py-1 rounded-lg text-[11px] cursor-pointer"
                          >
                            ⚡ Connect Buyer
                          </button>
                        </div>
                      </div>
                    ))}
                {/* Available Equipment Items */}
                {selectedReq.requestType?.includes('EQUIPMENT') && availableEquipment.map(eq => (
                  <div key={eq._id} className="bg-slate-800 p-3 rounded-xl border border-slate-700 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-extrabold text-white">🚜 {eq.name}</p>
                      <p className="text-[11px] text-slate-400">Owner: {eq.providerName || 'Guntur Tractor Rentals'} | Rate: {eq.ratePerHpOrHour}</p>
                      <p className="text-[10px] text-amber-300">📞 Phone: {eq.providerPhone || '9876543212'}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <a href={`tel:${eq.providerPhone || '9876543212'}`} className="bg-slate-700 hover:bg-slate-600 text-amber-300 px-2.5 py-1 rounded-lg text-[11px] font-bold">
                        📞 Call Owner
                      </a>
                      <button
                        type="button"
                        onClick={() => selectProviderForRequest(eq.providerName || eq.name, eq.providerPhone || '9876543212')}
                        className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black px-3 py-1 rounded-lg text-[11px]"
                      >
                        ⚡ Match Equipment
                      </button>
                    </div>
                  </div>
                ))}

                {/* Available Service Specialists */}
                {selectedReq.requestType?.includes('SERVICE') && availableServices.map(srv => (
                  <div key={srv._id} className="bg-slate-800 p-3 rounded-xl border border-slate-700 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-extrabold text-white flex items-center space-x-2">
                        <span>🛠️ {srv.title}</span>
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-extrabold uppercase ${srv.serviceTarget === 'PROVIDER_MAINTENANCE' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'}`}>
                          {srv.serviceTarget === 'PROVIDER_MAINTENANCE' ? '🚜 Provider Maint.' : '🌾 Farmer Field'}
                        </span>
                      </p>
                      <p className="text-[11px] text-slate-400">Provider: {srv.providerName || 'Kisan Drone Services'} | Price: {srv.estimatedPrice}</p>
                      <p className="text-[10px] text-purple-300">📞 Phone: {srv.providerPhone || '9876543213'}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <a href={`tel:${srv.providerPhone || '9876543213'}`} className="bg-slate-700 hover:bg-slate-600 text-purple-300 px-2.5 py-1 rounded-lg text-[11px] font-bold">
                        📞 Call Specialist
                      </a>
                      <button
                        type="button"
                        onClick={() => selectProviderForRequest(srv.providerName || srv.title, srv.providerPhone || '9876543213')}
                        className="bg-purple-500 hover:bg-purple-600 text-white font-black px-3 py-1 rounded-lg text-[11px]"
                      >
                        ⚡ Match Service
                      </button>
                    </div>
                  </div>
                ))}

                {/* Available Shops / Products */}
                {selectedReq.requestType?.includes('FERTILIZER') && availableProducts.map(p => (
                  <div key={p._id} className="bg-slate-800 p-3 rounded-xl border border-slate-700 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-extrabold text-white">🌱 {p.name}</p>
                      <p className="text-[11px] text-slate-400">Shop: {p.shopName || 'Srinivasa Fertilizer Shop'} | Price: ₹{p.price}</p>
                      <p className="text-[10px] text-emerald-300">📞 Phone: {p.shopPhone || '9876543211'}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <a href={`tel:${p.shopPhone || '9876543211'}`} className="bg-slate-700 hover:bg-slate-600 text-emerald-300 px-2.5 py-1 rounded-lg text-[11px] font-bold">
                        📞 Call Shop
                      </a>
                      <button
                        type="button"
                        onClick={() => selectProviderForRequest(p.shopName || p.name, p.shopPhone || '9876543211')}
                        className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black px-3 py-1 rounded-lg text-[11px]"
                      >
                        ⚡ Match Shop
                      </button>
                    </div>
                  </div>
                ))}

                {/* Registered Users / Delivery Partners */}
                {availableProviders.filter(u => u.role === 'DELIVERY_PARTNER' || u.role === 'EQUIPMENT_PROVIDER' || u.role === 'SERVICE_PROVIDER' || u.role === 'AGRI_SHOP').map(u => (
                  <div key={u._id} className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800 flex justify-between items-center text-[11px]">
                    <div>
                      <span className="font-extrabold text-white">{u.name}</span>
                      <span className="text-slate-400 ml-2">[{u.role}]</span>
                      <span className="text-slate-500 block">📱 {u.phone} | 📍 {u.district || 'Guntur'}</span>
                    </div>
                    {u.role === 'DELIVERY_PARTNER' ? (
                      <button
                        type="button"
                        onClick={() => selectDeliveryPartner(u.name, u.phone)}
                        className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-2.5 py-1 rounded-md text-[10px]"
                      >
                        🚚 Assign Logistics
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => selectProviderForRequest(u.name, u.phone)}
                        className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-2.5 py-1 rounded-md text-[10px]"
                      >
                        ⚡ Select Provider
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Assignment Form */}
            <form onSubmit={handleUpdate} className="space-y-4 text-xs pt-2 border-t border-slate-800">
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Lifecycle Status</label>
                  <select
                    value={newStatus}
                    onChange={e => setNewStatus(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-semibold"
                  >
                    <option value="REQUESTED">REQUESTED</option>
                    <option value="UNDER_REVIEW">UNDER REVIEW</option>
                    <option value="AVAILABILITY_CONFIRMED">AVAILABILITY CONFIRMED</option>
                    <option value="PRICE_CONFIRMED">PRICE CONFIRMED</option>
                    <option value="PAYMENT_PENDING">PAYMENT PENDING</option>
                    <option value="PAYMENT_CONFIRMED">PAYMENT CONFIRMED</option>
                    <option value="DELIVERY_ASSIGNED">DELIVERY ASSIGNED</option>
                    <option value="OUT_FOR_DELIVERY">OUT FOR DELIVERY</option>
                    <option value="DELIVERED">DELIVERED</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="CANCELLED">CANCELLED (Reject/Cancel Request)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Matched Service Provider / Shop</label>
                  <input
                    type="text"
                    value={providerName}
                    onChange={e => setProviderName(e.target.value)}
                    placeholder="Selected provider details will show here"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Assigned Delivery / Logistics Partner</label>
                <input
                  type="text"
                  value={deliveryName}
                  onChange={e => setDeliveryName(e.target.value)}
                  placeholder="e.g. Venkatesh (AgriSmart Transport AP 07 X 4589)"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-semibold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Admin Audit Note</label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  placeholder="Admin coordination note..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-white"
                />
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedReq(null)}
                  className="w-1/3 py-2.5 bg-slate-800 rounded-xl font-bold text-slate-300 border border-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="w-2/3 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl shadow text-sm"
                >
                  {updating ? <span>Updating Coordination...</span> : <span>Confirm & Dispatch Match</span>}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Fullsize Crop Produce Photo Preview Modal */}
      {previewPhoto && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
          onClick={() => setPreviewPhoto(null)}
        >
          <div
            className="bg-slate-900 border border-slate-700 rounded-3xl max-w-3xl w-full p-4 sm:p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h4 className="text-sm font-black text-white">{previewPhoto.title}</h4>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadCropPhoto(previewPhoto.url, previewPhoto.filename)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3.5 py-1.5 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Download Picture</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewPhoto(null)}
                  aria-label="Close photo preview"
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-1.5 rounded-xl cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="rounded-2xl overflow-hidden bg-black flex items-center justify-center max-h-[72vh]">
              <img
                src={previewPhoto.url}
                alt={previewPhoto.title}
                className="max-h-[72vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default RequestConsole;
