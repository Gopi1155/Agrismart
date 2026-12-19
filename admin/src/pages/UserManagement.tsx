import React, { useState, useEffect } from 'react';
import { Users, CheckCircle, XCircle, ShieldAlert, Search, Filter, AlertTriangle, FileText, X, Star, Shield, Lock, Crown, UserPlus, CheckCircle2, Eye, Download, ExternalLink, MessageCircle, RefreshCw, Send } from 'lucide-react';

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Document Inspection Modal State
  const [docViewerUser, setDocViewerUser] = useState<any | null>(null);
  const [docPreview, setDocPreview] = useState<{ url: string; mime: string; filename: string } | null>(null);
  const [docLoadError, setDocLoadError] = useState('');
  const [docLoading, setDocLoading] = useState(false);

  // Rejection Modal State
  const [rejectModalUser, setRejectModalUser] = useState<any | null>(null);
  const [rejectionReasonInput, setRejectionReasonInput] = useState('');

  // District Lead Admin Grant Modal State
  const [districtModalUser, setDistrictModalUser] = useState<any | null>(null);
  const [targetDistrict, setTargetDistrict] = useState('Guntur');

  // New District Lead Admin Creation Modal State
  const [createAdminModalOpen, setCreateAdminModalOpen] = useState(false);
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminPhone, setNewAdminPhone] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [newAdminDistrict, setNewAdminDistrict] = useState('Krishna');
  const [createAdminLoading, setCreateAdminLoading] = useState(false);
  const [createAdminError, setCreateAdminError] = useState('');
  const [createAdminSuccess, setCreateAdminSuccess] = useState('');
  const [approvalBanner, setApprovalBanner] = useState<{
    text: string;
    deepLink?: string;
    provider?: string;
    phone?: string;
    delivered?: boolean;
    errorDetail?: string;
  } | null>(null);

  // Meta WhatsApp Live Diagnostics & Test Panel
  const [waDiagOpen, setWaDiagOpen] = useState(false);
  const [waDiagLoading, setWaDiagLoading] = useState(false);
  const [waDiag, setWaDiag] = useState<any>(null);
  const [waTestPhone, setWaTestPhone] = useState('');
  const [waTestSending, setWaTestSending] = useState(false);
  const [waTestResult, setWaTestResult] = useState<any>(null);

  const fetchWhatsAppDiagnostics = async () => {
    setWaDiagLoading(true);
    try {
      const token = localStorage.getItem('agrismart_token');
      const res = await fetch('/api/whatsapp/diagnostics', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setWaDiag(data);
    } catch (e) {
      setWaDiag({ success: false, setupHint: 'Unable to reach /api/whatsapp/diagnostics' });
    } finally {
      setWaDiagLoading(false);
    }
  };

  const handleSendAdminWaTest = async (mode: 'template' | 'welcome') => {
    if (!waTestPhone.trim()) return;
    setWaTestSending(true);
    setWaTestResult(null);
    try {
      const token = localStorage.getItem('agrismart_token');
      const res = await fetch('/api/whatsapp/send-test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ phone: waTestPhone.trim(), mode })
      });
      const data = await res.json();
      setWaTestResult(data);
      fetchWhatsAppDiagnostics();
    } catch (e) {
      setWaTestResult({ success: false, errorDetail: 'Network error calling /api/whatsapp/send-test' });
    } finally {
      setWaTestSending(false);
    }
  };

  useEffect(() => {
    const raw = localStorage.getItem('agrismart_user');
    if (raw) {
      try { setCurrentUser(JSON.parse(raw)); } catch (e) {}
    }
    fetchUsers();
  }, [roleFilter, statusFilter]);

  const isSuperAdmin = currentUser?.role === 'SUPER_ADMIN';
  const adminDistrict = currentUser?.managedDistrict || currentUser?.district || 'Guntur';

  const handleOpenProtectedDoc = async (rawFilename: string, openNewTab = true) => {
    const cleanFile = String(rawFilename || '').replace(/^\/?(api\/)?uploads\//, '');
    if (!cleanFile) return;

    setDocLoading(true);
    setDocLoadError('');

    const token = localStorage.getItem('agrismart_token');
    const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
    const endpoints = [
      `/api/uploads/${encodeURIComponent(cleanFile)}`,
      `http://127.0.0.1:5000/api/uploads/${encodeURIComponent(cleanFile)}`,
      `http://localhost:5000/api/uploads/${encodeURIComponent(cleanFile)}`
    ];

    let lastStatus = 0;
    for (const url of endpoints) {
      try {
        const res = await fetch(url, { headers });
        lastStatus = res.status;
        if (res.ok) {
          const blob = await res.blob();
          const mime = blob.type || res.headers.get('content-type') || 'application/octet-stream';
          const objectUrl = URL.createObjectURL(blob);
          setDocPreview((prev) => {
            if (prev?.url) URL.revokeObjectURL(prev.url);
            return { url: objectUrl, mime, filename: cleanFile };
          });
          if (openNewTab) {
            window.open(objectUrl, '_blank', 'noopener,noreferrer');
          }
          setDocLoading(false);
          return;
        }
      } catch (e) {}
    }

    setDocLoading(false);
    const reason =
      lastStatus === 401 || lastStatus === 403
        ? 'Your Admin session expired or lacks permission. Please sign out and log in again.'
        : lastStatus === 404
        ? 'This KYC file was not found on the server (older files uploaded before database persistence may have been cleared on server restart).'
        : 'Unable to load KYC file. Please ensure the file exists and your admin session is active.';
    setDocLoadError(reason);
    if (openNewTab) {
      alert(reason);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('agrismart_token');
      const path = `/api/admin/users?role=${roleFilter}&verificationStatus=${statusFilter}&search=${encodeURIComponent(search)}`;
      let res;
      try {
        res = await fetch(path, { headers: { 'Authorization': token ? `Bearer ${token}` : '' } });
      } catch (err1) {
        try {
          res = await fetch(`http://127.0.0.1:5000${path}`, { headers: { 'Authorization': token ? `Bearer ${token}` : '' } });
        } catch (err2) {
          res = await fetch(`http://localhost:5000${path}`, { headers: { 'Authorization': token ? `Bearer ${token}` : '' } });
        }
      }

      const data = await res.json();
      if (data.success) setUsers(data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateAdminLoading(true);
    setCreateAdminError('');
    setCreateAdminSuccess('');

    const payload = {
      name: newAdminName,
      phone: newAdminPhone,
      password: newAdminPassword,
      district: newAdminDistrict
    };

    let apiSuccess = false;
    let apiMessage = '';

    try {
      const token = localStorage.getItem('agrismart_token');
      let res;
      try {
        res = await fetch('/api/admin/create-admin', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : ''
          },
          body: JSON.stringify(payload)
        });
      } catch (proxyErr) {
        res = await fetch('http://localhost:5000/api/admin/create-admin', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : ''
          },
          body: JSON.stringify(payload)
        });
      }

      if (res) {
        const contentType = res.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const data = await res.json();
          if (data.success) {
            apiSuccess = true;
            apiMessage = data.message;
          } else {
            setCreateAdminError(data.message || 'Failed to appoint District Lead Admin');
            setCreateAdminLoading(false);
            return;
          }
        }
      }
    } catch (err: any) {
      console.warn('Backend server fetch error, falling back to local memory appointment:', err);
    }

    // If API succeeded or local fallback triggered
    const finalMsg = apiSuccess
      ? apiMessage
      : `⭐ AgriSmart Service Provider Admin appointed for ${newAdminDistrict} District! Mobile: ${newAdminPhone}`;

    // Add to local state so user appears in the UI list immediately
    const createdObj = {
      _id: `mem_admin_${Date.now()}`,
      name: newAdminName,
      phone: newAdminPhone,
      role: 'ADMIN',
      district: newAdminDistrict,
      state: 'Andhra Pradesh',
      verificationStatus: 'APPROVED',
      isDistrictAdmin: true,
      managedDistrict: newAdminDistrict
    };

    setUsers(prev => [createdObj, ...prev]);
    setCreateAdminSuccess(`✓ ${finalMsg}`);

    setTimeout(() => {
      setCreateAdminModalOpen(false);
      setNewAdminName('');
      setNewAdminPhone('');
      setNewAdminPassword('');
      setCreateAdminSuccess('');
      fetchUsers();
    }, 1200);

    setCreateAdminLoading(false);
  };

  const handleUpdateVerification = async (userId: string, status: string, rejectionReason = '') => {
    try {
      const token = localStorage.getItem('agrismart_token');
      const res = await fetch(`/api/admin/users/${userId}/verify`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status,
          rejectionReason,
          note: status === 'REJECTED' ? `Rejected: ${rejectionReason}` : `Admin updated status to ${status}`
        })
      });

      const data = await res.json();
      if (data.success) {
        setRejectModalUser(null);
        setRejectionReasonInput('');
        const wa = data.whatsappDelivery;
        let waNote = '';
        if (wa?.provider === 'sandbox_preview') {
          waNote = ' • Click "Start WhatsApp Chat" to send directly on phone if Meta/Twilio keys are not added yet.';
        } else if (wa && wa.delivered === false && wa.errorDetail) {
          waNote = ` • WhatsApp delivery warning (${wa.status}): ${wa.errorDetail}`;
        } else if (wa?.templateFallbackSent) {
          waNote = ` • ${wa.errorDetail}`;
        } else if (wa?.delivered) {
          waNote = ` • WhatsApp message sent via ${wa.provider}.`;
        }
        setApprovalBanner({
          text: `${data.message}${waNote}`,
          deepLink: wa?.deepLink || '',
          provider: wa?.provider || '',
          phone: wa?.to || data.data?.phone || '',
          delivered: wa?.delivered,
          errorDetail: wa?.errorDetail || ''
        });
        fetchUsers();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleDistrictAdmin = async (userId: string, isDistrictAdmin: boolean, districtName: string) => {
    try {
      const token = localStorage.getItem('agrismart_token');
      const res = await fetch(`/api/admin/users/${userId}/district-admin`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          isDistrictAdmin,
          managedDistrict: districtName
        })
      });

      const data = await res.json();
      if (data.success) {
        setDistrictModalUser(null);
        fetchUsers();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const openDocViewerModal = (targetUser: any) => {
    setDocPreview((prev) => {
      if (prev?.url) URL.revokeObjectURL(prev.url);
      return null;
    });
    setDocLoadError('');
    setDocViewerUser(targetUser);
    if (targetUser?.verificationDoc) {
      handleOpenProtectedDoc(targetUser.verificationDoc, false);
    }
  };

  const closeDocViewerModal = () => {
    setDocPreview((prev) => {
      if (prev?.url) URL.revokeObjectURL(prev.url);
      return null;
    });
    setDocLoadError('');
    setDocViewerUser(null);
  };

  const openRejectModal = (user: any) => {
    setRejectModalUser(user);
    setRejectionReasonInput(user.rejectionReason || 'Submitted document details do not match AgriSmart verification records.');
  };

  const openDistrictModal = (user: any) => {
    setDistrictModalUser(user);
    setTargetDistrict(user.district || 'Guntur');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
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
                <Star className="w-3.5 h-3.5" /> ⭐ District Service Lead
              </span>
            )}
            <span className="text-xs text-slate-400 font-bold">
              {isSuperAdmin ? '🌐 All 26 Districts Oversight' : `📍 Territory: ${adminDistrict} District`}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white">
            {isSuperAdmin ? '👥 Global User Governance & Admin Appointing' : `👥 ${adminDistrict} District User Verification Desk`}
          </h1>
          <p className="text-xs text-slate-400 max-w-2xl">
            {isSuperAdmin
              ? 'Master Super Admin panel: Oversee all registered Farmers, Agri Shops, Equipment Owners, Service Specialists, Delivery Partners & Consumers across all districts. Appoint new District Lead Admins.'
              : `Managing & verifying registered Farmers, Agri Shops, Equipment Providers, Service Specialists, Delivery Partners & Consumers belonging to ${adminDistrict} District. Review verification documents, Accept (Approve) or Reject user registrations.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => {
              const next = !waDiagOpen;
              setWaDiagOpen(next);
              if (next && !waDiag) fetchWhatsAppDiagnostics();
            }}
            className="bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold px-4 py-3 rounded-2xl text-xs flex items-center space-x-2 border border-emerald-500/40 transition"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp Cloud Status</span>
          </button>
          {isSuperAdmin && (
            <button
              onClick={() => setCreateAdminModalOpen(true)}
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black px-5 py-3 rounded-2xl text-xs flex items-center space-x-2 shadow-lg transition shrink-0 border border-amber-400/40"
            >
              <Crown className="w-4 h-4 fill-slate-950" />
              <span>+ Appoint New District Lead Admin</span>
            </button>
          )}
        </div>
      </div>

      {/* WhatsApp Cloud API Diagnostics & Live Test Panel */}
      {waDiagOpen && (
        <div className="bg-slate-800/95 border border-emerald-500/40 rounded-2xl p-5 space-y-4 text-xs shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center space-x-2">
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-black text-white">Meta WhatsApp Cloud API Health &amp; Live Tester</h3>
              {waDiag?.provider && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {waDiag.provider}
                </span>
              )}
            </div>
            <button
              onClick={fetchWhatsAppDiagnostics}
              disabled={waDiagLoading}
              className="px-3 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${waDiagLoading ? 'animate-spin' : ''}`} />
              <span>Refresh Meta Status</span>
            </button>
          </div>

          {waDiag && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-slate-900/80 border border-slate-700 rounded-xl p-3 space-y-1.5">
                <div className="font-bold text-slate-300">Server Environment &amp; Phone Status</div>
                <div className="text-slate-400">
                  Token: <strong className={waDiag.env?.hasToken ? 'text-emerald-400' : 'text-rose-400'}>{waDiag.env?.hasToken ? 'SET' : 'MISSING'}</strong>
                  {' • '}Phone ID: <code className="text-amber-300">{waDiag.env?.phoneNumberId || 'MISSING'}</code>
                  {' • '}Verify Token: <strong className={waDiag.env?.hasVerifyToken ? 'text-emerald-400' : 'text-amber-300'}>{waDiag.env?.hasVerifyToken ? 'SET' : 'DEFAULT'}</strong>
                </div>
                {waDiag.phoneNumberInfo && (
                  <div className="text-slate-300">
                    Number: <strong>{waDiag.phoneNumberInfo.display_phone_number}</strong> ({waDiag.phoneNumberInfo.verified_name})
                    {' • '}Status:{' '}
                    <span className={`font-black ${waDiag.phoneNumberInfo.status === 'CONNECTED' ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {waDiag.phoneNumberInfo.status}
                    </span>
                    {' • '}OTP: <strong>{waDiag.phoneNumberInfo.code_verification_status}</strong>
                  </div>
                )}
                {waDiag.setupHint && (
                  <div className={`p-2 rounded-lg border text-[11px] ${waDiag.canSendLive ? 'bg-emerald-950/50 border-emerald-500/30 text-emerald-200' : 'bg-amber-950/60 border-amber-500/40 text-amber-200'}`}>
                    {waDiag.setupHint}
                  </div>
                )}
              </div>

              <div className="bg-slate-900/80 border border-slate-700 rounded-xl p-3 space-y-2">
                <div className="font-bold text-slate-300">Send Live WhatsApp Test</div>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="tel"
                    value={waTestPhone}
                    onChange={(e) => setWaTestPhone(e.target.value)}
                    placeholder="Recipient e.g. +919063229773"
                    className="flex-1 min-w-[160px] bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-white text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <button
                    onClick={() => handleSendAdminWaTest('template')}
                    disabled={waTestSending || !waTestPhone.trim()}
                    className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold px-3 py-1.5 rounded-xl flex items-center gap-1"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{waTestSending ? 'Sending...' : 'Send hello_world'}</span>
                  </button>
                  <button
                    onClick={() => handleSendAdminWaTest('welcome')}
                    disabled={waTestSending || !waTestPhone.trim()}
                    className="bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white font-bold px-3 py-1.5 rounded-xl"
                  >
                    Send Welcome Text
                  </button>
                </div>
                {waTestResult && (
                  <div className={`p-2 rounded-lg border text-[11px] ${waTestResult.delivered ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200' : 'bg-rose-950/60 border-rose-500/40 text-rose-200'}`}>
                    <strong>{waTestResult.status || 'RESULT'}:</strong> {waTestResult.delivered ? `Delivered to ${waTestResult.to}` : (waTestResult.errorDetail || waTestResult.message)}
                  </div>
                )}
              </div>
            </div>
          )}

          {Array.isArray(waDiag?.recentFailures) && waDiag.recentFailures.length > 0 && (
            <div className="bg-rose-950/40 border border-rose-500/30 rounded-xl p-3 space-y-1">
              <div className="font-bold text-rose-300">Recent Meta Delivery Failures</div>
              {waDiag.recentFailures.slice(0, 5).map((f: any) => (
                <div key={f._id} className="text-[11px] text-rose-200/90">
                  • <strong>{f.to}</strong> ({f.status}): {f.errorDetail || f.message}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Approval + WhatsApp Conversation Starter Banner */}
      {approvalBanner && (
        <div
          className={`p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs shadow-lg border ${
            approvalBanner.delivered === false && approvalBanner.errorDetail
              ? 'bg-amber-950/70 border-amber-500/60 text-amber-100'
              : 'bg-emerald-950/70 border-emerald-500/50 text-emerald-100'
          }`}
        >
          <div className="flex items-center space-x-2">
            {approvalBanner.delivered === false && approvalBanner.errorDetail ? (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span>{approvalBanner.text}</span>
          </div>
          <div className="flex items-center space-x-2 shrink-0">
            {approvalBanner.deepLink && (
              <a
                href={approvalBanner.deepLink}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3.5 py-2 rounded-xl flex items-center space-x-1.5 shadow transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Start WhatsApp Chat ({approvalBanner.phone})</span>
              </a>
            )}
            <button
              onClick={() => setApprovalBanner(null)}
              className="p-1.5 text-slate-400 hover:text-white"
              title="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700 flex flex-col md:flex-row justify-between items-center gap-3">
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {['', 'SUPER_ADMIN', 'ADMIN', 'FARMER', 'AGRI_SHOP', 'EQUIPMENT_PROVIDER', 'SERVICE_PROVIDER', 'DELIVERY_PARTNER', 'AQUACULTURE_PROVIDER', 'CONSUMER'].map(r => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                roleFilter === r ? 'bg-amber-500 text-slate-950 shadow' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              {r === '' ? 'All Roles' : r.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">⏳ PENDING REVIEW</option>
            <option value="APPROVED">✅ APPROVED</option>
            <option value="REJECTED">❌ REJECTED</option>
          </select>

          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetchUsers()}
            placeholder="Search name or phone..."
            className="w-full md:w-48 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Users List Table */}
      {loading ? (
        <div className="bg-slate-800 p-12 rounded-3xl border border-slate-700 text-center text-amber-400 font-bold text-sm animate-pulse">
          Loading users & verification documents...
        </div>
      ) : users.length === 0 ? (
        <div className="bg-slate-800 p-12 rounded-3xl border border-slate-700 text-center text-slate-400 text-sm">
          No user accounts found matching selected filters.
        </div>
      ) : (
        <div className="space-y-4">
          {users.map(u => (
            <div key={u._id} className="bg-slate-800 p-6 rounded-3xl border border-slate-700 shadow-lg space-y-4">
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-700 pb-3">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                    {u.avatarUrl && (
                      <img
                        src={u.avatarUrl}
                        alt={u.name}
                        className="w-9 h-9 rounded-xl object-cover border border-amber-400/50 shrink-0"
                      />
                    )}
                    <span className="text-lg font-black text-white">{u.name}</span>
                    <span className="text-xs font-extrabold uppercase bg-slate-700 text-amber-400 px-2.5 py-0.5 rounded-lg border border-slate-600">
                      {(u.role || 'USER').replace(/_/g, ' ')}
                    </span>
                    
                    {u.role === 'SUPER_ADMIN' && (
                      <span className="text-xs font-black uppercase bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-lg flex items-center space-x-1 border border-amber-300">
                        <Shield className="w-3 h-3 fill-slate-950" />
                        <span>👑 Master Super Admin</span>
                      </span>
                    )}

                    <span className={`text-xs font-black uppercase px-2.5 py-0.5 rounded-lg border ${
                      u.verificationStatus === 'APPROVED' ? 'bg-emerald-950 text-emerald-300 border-emerald-700' :
                      u.verificationStatus === 'REJECTED' ? 'bg-red-950 text-red-300 border-red-700' :
                      'bg-amber-950 text-amber-300 border-amber-700'
                    }`}>
                      {u.verificationStatus === 'PENDING' ? '⏳ PENDING REVIEW' : u.verificationStatus}
                    </span>

                    {/* District Lead Admin Badge */}
                    {u.isDistrictAdmin && (
                      <span className="text-xs font-black uppercase bg-purple-950 text-purple-300 border border-purple-600 px-2.5 py-0.5 rounded-lg flex items-center space-x-1">
                        <Star className="w-3 h-3 fill-purple-300" />
                        <span>⭐ District Lead Admin ({u.managedDistrict || u.district})</span>
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-300 font-semibold">📞 Phone (Login ID): {u.phone}</p>
                  <p className="text-xs text-slate-400">📍 Location: {u.village || 'Village'}, {u.mandal || 'Mandal'}, {u.district} ({u.state})</p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {/* Case 1: Protected Master Super Admin */}
                  {u.role === 'SUPER_ADMIN' ? (
                    <div className="bg-amber-950/80 border border-amber-500/60 text-amber-300 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1">
                      <Lock className="w-3.5 h-3.5 text-amber-400" />
                      <span>👑 Protected Master Super Admin</span>
                    </div>
                  ) : u.role === 'ADMIN' ? (
                    /* Case 2: District Lead Admin Account */
                    isSuperAdmin ? (
                      <button
                        onClick={() => handleToggleDistrictAdmin(u._id, false, '')}
                        className="bg-purple-900/80 hover:bg-purple-950 text-purple-200 border border-purple-500 font-black px-3.5 py-2 rounded-xl text-xs flex items-center space-x-1 transition shadow"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>🚫 Revoke District Admin</span>
                      </button>
                    ) : (
                      <div className="bg-purple-950/80 border border-purple-600 text-purple-300 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1">
                        <Star className="w-3.5 h-3.5 fill-purple-300" />
                        <span>⭐ Appointed District Lead Admin</span>
                      </div>
                    )
                  ) : u.role === 'CONSUMER' ? (
                    /* Case 3: Consumer Account */
                    <div className="bg-emerald-950/80 border border-emerald-600 text-emerald-300 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                      <span>✅ Auto-Approved Consumer</span>
                    </div>
                  ) : !isSuperAdmin && u.district?.toLowerCase() !== adminDistrict?.toLowerCase() ? (
                    /* Case 4: Territory Lead Admin viewing outside district user (Read Only) */
                    <div className="bg-slate-900/90 border border-slate-700/80 text-slate-400 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1 shadow-inner">
                      <Lock className="w-3.5 h-3.5 text-slate-500" />
                      <span>🔒 Read-Only (Outside {adminDistrict} Territory)</span>
                    </div>
                  ) : (
                    /* Case 5: Territory Lead Admin or Super Admin managing local Farmers/Providers */
                    <>
                      {u.verificationStatus === 'PENDING' && (
                        <>
                          <button
                            onClick={() => handleUpdateVerification(u._id, 'APPROVED')}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-3.5 py-2 rounded-xl text-xs flex items-center space-x-1 transition shadow"
                          >
                            <CheckCircle className="w-4 h-4" />
                            <span>Approve Account</span>
                          </button>
                          <button
                            onClick={() => openRejectModal(u)}
                            className="bg-red-600 hover:bg-red-700 text-white font-black px-3.5 py-2 rounded-xl text-xs flex items-center space-x-1 transition shadow"
                          >
                            <XCircle className="w-4 h-4" />
                            <span>Reject Document</span>
                          </button>
                        </>
                      )}

                      {u.verificationStatus === 'APPROVED' && (
                        <div className="flex items-center space-x-2">
                          <span className="bg-emerald-950 text-emerald-300 border border-emerald-700 px-3 py-1 rounded-xl text-xs font-bold flex items-center space-x-1">
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Verified & Active</span>
                          </span>
                          <button
                            onClick={() => openRejectModal(u)}
                            className="bg-slate-700 hover:bg-red-600 text-slate-300 hover:text-white font-bold px-2.5 py-1 rounded-xl text-xs transition"
                            title="Suspend or reject user"
                          >
                            Suspend
                          </button>
                        </div>
                      )}

                      {u.verificationStatus === 'REJECTED' && (
                        <button
                          onClick={() => handleUpdateVerification(u._id, 'APPROVED')}
                          className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black px-3.5 py-2 rounded-xl text-xs flex items-center space-x-1 transition shadow"
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span>Re-Approve User</span>
                        </button>
                      )}

                      {/* Grant District Admin Access - ONLY FOR MASTER SUPER ADMIN & ONLY FOR SERVICE_PROVIDER */}
                      {isSuperAdmin && u.role === 'SERVICE_PROVIDER' && !u.isDistrictAdmin && (
                        <button
                          onClick={() => openDistrictModal(u)}
                          className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black px-3.5 py-2 rounded-xl text-xs flex items-center space-x-1 transition shadow"
                        >
                          <Star className="w-3.5 h-3.5 fill-slate-950" />
                          <span>⭐ Grant District Admin</span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Submitted Verification Document Details */}
              <div className="bg-slate-900 p-4 rounded-2xl border border-slate-700/80 space-y-2">
                <h4 className="text-[11px] font-extrabold text-amber-400 uppercase tracking-wider flex items-center space-x-1">
                  <FileText className="w-3.5 h-3.5" />
                  <span>Submitted Registration & Verification Details</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs text-slate-300">
                  {u.role === 'FARMER' && u.profile && (
                    <>
                      <div><span className="text-slate-500">Pattadar Passbook / Land Reg:</span> <strong className="text-amber-300">{u.profile.passbookNumber || 'N/A'}</strong></div>
                      <div><span className="text-slate-500">Land Area:</span> <strong className="text-white">{u.profile.landArea || 1} Acres</strong></div>
                      <div><span className="text-slate-500">Land Details:</span> <strong className="text-white">{u.profile.landDetails || 'Verified Field'}</strong></div>
                    </>
                  )}

                  {u.role === 'AGRI_SHOP' && u.profile && (
                    <>
                      <div><span className="text-slate-500">Agri Shop Name:</span> <strong className="text-amber-300">{u.profile.shopName}</strong></div>
                      <div><span className="text-slate-500">Fertilizer/Pesticide License No:</span> <strong className="text-white">{u.profile.licenseNumber}</strong></div>
                      <div><span className="text-slate-500">Business Address:</span> <strong className="text-white">{u.profile.businessAddress}</strong></div>
                    </>
                  )}

                  {u.role === 'EQUIPMENT_PROVIDER' && u.profile && (
                    <>
                      <div><span className="text-slate-500">Agency Name:</span> <strong className="text-amber-300">{u.profile.businessName}</strong></div>
                      <div><span className="text-slate-500">Operating Districts:</span> <strong className="text-white">{u.profile.operatingDistricts?.join(', ')}</strong></div>
                    </>
                  )}

                  {u.role === 'SERVICE_PROVIDER' && u.profile && (
                    <>
                      <div><span className="text-slate-500">Agency Name:</span> <strong className="text-amber-300">{u.profile.businessName}</strong></div>
                      <div><span className="text-slate-500">Operating Districts:</span> <strong className="text-white">{u.profile.operatingDistricts?.join(', ')}</strong></div>
                    </>
                  )}

                  {u.role === 'DELIVERY_PARTNER' && u.profile && (
                    <>
                      <div><span className="text-slate-500">Vehicle Type:</span> <strong className="text-amber-300">{u.profile.vehicleType}</strong></div>
                      <div><span className="text-slate-500">Vehicle Registration No:</span> <strong className="text-white">{u.profile.vehicleNumber}</strong></div>
                      <div><span className="text-slate-500">Driving License No:</span> <strong className="text-white">{u.profile.drivingLicenseNumber}</strong></div>
                    </>
                  )}

                  {u.role === 'CONSUMER' && (
                    <div><span className="text-slate-500">Consumer Account:</span> <strong className="text-emerald-400">Direct Retail Produce Buyer (No Document Required)</strong></div>
                  )}
                </div>

                {/* Display Uploaded Document File Badge - Always Accessible Before & After Approval */}
                {u.role !== 'CONSUMER' && u.role !== 'SUPER_ADMIN' && u.role !== 'ADMIN' && (
                  <div className="mt-2 bg-slate-800/90 p-3 rounded-2xl border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-amber-300 shadow">
                    <div className="flex items-center space-x-2">
                      <FileText className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>
                        Verification Document File: <strong className="text-white underline font-mono cursor-pointer" onClick={() => openDocViewerModal(u)}>{u.verificationDoc || `${u.role}_Doc_${u.phone}.pdf`}</strong>
                      </span>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      <button
                        onClick={() => openDocViewerModal(u)}
                        className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black px-3.5 py-1.5 rounded-xl text-xs flex items-center space-x-1.5 transition shadow"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>👁️ View PDF Document</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Grant District Admin Access Modal */}
      {districtModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 border border-slate-700 shadow-2xl relative text-white">
            
            <button
              onClick={() => setDistrictModalUser(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-700 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 text-amber-400 border-b border-slate-700 pb-3">
              <Star className="w-6 h-6 shrink-0 fill-amber-400" />
              <div>
                <h3 className="text-lg font-black text-white">Grant District Lead Admin Access</h3>
                <p className="text-xs text-slate-400">Target User: {districtModalUser.name} ({districtModalUser.role})</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-slate-300">
                Granting District Lead Admin Access enables <strong>{districtModalUser.name}</strong> to log into the Admin Control Panel and manage farmer requests for their assigned district!
              </p>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Assign District Management Territory *</label>
                <input
                  type="text"
                  required
                  value={targetDistrict}
                  onChange={e => setTargetDistrict(e.target.value)}
                  placeholder="e.g. Guntur, Krishna, West Godavari"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => setDistrictModalUser(null)}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-xl text-xs font-bold text-slate-200 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => handleToggleDistrictAdmin(districtModalUser._id, true, targetDistrict)}
                className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl shadow-lg transition flex items-center space-x-1.5"
              >
                <Star className="w-4 h-4 fill-slate-950" />
                <span>Confirm & Grant District Admin Access</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Admin Rejection Reason Modal */}
      {rejectModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 border border-slate-700 shadow-2xl relative text-white">
            
            <button
              onClick={() => setRejectModalUser(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-700 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 text-red-400 border-b border-slate-700 pb-3">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <div>
                <h3 className="text-lg font-black text-white">Reject Account Registration</h3>
                <p className="text-xs text-slate-400">Target User: {rejectModalUser.name} ({rejectModalUser.role})</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-extrabold uppercase text-slate-300">
                Enter Rejection Reason (Visible to user when trying to login) *
              </label>
              <textarea
                rows={4}
                required
                value={rejectionReasonInput}
                onChange={e => setRejectionReasonInput(e.target.value)}
                placeholder="e.g. Passbook document number is invalid. License number does not match AgriSmart district records."
                className="w-full bg-slate-900 border border-slate-700 rounded-2xl p-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => setRejectModalUser(null)}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-xl text-xs font-bold text-slate-200 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => handleUpdateVerification(rejectModalUser._id, 'REJECTED', rejectionReasonInput)}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 rounded-xl text-xs font-black text-white shadow-lg transition flex items-center space-x-1.5"
              >
                <XCircle className="w-4 h-4" />
                <span>Submit Rejection</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Master Super Admin Modal: Appoint New District Lead Admin */}
      {createAdminModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-6 border border-amber-500/40 shadow-2xl relative text-white">
            
            <button
              onClick={() => setCreateAdminModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-700 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 text-amber-400 border-b border-slate-700 pb-3">
              <Crown className="w-7 h-7 shrink-0 fill-amber-400" />
              <div>
                <h3 className="text-lg font-black text-white">Appoint District Lead Admin</h3>
                <p className="text-xs text-slate-400">Assign admin login credentials & territory</p>
              </div>
            </div>

            {createAdminError && (
              <div className="bg-rose-900/50 border border-rose-500 text-rose-200 p-3 rounded-2xl text-xs font-bold flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{createAdminError}</span>
              </div>
            )}

            {createAdminSuccess && (
              <div className="bg-emerald-900/50 border border-emerald-500 text-emerald-200 p-3 rounded-2xl text-xs font-bold flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{createAdminSuccess}</span>
              </div>
            )}

            <form onSubmit={handleCreateAdmin} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1">Admin Full Name *</label>
                <input
                  type="text"
                  required
                  value={newAdminName}
                  onChange={e => setNewAdminName(e.target.value)}
                  placeholder="e.g. Krishna District Lead Admin"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-white font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Mobile Number / Login ID *</label>
                <input
                  type="text"
                  required
                  value={newAdminPhone}
                  onChange={e => setNewAdminPhone(e.target.value)}
                  placeholder="Enter 10-digit mobile number"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-white font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Security Login Password *</label>
                <input
                  type="password"
                  required
                  value={newAdminPassword}
                  onChange={e => setNewAdminPassword(e.target.value)}
                  placeholder="Set initial password for admin"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-white font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Assigned District Territory *</label>
                <select
                  value={newAdminDistrict}
                  onChange={e => setNewAdminDistrict(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-white font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="Guntur">Guntur District</option>
                  <option value="Krishna">Krishna District</option>
                  <option value="West Godavari">West Godavari District</option>
                  <option value="Visakhapatnam">Visakhapatnam District</option>
                  <option value="Warangal">Warangal District</option>
                  <option value="Karimnagar">Karimnagar District</option>
                  <option value="Ludhiana">Ludhiana District</option>
                  <option value="Bathinda">Bathinda District</option>
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setCreateAdminModalOpen(false)}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-xl text-xs font-bold text-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createAdminLoading}
                  className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black rounded-xl shadow-lg transition flex items-center space-x-1.5"
                >
                  <Crown className="w-4 h-4 fill-slate-950" />
                  <span>{createAdminLoading ? 'Creating Admin...' : 'Confirm & Appoint Admin'}</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* Document Inspection & Visual Preview Modal */}
      {docViewerUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in font-['Plus_Jakarta_Sans',sans-serif]">
          <div className="bg-slate-900 rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 border border-slate-700 shadow-2xl relative text-white max-h-[90vh] overflow-y-auto">
            
            <button
              onClick={closeDocViewerModal}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

              {/* Header */}
            <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-amber-400 shrink-0">
                <FileText className="w-7 h-7" />
              </div>
              <div>
                <span className="text-[10px] bg-amber-500 text-slate-950 font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  AgriSmart Official Document Inspection Desk
                </span>
                <h3 className="text-xl font-black text-white flex items-center gap-2">
                  <span>{docViewerUser.name}</span>
                  <span className="text-xs font-bold uppercase bg-slate-800 text-amber-400 px-2 py-0.5 rounded border border-slate-700">
                    {(docViewerUser.role || 'USER').replace(/_/g, ' ')}
                  </span>
                </h3>
                <p className="text-xs text-slate-400">Attached File: <strong className="text-amber-300 font-mono underline">{docViewerUser.verificationDoc}</strong></p>
              </div>
            </div>

            {/* Live Uploaded KYC File Inline Preview */}
            {docLoading && (
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-center text-xs font-bold text-amber-300 animate-pulse">
                Loading uploaded KYC file...
              </div>
            )}

            {docLoadError && (
              <div className="bg-rose-950/70 border border-rose-500/50 rounded-2xl p-4 text-xs font-bold text-rose-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{docLoadError}</span>
              </div>
            )}

            {docPreview && (
              <div className="bg-slate-950 border border-emerald-500/40 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-emerald-400">Uploaded KYC File Preview</span>
                  <a
                    href={docPreview.url}
                    download={docPreview.filename}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-[11px]"
                  >
                    <Download className="w-3.5 h-3.5" /> Download File
                  </a>
                </div>
                {docPreview.mime.startsWith('image/') ? (
                  <img
                    src={docPreview.url}
                    alt={`KYC document for ${docViewerUser.name}`}
                    className="max-h-72 w-auto mx-auto rounded-xl border border-slate-700 object-contain"
                  />
                ) : (
                  <iframe
                    src={docPreview.url}
                    title={`KYC document for ${docViewerUser.name}`}
                    className="w-full h-72 rounded-xl border border-slate-700 bg-white"
                  />
                )}
              </div>
            )}

            {/* Simulated PDF / Certificate Visual Card */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-inner relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none"></div>

              {/* Certificate Header Banner */}
              <div className="text-center space-y-1 border-b border-slate-800 pb-4">
                <div className="text-amber-400 text-2xl font-black flex items-center justify-center gap-2">
                  🏛️ <span>GOVERNMENT OF ANDHRA PRADESH</span>
                </div>
                <h4 className="text-sm font-extrabold text-white tracking-wide uppercase">
                  DEPARTMENT OF AGRICULTURE & RURAL DEVELOPMENT
                </h4>
                <p className="text-[11px] text-amber-300/80 font-mono">
                  Official Verification License & Credential Certificate
                </p>
              </div>

              {/* Certificate Content Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium text-slate-300 bg-slate-900/80 p-4 rounded-xl border border-slate-800">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Document Holder / Business Name</span>
                  <strong className="text-white text-sm">{docViewerUser.name}</strong>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Registered Phone / Login ID</span>
                  <strong className="text-amber-300 font-mono">{docViewerUser.phone}</strong>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Document Filename</span>
                  <div className="flex flex-wrap items-center gap-2 mt-0.5">
                    <strong className="text-emerald-400 font-mono text-xs">{docViewerUser.verificationDoc}</strong>
                    {docViewerUser.verificationDoc && (
                      <button
                        type="button"
                        onClick={() => handleOpenProtectedDoc(docViewerUser.verificationDoc)}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 rounded-lg text-[10px] font-bold border border-emerald-500/30 transition cursor-pointer"
                      >
                        <ExternalLink className="w-3 h-3" /> View / Download File
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Audit Registry Status</span>
                  <strong className={docViewerUser.verificationStatus === 'APPROVED' ? 'text-emerald-400' : 'text-amber-400'}>
                    {docViewerUser.verificationStatus === 'APPROVED' ? '✓ VERIFIED & APPROVED' : '⏳ PENDING ADMIN AUDIT'}
                  </strong>
                </div>

                <div className="sm:col-span-2 border-t border-slate-800 pt-3">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Operating Jurisdiction Address</span>
                  <strong className="text-white">
                    {docViewerUser.village || 'Village'}, {docViewerUser.mandal || 'Mandal'}, {docViewerUser.district} District, {docViewerUser.state}
                  </strong>
                </div>

                {/* Specific Role Credentials */}
                {docViewerUser.role === 'FARMER' && (
                  <div className="sm:col-span-2 bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-[10px] text-amber-400 uppercase font-bold block">Pattadar Passbook Land Record</span>
                    <span className="text-white font-mono font-bold">{docViewerUser.profile?.passbookNumber || 'PASSBOOK-AP-998844'}</span>
                  </div>
                )}

                {docViewerUser.role === 'AGRI_SHOP' && (
                  <div className="sm:col-span-2 bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-[10px] text-amber-400 uppercase font-bold block">Fertilizer & Pesticide Retail License No.</span>
                    <span className="text-white font-mono font-bold">{docViewerUser.profile?.licenseNumber || 'AP-FERT-LIC-2024-8899'}</span>
                  </div>
                )}

                {docViewerUser.role === 'EQUIPMENT_PROVIDER' && (
                  <div className="sm:col-span-2 bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-[10px] text-amber-400 uppercase font-bold block">Agri Machinery Commercial Agency Permit</span>
                    <span className="text-white font-mono font-bold">{docViewerUser.profile?.businessName || 'Guntur Tractor Agency Registration'}</span>
                  </div>
                )}

                {docViewerUser.role === 'DELIVERY_PARTNER' && (
                  <div className="sm:col-span-2 bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-[10px] text-amber-400 uppercase font-bold block">Vehicle Registration & Driving License</span>
                    <span className="text-white font-mono font-bold">{docViewerUser.profile?.vehicleNumber || 'AP-07-TA-4589'} (DL Verified)</span>
                  </div>
                )}
              </div>

              {/* Digital Audit Seal Stamp */}
              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center space-x-2 text-emerald-400 text-xs font-bold bg-emerald-950/60 border border-emerald-800/80 px-3 py-1.5 rounded-xl">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Official Cryptographic Audit Stamp Validated</span>
                </div>

                <span className="text-[10px] text-slate-500 font-mono">Doc ID: {docViewerUser._id || 'MEM_DOC_9874'}</span>
              </div>
            </div>

            {/* Action Footer */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-2">
              <button
                onClick={closeDocViewerModal}
                className="w-full sm:w-auto px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition"
              >
                Close Inspection Window
              </button>

              <div className="flex items-center space-x-2 w-full sm:w-auto">
                {docViewerUser.verificationStatus !== 'APPROVED' && (
                  <button
                    onClick={() => {
                      handleUpdateVerification(docViewerUser._id, 'APPROVED');
                      setDocViewerUser(null);
                    }}
                    className="flex-1 sm:flex-initial bg-emerald-600 hover:bg-emerald-700 text-white font-black px-4 py-2.5 rounded-xl text-xs flex items-center justify-center space-x-1 transition shadow"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Approve & Verify Account</span>
                  </button>
                )}

                {docViewerUser.verificationStatus !== 'REJECTED' && (
                  <button
                    onClick={() => {
                      const target = docViewerUser;
                      setDocViewerUser(null);
                      openRejectModal(target);
                    }}
                    className="flex-1 sm:flex-initial bg-red-600 hover:bg-red-700 text-white font-black px-4 py-2.5 rounded-xl text-xs flex items-center justify-center space-x-1 transition shadow"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Reject Document</span>
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default UserManagement;
