import React from 'react';
import { Link } from 'react-router-dom';
import { AgriSmartLogo } from './AgriSmartLogo';

const Footer: React.FC = () => {
  return (
    <footer className="relative bg-[#0B1220]/95 backdrop-blur-xl text-white border-t border-white/10 mt-12 overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          
          {/* AgriSmart 2.0 Brand Col */}
          <AgriSmartLogo layout="horizontal" size={24} theme="dark" showTagline />

          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-5 text-[11px] text-slate-400">
            <span>© 2026 AgriSmart 2.0 Platform. All rights reserved.</span>
            <div className="flex items-center gap-4">
              <Link to="/privacy-policy" className="text-emerald-400 hover:text-emerald-300 font-semibold hover:underline transition">
                Privacy Policy
              </Link>
              <Link to="/terms" className="text-slate-300 hover:text-white font-semibold hover:underline transition">
                Terms of Service
              </Link>
            </div>
          </div>

        </div>
      </div>
    </footer>
  );
};

export default Footer;
