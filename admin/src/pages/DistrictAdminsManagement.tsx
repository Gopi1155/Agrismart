import React, { useState, useEffect } from 'react';
import { Crown, MapPin, Search, Filter, Plus, Trash2, Edit3, CheckCircle2, AlertTriangle, X, Shield, RefreshCw, Phone, Lock } from 'lucide-react';
import { ALL_INDIA_STATES, getAllStates, getDistrictsForState } from '../utils/indiaTerritories';

const DistrictAdminsManagement: React.FC = () => {
  const currentUser = JSON.parse(localStorage.getItem('agrismart_user') || '{}');
  const isSuperAdmin = currentUser.role === 'SUPER_ADMIN';

  const [admins, setAdmins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbConnected, setDbConnected] = useState<boolean | null>(null);
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('');

  // Modal State: Appoint New District Admin
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newState, setNewState] = useState('Andhra Pradesh');
  const [newDistrict, setNewDistrict] = useState('Guntur');
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState('');
  const [createSuccess, setCreateSuccess] = useState('');

  // Modal State: Reassign Territory
  const [reassignAdmin, setReassignAdmin] = useState<any | null>(null);
  const [reassignState, setReassignState] = useState('Andhra Pradesh');
  const [reassignDistrict, setReassignDistrict] = useState('Guntur');
  const [reassignLoading, setReassignLoading] = useState(false);

  // Success / Error Banner
  const [bannerMsg, setBannerMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchDistrictAdmins();
  }, []);

  const getValidToken = (): string => {
    return localStorage.getItem('agrismart_token') || '';
  };

  const fetchDistrictAdmins = async () => {
    setLoading(true);
    try {
      const token = getValidToken();
      let res;
      try {
        res = await fetch('/api/admin/district-admins', {
          headers: { Authorization: token ? `Bearer ${token}` : '' }
        });
      } catch (e) {
        res = await fetch('http://localhost:5000/api/admin/district-admins', {
          headers: { Authorization: token ? `Bearer ${token}` : '' }
        });
      }

      if (res && res.ok) {
        const data = await res.json();
        if (data.success) {
          setAdmins(data.data || []);
          if (typeof data.dbConnected === 'boolean') {
            setDbConnected(data.dbConnected);
          }
        }
      }
    } catch (err) {
      console.error('Failed to fetch district admins:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStateChangeInModal = (selected: string) => {
    setNewState(selected);
    const districts = getDistrictsForState(selected);
    setNewDistrict(districts[0] || 'Main District');
  };

  const handleReassignStateChange = (selected: string) => {
    setReassignState(selected);
    const districts = getDistrictsForState(selected);
    setReassignDistrict(districts[0] || 'Main District');
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateLoading(true);
    setCreateError('');
    setCreateSuccess('');

    const payload = {
      name: newName,
      phone: newPhone,
      password: newPassword,
      state: newState,
      district: newDistrict
    };

    try {
      const token = getValidToken();
      const res = await fetch('/api/admin/create-admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.success) {
        setCreateSuccess(`✓ ${data.message}`);
        setTimeout(() => {
          setCreateModalOpen(false);
          setNewName('');
          setNewPhone('');
          setNewPassword('');
          setCreateSuccess('');
          fetchDistrictAdmins();
        }, 1200);
      } else {
        setCreateError(data.message || 'Failed to appoint District Admin');
      }
    } catch (err: any) {
      setCreateError(err.message || 'Server connection error');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleReassignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reassignAdmin) return;
    setReassignLoading(true);

    try {
      const token = getValidToken();
      const res = await fetch(`/api/admin/district-admins/${reassignAdmin._id}/reassign`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({ state: reassignState, district: reassignDistrict })
      });

      const data = await res.json();
      if (data.success) {
        setBannerMsg({ type: 'success', text: data.message });
        setReassignAdmin(null);
        fetchDistrictAdmins();
        setTimeout(() => setBannerMsg(null), 4000);
      } else {
        alert(data.message || 'Failed to reassign territory');
      }
    } catch (err: any) {
      alert(err.message || 'Error communicating with server');
    } finally {
      setReassignLoading(false);
    }
  };

  const handleDeleteAdmin = async (admin: any) => {
    const confirmMsg = `Are you sure you want to remove District Admin authority from '${admin.name}' (${admin.managedDistrict || admin.district}, ${admin.state || 'India'})? They will be demoted to standard user.`;
    if (!window.confirm(confirmMsg)) return;

    try {
      const token = getValidToken();
      const res = await fetch(`/api/admin/district-admins/${admin._id}`, {
        method: 'DELETE',
        headers: { Authorization: token ? `Bearer ${token}` : '' }
      });

      const data = await res.json();
      if (data.success) {
        setBannerMsg({ type: 'success', text: data.message });
        fetchDistrictAdmins();
        setTimeout(() => setBannerMsg(null), 4000);
      } else {
        alert(data.message || 'Failed to remove admin');
      }
    } catch (err: any) {
      alert(err.message || 'Server error removing admin');
    }
  };

  const filteredAdmins = admins.filter(a => {
    const matchesSearch = (a.name || '').toLowerCase().includes(search.toLowerCase()) ||
                          (a.phone || '').includes(search) ||
                          (a.managedDistrict || a.district || '').toLowerCase().includes(search.toLowerCase());
    const matchesState = !stateFilter || (a.state || '').toLowerCase() === stateFilter.toLowerCase();
    return matchesSearch && matchesState;
  });

  const allStateNames = getAllStates();
  const availableDistrictsForNew = getDistrictsForState(newState);
  const availableDistrictsForReassign = getDistrictsForState(reassignState);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-['Plus_Jakarta_Sans',sans-serif]">
      
      {/* Top Banner & Heading */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-700 shadow-xl relative overflow-hidden">
        <div className="space-y-1 relative z-10">
          <div className="inline-flex items-center space-x-2 bg-amber-500/15 text-amber-300 border border-amber-500/30 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider">
            <Crown className="w-3.5 h-3.5 fill-amber-300" />
            <span>Master Super Admin Authority • Pan-India Governance</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white pt-1">
            👑 Pan-India District Admin Management
          </h1>
          <p className="text-xs text-slate-400 max-w-2xl">
            Appoint, monitor, reassign, and remove District Lead Admins across all 28 States & 8 Union Territories of India. Each appointed admin is strictly territory-locked to their designated district.
          </p>
        </div>

        {isSuperAdmin && (
          <button
            onClick={() => {
              setNewState('Andhra Pradesh');
              setNewDistrict('Guntur');
              setCreateModalOpen(true);
            }}
            className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black px-5 py-3 rounded-2xl text-xs flex items-center space-x-2 shadow-lg transition shrink-0 border border-amber-400/40 relative z-10"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>+ Appoint New District Admin</span>
          </button>
        )}
      </div>

      {/* MongoDB Persistence Status */}
      {dbConnected === false && (
        <div className="p-4 rounded-2xl text-xs font-semibold flex items-start space-x-3 bg-amber-950/70 border border-amber-500/60 text-amber-200 shadow-lg">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-amber-300">MongoDB Atlas Not Connected — Temporary Memory Mode Active</p>
            <p className="text-amber-200/80 mt-0.5">
              District Admins created right now are stored only in server RAM and will reset when the backend restarts. Whitelist your current IP (or <code className="px-1 py-0.5 rounded bg-slate-900">0.0.0.0/0</code> for Render) in MongoDB Atlas Network Access to save permanently to MongoDB.
            </p>
          </div>
        </div>
      )}

      {dbConnected === true && (
        <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>MongoDB Connected • District Admins persisted permanently</span>
        </div>
      )}

      {/* Success / Error Notification */}
      {bannerMsg && (
        <div className={`p-4 rounded-2xl text-xs font-bold flex items-center justify-between shadow-lg ${
          bannerMsg.type === 'success' ? 'bg-emerald-950/80 border border-emerald-500 text-emerald-200' : 'bg-rose-950/80 border border-rose-500 text-rose-200'
        }`}>
          <div className="flex items-center space-x-2">
            {bannerMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertTriangle className="w-4 h-4 text-rose-400" />}
            <span>{bannerMsg.text}</span>
          </div>
          <button onClick={() => setBannerMsg(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="bg-slate-800/90 p-4 rounded-2xl border border-slate-700 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          {/* State Filter (All 28 States + 8 UTs) */}
          <div className="w-full sm:w-64">
            <select
              value={stateFilter}
              onChange={e => setStateFilter(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="">🇮🇳 All India (All States & UTs)</option>
              {allStateNames.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="text-xs text-slate-400 font-semibold">
            Showing <strong className="text-amber-400">{filteredAdmins.length}</strong> Appointed Admins
          </div>
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search admin, mobile, or district..."
              className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold"
            />
          </div>

          <button
            onClick={fetchDistrictAdmins}
            className="p-2 bg-slate-700 hover:bg-slate-600 rounded-xl text-slate-300 transition"
            title="Refresh Admins List"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* District Admins Grid / Table */}
      {loading ? (
        <div className="text-center py-12 text-slate-400 space-y-2">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-amber-400" />
          <p className="text-xs font-bold">Loading Pan-India District Admins...</p>
        </div>
      ) : filteredAdmins.length === 0 ? (
        <div className="bg-slate-900 rounded-3xl p-12 text-center space-y-4 border border-slate-800">
          <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto text-3xl">
            📍
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-black text-white">No District Admins Found</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              {stateFilter ? `No District Admins appointed yet for ${stateFilter}.` : 'No District Admins matching your search query.'}
            </p>
          </div>
          {isSuperAdmin && (
            <button
              onClick={() => {
                if (stateFilter) setNewState(stateFilter);
                setCreateModalOpen(true);
              }}
              className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black px-4 py-2 rounded-xl text-xs inline-flex items-center space-x-1.5 shadow"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>Appoint Admin for {stateFilter || 'India'}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAdmins.map(admin => {
            const adminTerritory = admin.managedDistrict || admin.district || 'Unassigned';
            const adminState = admin.state || 'Andhra Pradesh';

            return (
              <div
                key={admin._id}
                className="bg-slate-800/90 rounded-3xl p-6 border border-slate-700 shadow-xl space-y-5 flex flex-col justify-between relative overflow-hidden group hover:border-amber-500/50 transition-all duration-300"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-600 text-slate-950 rounded-2xl flex items-center justify-center font-black text-lg shadow-md">
                        ⭐
                      </div>
                      <div>
                        <h3 className="font-black text-white text-base leading-tight group-hover:text-amber-400 transition">
                          {admin.name}
                        </h3>
                        <p className="text-xs text-slate-400 font-mono mt-0.5 flex items-center gap-1">
                          <Phone className="w-3 h-3 text-emerald-400" />
                          <span>{admin.phone}</span>
                        </p>
                      </div>
                    </div>

                    <span className="text-[10px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-black uppercase">
                      Active Lead
                    </span>
                  </div>

                  <div className="bg-slate-900/80 p-3.5 rounded-2xl border border-slate-700/80 space-y-1">
                    <span className="text-[10px] text-slate-500 font-black uppercase tracking-wider block">
                      Appointed Territory Jurisdiction
                    </span>
                    <div className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>{adminTerritory} District, {adminState}</span>
                    </div>
                  </div>
                </div>

                {/* Super Admin Action Controls */}
                {isSuperAdmin && (
                  <div className="pt-3 border-t border-slate-700/80 flex items-center justify-between gap-2">
                    <button
                      onClick={() => {
                        setReassignAdmin(admin);
                        setReassignState(admin.state || 'Andhra Pradesh');
                        setReassignDistrict(adminTerritory);
                      }}
                      className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-200 hover:text-white font-bold py-2 px-3 rounded-xl text-xs flex items-center justify-center space-x-1.5 transition border border-slate-600"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                      <span>Reassign Territory</span>
                    </button>

                    <button
                      onClick={() => handleDeleteAdmin(admin)}
                      className="bg-rose-950/60 hover:bg-rose-900 text-rose-300 hover:text-white font-bold py-2 px-3 rounded-xl text-xs flex items-center justify-center space-x-1 transition border border-rose-800/60"
                      title="Revoke Admin Access"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                      <span>Remove</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 1: Appoint New District Admin (Pan-India)          */}
      {/* ======================================================== */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 border border-amber-500/40 shadow-2xl relative text-white">
            
            <button
              onClick={() => setCreateModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-700 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 text-amber-400 border-b border-slate-700 pb-3">
              <Crown className="w-7 h-7 shrink-0 fill-amber-400" />
              <div>
                <h3 className="text-lg font-black text-white">Appoint New District Admin</h3>
                <p className="text-xs text-slate-400">All-India Territory Assignment & Login Generation</p>
              </div>
            </div>

            {createError && (
              <div className="bg-rose-900/50 border border-rose-500 text-rose-200 p-3 rounded-2xl text-xs font-bold flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{createError}</span>
              </div>
            )}

            {createSuccess && (
              <div className="bg-emerald-900/50 border border-emerald-500 text-emerald-200 p-3 rounded-2xl text-xs font-bold flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{createSuccess}</span>
              </div>
            )}

            <form onSubmit={handleCreateAdmin} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1">Admin Full Name *</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="e.g. Ramesh Kumar (District Lead Admin)"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-white font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Mobile Number (Login ID) *</label>
                  <input
                    type="text"
                    required
                    value={newPhone}
                    onChange={e => setNewPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-white font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Initial Password *</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    placeholder="Set login password"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-white font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              {/* State & District Territory Selection */}
              <div className="bg-slate-900 p-4 rounded-2xl border border-slate-700 space-y-3">
                <span className="text-[11px] font-black uppercase tracking-wider text-amber-400 block">
                  🇮🇳 Territory Jurisdiction (Pan-India)
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Select State *</label>
                    <select
                      value={newState}
                      onChange={e => handleStateChangeInModal(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                    >
                      {allStateNames.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Select District *</label>
                    <select
                      value={newDistrict}
                      onChange={e => setNewDistrict(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                    >
                      {availableDistrictsForNew.map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                      <option value="Custom District">➕ Other / Custom District...</option>
                    </select>
                  </div>
                </div>

                {newDistrict === 'Custom District' && (
                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Enter Custom District Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="Type custom district name"
                      onChange={e => setNewDistrict(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-700">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-xl text-xs font-bold text-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 rounded-xl text-xs font-black shadow transition disabled:opacity-50"
                >
                  {createLoading ? 'Appointing Admin...' : 'Appoint District Lead Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: Reassign District Territory                     */}
      {/* ======================================================== */}
      {reassignAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-6 border border-amber-500/40 shadow-2xl relative text-white">
            <button
              onClick={() => setReassignAdmin(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-700 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 text-amber-400 border-b border-slate-700 pb-3">
              <Edit3 className="w-6 h-6" />
              <div>
                <h3 className="text-lg font-black text-white">Reassign District Territory</h3>
                <p className="text-xs text-slate-400">Admin: {reassignAdmin.name} ({reassignAdmin.phone})</p>
              </div>
            </div>

            <form onSubmit={handleReassignSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1">State *</label>
                <select
                  value={reassignState}
                  onChange={e => handleReassignStateChange(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                >
                  {allStateNames.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">New District Jurisdiction *</label>
                <select
                  value={reassignDistrict}
                  onChange={e => setReassignDistrict(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                >
                  {availableDistrictsForReassign.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                  <option value="Custom District">➕ Other / Custom District...</option>
                </select>
              </div>

              {reassignDistrict === 'Custom District' && (
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Type District Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter custom district"
                    onChange={e => setReassignDistrict(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
              )}

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-700">
                <button
                  type="button"
                  onClick={() => setReassignAdmin(null)}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-xl text-xs font-bold text-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reassignLoading}
                  className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 rounded-xl text-xs font-black shadow transition disabled:opacity-50"
                >
                  {reassignLoading ? 'Saving...' : 'Confirm Territory Reassignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default DistrictAdminsManagement;
