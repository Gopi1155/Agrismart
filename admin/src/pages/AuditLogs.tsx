import React, { useState, useEffect } from 'react';
import { History, ShieldCheck } from 'lucide-react';

const AuditLogs: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const currentUser = JSON.parse(localStorage.getItem('agrismart_user') || '{}');
  const isSuperAdmin = currentUser.role === 'SUPER_ADMIN';

  useEffect(() => {
    if (isSuperAdmin) {
      fetchLogs();
    }
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('agrismart_token');
      const res = await fetch('/api/admin/audit-logs', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) setLogs(data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4 font-['Plus_Jakarta_Sans',sans-serif]">
        <div className="w-16 h-16 bg-rose-500/20 border border-rose-500/40 rounded-3xl flex items-center justify-center mx-auto text-rose-400 text-3xl shadow-xl">
          📜
        </div>
        <h2 className="text-2xl font-black text-white">Access Denied — Master Super Admin Only</h2>
        <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
          System Audit Log Exploration is restricted exclusively to the <strong>Master Super Admin</strong>. District Lead Admins have direct access to manage & dispatch requests and verify accounts for their assigned district territory.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-slate-800 p-6 sm:p-8 rounded-3xl border border-slate-700 shadow-xl flex justify-between items-center">
        <div>
          <span className="text-xs bg-amber-500 text-slate-950 font-bold px-2.5 py-0.5 rounded-full uppercase">
            Platform Security & Compliance
          </span>
          <h1 className="text-2xl sm:text-3xl font-black mt-1">📜 AgriSmart Audit Log Explorer</h1>
        </div>
        <History className="w-10 h-10 text-amber-400 shrink-0" />
      </div>

      {loading ? (
        <div className="bg-slate-800 p-12 rounded-3xl border border-slate-700 text-center text-amber-400 font-bold text-sm animate-pulse">
          Loading audit logs...
        </div>
      ) : logs.length === 0 ? (
        <div className="bg-slate-800 p-12 rounded-3xl border border-slate-700 text-center text-slate-400 text-sm">
          No audit logs recorded yet.
        </div>
      ) : (
        <div className="space-y-3">
          {logs.map((log, i) => (
            <div key={i} className="bg-slate-800 p-4 rounded-2xl border border-slate-700 text-xs flex justify-between items-center">
              <div>
                <span className="font-extrabold text-amber-400 uppercase">{log.action}</span>
                <span className="text-slate-300 ml-2 font-semibold">Entity: {log.entity} ({log.entityId})</span>
                <p className="text-slate-400 text-[11px] mt-0.5">Role: {log.userRole}</p>
              </div>
              <span className="text-slate-500 text-[10px] font-mono">{new Date(log.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AuditLogs;
