import React, { createContext, useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { ShieldCheck, LogIn, UserPlus, X, Lock } from 'lucide-react';

interface PromptState {
  open: boolean;
  actionLabel: string;
  role: string;
}

interface LoginPromptContextType {
  requireLogin: (actionLabel?: string, role?: string, forceRole?: boolean) => boolean;
}

const LoginPromptContext = createContext<LoginPromptContextType | undefined>(undefined);

export const LoginPromptProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, guestRole, exitGuestMode } = useAuth();
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState<PromptState>({
    open: false,
    actionLabel: 'use this feature',
    role: 'FARMER'
  });

  const requireLogin = (
    actionLabel: string = 'use this feature',
    role?: string,
    forceRole: boolean = false
  ): boolean => {
    if (isAuthenticated) return true;
    const savedRole =
      localStorage.getItem('agrismart_selected_role') ||
      localStorage.getItem('agrismart_guest_role') ||
      guestRole;
    const resolvedRole = forceRole ? (role || savedRole || 'FARMER') : (savedRole || role || 'FARMER');

    setPrompt({
      open: true,
      actionLabel,
      role: resolvedRole
    });
    return false;
  };

  const handleConfirmLogin = () => {
    const targetRole = prompt.role;
    setPrompt((prev) => ({ ...prev, open: false }));
    exitGuestMode();
    localStorage.setItem('agrismart_selected_role', targetRole);
    navigate(`/login?role=${encodeURIComponent(targetRole)}`);
  };

  const handleRegister = () => {
    const targetRole = prompt.role;
    setPrompt((prev) => ({ ...prev, open: false }));
    exitGuestMode();
    localStorage.setItem('agrismart_selected_role', targetRole);
    navigate(`/register?role=${encodeURIComponent(targetRole)}`);
  };

  return (
    <LoginPromptContext.Provider value={{ requireLogin }}>
      {children}

      {prompt.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-emerald-200 relative space-y-5 text-[#101828]">
            <button
              type="button"
              onClick={() => setPrompt((prev) => ({ ...prev, open: false }))}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition cursor-pointer"
              aria-label="Close login confirmation"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-2">
              <div className="w-14 h-14 bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center mx-auto border border-amber-300 shadow-sm">
                <Lock className="w-7 h-7" />
              </div>
              <span className="inline-block text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 px-3 py-0.5 rounded-full border border-amber-300">
                Login Compulsory
              </span>
              <h2 className="text-xl font-black text-[#101828]">Confirm Login to Continue</h2>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Guest Visitor Mode is <strong className="text-[#101828]">View Only</strong>. To{' '}
                <strong className="text-[#101828]">{prompt.actionLabel}</strong>, please confirm and sign in with your verified account.
              </p>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 text-[11px] text-emerald-900 flex items-center gap-2 font-semibold">
              <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0" />
              <span>All roles require verified authentication before submitting requests, orders, or bookings.</span>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleConfirmLogin}
                className="w-full btn-primary !py-3.5 text-sm font-black flex items-center justify-center gap-2 cursor-pointer shadow-lg"
              >
                <LogIn className="w-4 h-4" />
                <span>Confirm &amp; Go to Login</span>
              </button>

              <button
                type="button"
                onClick={handleRegister}
                className="w-full py-3 rounded-full bg-slate-100 hover:bg-slate-200 text-[#101828] text-xs font-black flex items-center justify-center gap-2 transition cursor-pointer border border-slate-200"
              >
                <UserPlus className="w-4 h-4 text-[#16A34A]" />
                <span>New User? Register Account</span>
              </button>

              <button
                type="button"
                onClick={() => setPrompt((prev) => ({ ...prev, open: false }))}
                className="w-full py-2 text-xs font-bold text-[#64748B] hover:text-[#101828] transition cursor-pointer"
              >
                Continue View-Only as Guest
              </button>
            </div>
          </div>
        </div>
      )}
    </LoginPromptContext.Provider>
  );
};

export const useLoginPrompt = () => {
  const ctx = useContext(LoginPromptContext);
  if (!ctx) throw new Error('useLoginPrompt must be used within LoginPromptProvider');
  return ctx;
};
