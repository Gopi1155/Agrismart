import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAuthHeaders } from '../utils/authFetch';
import { getAllStates, getDistrictsForState } from '../utils/indiaTerritories';
import BackButton from '../components/BackButton';
import { ShieldCheck, Lock, FileText, Database, EyeOff, PhoneCall, Scale, CheckCircle2, MapPin } from 'lucide-react';

interface NodalOfficerInfo {
  name: string;
  phone: string;
  district: string;
  state?: string;
}

const PrivacyPolicy: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const allStates = getAllStates();

  const [selectedState, setSelectedState] = useState<string>(
    () => user?.state || localStorage.getItem('agrismart_user_state') || 'Andhra Pradesh'
  );
  const districts = getDistrictsForState(selectedState);
  const [selectedDistrict, setSelectedDistrict] = useState<string>(
    () => user?.district || localStorage.getItem('agrismart_user_district') || 'Guntur'
  );
  const [nodalOfficer, setNodalOfficer] = useState<NodalOfficerInfo | null>(null);
  const [officerLoading, setOfficerLoading] = useState<boolean>(false);

  useEffect(() => {
    if (user?.state) setSelectedState(user.state);
    if (user?.district) setSelectedDistrict(user.district);
  }, [user?.state, user?.district]);

  useEffect(() => {
    if (!isAuthenticated) {
      setNodalOfficer(null);
      setOfficerLoading(false);
      return;
    }

    const cleanDistrict = selectedDistrict.trim();
    if (!cleanDistrict) {
      setNodalOfficer(null);
      return;
    }

    const controller = new AbortController();
    setOfficerLoading(true);

    fetch(
      `/api/district-services/nodal-officer?district=${encodeURIComponent(cleanDistrict)}&state=${encodeURIComponent(selectedState)}`,
      { headers: getAuthHeaders(false), signal: controller.signal }
    )
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && data.assigned && data.officer?.phone) {
          setNodalOfficer(data.officer);
        } else {
          setNodalOfficer(null);
        }
      })
      .catch((err) => {
        if (err?.name !== 'AbortError') {
          setNodalOfficer(null);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setOfficerLoading(false);
        }
      });

    return () => controller.abort();
  }, [selectedDistrict, selectedState, isAuthenticated]);

  const telHref = nodalOfficer?.phone
    ? `tel:${nodalOfficer.phone.replace(/[^0-9+]/g, '')}`
    : '';
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <BackButton />
        <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
          Updated Dec 2026
        </span>
      </div>

      {/* Hero Header */}
      <div className="bg-gradient-to-br from-[#0B1220] via-[#101828] to-[#0F241D] text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden border border-white/10 reveal-card">
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-3 py-1 rounded-full">
            <ShieldCheck className="w-4 h-4" />
            <span>AgriSmart 2.0 Trust & Governance</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Privacy Policy &amp; Terms of Service
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            How AgriSmart 2.0 protects farmer, buyer, dealer, and service provider identities, verification documents, and regional agricultural data across India.
          </p>
          <div className="flex flex-wrap gap-2 pt-2 text-xs">
            <a href="#privacy-policy" className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold transition border border-white/15">
              Privacy Policy
            </a>
            <a href="#terms-of-service" className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold transition border border-white/15">
              Terms of Service
            </a>
          </div>
        </div>
      </div>

      {/* Section 1: Privacy Policy */}
      <section id="privacy-policy" className="agri-card p-6 sm:p-8 space-y-6 reveal-card">
        <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-[#0F172A]">1. Privacy Policy</h2>
            <p className="text-xs text-[#64748B]">Data collection, document encryption, and centralized coordination</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-slate-700">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <h3 className="font-bold text-[#0F172A] flex items-center gap-2 text-sm">
              <Database className="w-4 h-4 text-emerald-600" />
              <span>Information We Collect</span>
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4">
              <li>Account details: Name, mobile number, state, district, mandal, and village.</li>
              <li>Role KYC details: Land area/Passbook number, Fertilizer/Seed license, Vehicle RC, or Aquaculture CAA permit.</li>
              <li>Operational requests: Crop listings, machinery rentals, soil/water testing bookings, and order statuses.</li>
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <h3 className="font-bold text-[#0F172A] flex items-center gap-2 text-sm">
              <EyeOff className="w-4 h-4 text-emerald-600" />
              <span>Zero Direct Role-to-Role Exposure</span>
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4">
              <li>Farmers, buyers, equipment providers, and logistics fleets never receive unauthorized direct personal phone numbers or private documents of other roles.</li>
              <li>All coordination routes through AgriSmart&apos;s verified district service hub and admin workflow.</li>
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <h3 className="font-bold text-[#0F172A] flex items-center gap-2 text-sm">
              <FileText className="w-4 h-4 text-emerald-600" />
              <span>KYC Document Security</span>
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4">
              <li>Uploaded verification files (Passbooks, Licenses, RC documents) are stored privately and never served publicly without authentication.</li>
              <li>Only the document owner and verified Admin / Super Admin officers can inspect uploaded KYC files via authenticated tokens.</li>
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <h3 className="font-bold text-[#0F172A] flex items-center gap-2 text-sm">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>External Data &amp; AI Transparency</span>
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4">
              <li>Weather advisories query OpenWeatherMap using district/GPS coordinates only when authenticated and requested.</li>
              <li>Crop recommendations, leaf disease scans, predictive analytics, fertilizer/product scans, and our 13-language voice assistant use Google Gemini AI (with rule-based fallback) and are advisory in nature.</li>
              <li>All operational data, Mandi, Weather, Catalog, AI, and Nodal Officer APIs strictly require JWT login; Guest Visitor mode never exposes real-time records or contacts.</li>
              <li>Passwords are one-way hashed using bcrypt and never stored or returned in plaintext.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Section 2: Terms of Service */}
      <section id="terms-of-service" className="agri-card p-6 sm:p-8 space-y-5 reveal-card">
        <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
          <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-[#0F172A]">2. Terms of Service</h2>
            <p className="text-xs text-[#64748B]">Platform usage rules, role accountability &amp; advisories</p>
          </div>
        </div>

        <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <p>
              <strong className="text-[#0F172A]">Authentic Registration &amp; KYC:</strong> Users must submit genuine identity, land, shop license, vehicle RC, or aquaculture permit records matching their district and state. Accounts with falsified credentials may be suspended by District Administrators.
            </p>
          </div>
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <p>
              <strong className="text-[#0F172A]">Mandi Rates &amp; AI Advisories Disclaimer:</strong> Daily mandi market prices, crop recommendations, and AI disease diagnoses are provided for decision support. Farmers should confirm final mandi auction rates with local APMC yards and verify severe crop/pond treatments with AgriSmart field officers.
            </p>
          </div>
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <p>
              <strong className="text-[#0F172A]">Security &amp; Fair Use:</strong> Automated scraping, credential sharing, admin impersonation, or bypassing role-isolation controls is prohibited.
            </p>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="text-xs text-emerald-950 space-y-1" aria-live="polite">
              <strong className="block text-sm">Questions or Data Removal Requests?</strong>
              {!isAuthenticated ? (
                <span>
                  District Nodal Officer contact numbers are private.{' '}
                  <Link to="/login" className="font-bold underline text-emerald-800 hover:text-emerald-950">
                    Sign in
                  </Link>{' '}
                  to view the assigned District Nodal Officer for <strong>{selectedDistrict}</strong> or submit data removal requests.
                </span>
              ) : officerLoading ? (
                <span>Checking assigned District Nodal Officer for {selectedDistrict}...</span>
              ) : nodalOfficer ? (
                <span>
                  Contact your <strong>{nodalOfficer.district}</strong> District Nodal Officer (
                  <strong>{nodalOfficer.name}</strong>) for assistance or data removal requests.
                </span>
              ) : (
                <span>
                  No District Nodal Officer number is assigned for <strong>{selectedDistrict}</strong> yet.
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {!officerLoading && nodalOfficer && telHref && (
                <a href={telHref} className="btn-primary !py-2 !px-4 text-xs inline-flex items-center gap-1.5">
                  <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{nodalOfficer.phone}</span>
                </a>
              )}
              <Link to="/roles" className="btn-outline !py-2 !px-4 text-xs">
                Back to Roles
              </Link>
            </div>
          </div>

          {!user?.district && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-emerald-200/80">
              <div>
                <label htmlFor="privacy-state" className="block text-[11px] font-bold text-emerald-950 mb-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-emerald-700" aria-hidden="true" />
                  <span>State</span>
                </label>
                <select
                  id="privacy-state"
                  value={selectedState}
                  onChange={(e) => {
                    const nextState = e.target.value;
                    setSelectedState(nextState);
                    const nextDistricts = getDistrictsForState(nextState);
                    if (nextDistricts.length > 0) setSelectedDistrict(nextDistricts[0]);
                  }}
                  className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  {allStates.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="privacy-district" className="block text-[11px] font-bold text-emerald-950 mb-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-emerald-700" aria-hidden="true" />
                  <span>District</span>
                </label>
                <select
                  id="privacy-district"
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  {selectedDistrict && !districts.includes(selectedDistrict) && (
                    <option value={selectedDistrict}>{selectedDistrict}</option>
                  )}
                  {districts.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default PrivacyPolicy;
