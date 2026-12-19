import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Lock, Phone, ArrowRight, CheckCircle2, AlertCircle, Eye, EyeOff, Crown, Star, MapPin } from 'lucide-react';

const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const cleanPhone = phone.trim();
    const cleanPassword = password.trim();

    if (!cleanPhone || !cleanPassword) {
      setError('Please enter both your Admin mobile number and security password.');
      return;
    }

    setLoading(true);

    let userObj: any = null;
    let tokenStr = '';
    let serverErrorMsg = '';

    try {
      let res: Response | null = null;
      const endpoints = ['/api/auth/login', 'http://127.0.0.1:5000/api/auth/login', 'http://localhost:5000/api/auth/login'];
      for (const url of endpoints) {
        try {
          res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone: cleanPhone, password: cleanPassword })
          });
          break;
        } catch {
          res = null;
        }
      }

      if (res) {
        const rawText = await res.text().catch(() => '');
        let data: any = null;
        if (rawText.trim()) {
          try {
            data = JSON.parse(rawText);
          } catch {
            data = null;
          }
        }
        if (data && res.ok && data.success && data.user) {
          userObj = data.user;
          tokenStr = data.token;
        } else if (!data && res.status >= 500) {
          serverErrorMsg = 'Backend server is waking up or temporarily unavailable. Please wait a few seconds and try again.';
        } else {
          serverErrorMsg = data?.message || 'Invalid admin credentials. Please check your mobile number and password.';
        }
      } else {
        serverErrorMsg = 'Unable to connect to AgriSmart Backend Server. Please ensure the backend is running.';
      }
    } catch {
      serverErrorMsg = 'Authentication failed. Please check your credentials and try again.';
    }

    if (!userObj || !tokenStr) {
      setError(serverErrorMsg || 'Invalid admin credentials. Please check your mobile number and security password.');
      setLoading(false);
      return;
    }

    if (userObj.role !== 'ADMIN' && userObj.role !== 'SUPER_ADMIN') {
      setError(`Access denied. Role '${userObj.role}' is not authorized to access the Admin Control Panel.`);
      setLoading(false);
      return;
    }

    localStorage.setItem('agrismart_token', tokenStr);
    localStorage.setItem('agrismart_user', JSON.stringify(userObj));

    const roleBadge = userObj.role === 'SUPER_ADMIN' ? '👑 Master Super Admin' : `⭐ AgriSmart Service Provider Admin (${userObj.district || userObj.managedDistrict || 'Guntur'})`;
    setSuccess(`✓ Authenticated as ${roleBadge}! Redirecting to Console...`);

    setTimeout(() => {
      navigate('/');
    }, 1000);

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 font-['Plus_Jakarta_Sans',sans-serif]">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative">
        
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-gradient-to-tr from-amber-500/20 to-emerald-500/20 border border-amber-500/40 rounded-2xl flex items-center justify-center mx-auto text-amber-400 text-3xl shadow-inner">
            👨‍💼
          </div>
          <span className="text-[10px] bg-amber-500 text-slate-950 font-black px-3 py-0.5 rounded-full uppercase tracking-wider">
            AgriSmart Central Operations
          </span>
          <h1 className="text-2xl font-black text-white">Admin Portal Login</h1>
          <p className="text-xs text-slate-400">Enter your assigned mobile number & security password</p>
        </div>

        {error && (
          <div className="bg-rose-900/50 border border-rose-500 text-rose-200 p-3.5 rounded-2xl text-xs font-bold flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="bg-emerald-900/50 border border-emerald-500 text-emerald-200 p-3.5 rounded-2xl text-xs font-bold flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{success}</span>
          </div>
        )}

        {/* Login Form */}
        <form noValidate onSubmit={handleLogin} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-300 mb-1">Admin Mobile Number / Login ID</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="Enter admin phone number"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-3 py-2.5 text-white font-bold text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1">Admin Security Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-10 py-2.5 text-white font-bold text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400 hover:text-white transition focus:outline-none"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black py-3 rounded-xl shadow-lg transition flex items-center justify-center space-x-2 text-sm"
            >
              <span>{loading ? 'Authenticating Admin...' : 'Authenticate & Enter Console'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="text-center pt-2 border-t border-slate-800">
          <a
            href="http://localhost:5173"
            target="_blank"
            rel="noreferrer"
            className="text-xs text-slate-400 hover:text-amber-400 font-semibold"
          >
            🌐 Open AgriSmart User & Farmer App (Port 5173) ↗
          </a>
        </div>

      </div>
    </div>
  );
};

export default AdminLogin;
