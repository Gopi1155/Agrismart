import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getAuthHeaders, fetchAuthWithRetry } from '../utils/authFetch';
import { getAllStates, getDistrictsForState } from '../utils/indiaTerritories';
import BackButton from '../components/BackButton';
import GuestLockedNotice from '../components/GuestLockedNotice';
import SpeechMicButton from '../components/SpeechMicButton';
import {
  Landmark,
  ShieldCheck,
  IndianRupee,
  CalendarClock,
  CheckSquare,
  Square,
  ExternalLink,
  Search,
  Sparkles,
  FileCheck2
} from 'lucide-react';

interface SchemeItem {
  id: string;
  name: string;
  shortTag: string;
  scope: 'CENTRAL' | 'STATE';
  category: string;
  subsidySummary: string;
  estimatedBenefit: number;
  eligibilityScore: number;
  deadlineWindow: string;
  portalUrl: string;
  eligibilityRules: string;
  requiredDocuments: string[];
  stepsToApply: string[];
}

interface PmfbyEstimate {
  cropName: string;
  acres: number;
  season: string;
  farmerSharePct: number;
  totalSumInsured: number;
  farmerPremium: number;
  govtSubsidyShare: number;
}

const SCHEME_CATEGORIES = [
  { id: 'ALL', label: 'All Schemes' },
  { id: 'INSURANCE', label: 'PMFBY Insurance' },
  { id: 'INCOME_SUPPORT', label: 'PM-KISAN & State Grants' },
  { id: 'SOLAR_IRRIGATION', label: 'Solar Pump & Drip' },
  { id: 'DRONE_MACHINERY', label: 'Drone & Tractor Subsidy' },
  { id: 'AQUACULTURE', label: 'Aquaculture (PMMSY)' },
  { id: 'CREDIT', label: '4% KCC Loan' }
];

const GovtSchemes: React.FC = () => {
  const { user, isAuthenticated } = useAuth();

  const isAqua = user?.role === 'AQUACULTURE' || user?.role === 'AQUACULTURE_PROVIDER';
  const [roleFilter, setRoleFilter] = useState<'FARMER' | 'AQUACULTURE'>(isAqua ? 'AQUACULTURE' : 'FARMER');
  const allStates = getAllStates();
  const [selectedState, setSelectedState] = useState(user?.state || 'Andhra Pradesh');
  const districts = getDistrictsForState(selectedState);
  const [selectedDistrict, setSelectedDistrict] = useState(user?.district || 'Guntur');
  const [landArea, setLandArea] = useState(String(user?.landArea || '2.5'));
  const [crop, setCrop] = useState(isAqua ? 'Vannamei Shrimp' : 'Paddy / Rice');
  const [category, setCategory] = useState('ALL');
  const [query, setQuery] = useState('');

  const [schemes, setSchemes] = useState<SchemeItem[]>([]);
  const [pmfbyEstimate, setPmfbyEstimate] = useState<PmfbyEstimate | null>(null);
  const [liveSourcesUsed, setLiveSourcesUsed] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (user?.state) setSelectedState(user.state);
    if (user?.district) setSelectedDistrict(user.district);
    if (user?.landArea) setLandArea(String(user.landArea));
  }, [user?.state, user?.district, user?.landArea]);

  const fetchMatchedSchemes = async () => {
    if (!isAuthenticated) {
      setSchemes([]);
      setPmfbyEstimate(null);
      return;
    }
    setLoading(true);
    try {
      const { res, data } = await fetchAuthWithRetry('/api/schemes/match', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          role: roleFilter,
          state: selectedState,
          district: selectedDistrict,
          landArea: Number(landArea) || 2,
          crop: crop.trim() || 'Paddy / Rice',
          category,
          query: query.trim()
        })
      });
      if (res.ok && data?.success) {
        setSchemes(Array.isArray(data.schemes) ? data.schemes : []);
        setPmfbyEstimate(data.pmfbyEstimate || null);
        setLiveSourcesUsed(Array.isArray(data.liveSourcesUsed) ? data.liveSourcesUsed : []);
      }
    } catch {
      // Keep UI state on transient failure
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatchedSchemes();
  }, [isAuthenticated, roleFilter, selectedState, category]);

  const toggleDocCheck = (schemeId: string, docName: string) => {
    const key = `${schemeId}::${docName}`;
    setCheckedDocs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <BackButton />

      <div className="bg-[#101828] text-white p-6 sm:p-8 rounded-3xl shadow-xl border border-[#1E293B] space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider bg-amber-400 text-gray-950 px-3 py-1 rounded-full">
            <Landmark className="w-3.5 h-3.5" aria-hidden="true" /> Govt Schemes, Subsidies &amp; PMFBY Insurance Advisor
          </span>
          {liveSourcesUsed.length > 0 && (
            <span className="text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 px-2.5 py-1 rounded-full">
              Live Sync: {liveSourcesUsed.join(' • ')}
            </span>
          )}
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">
          Eligibility Matcher, Deadlines &amp; Document Checklist
        </h1>
        <p className="text-xs sm:text-sm text-[#94A3B8] max-w-3xl">
          Discover Central &amp; State agriculture/aquaculture subsidies (PM-KISAN, PMFBY Crop Insurance, PM-KUSUM Solar Pumps, Agri-Drone grants, PMMSY), estimate insurance premiums, and verify required documents.
        </p>
      </div>

      {!isAuthenticated ? (
        <GuestLockedNotice
          title="Personalized Govt Schemes & Insurance Estimator Locked in Guest Mode"
          role={isAqua ? 'AQUACULTURE' : 'FARMER'}
        />
      ) : (
        <>
          {/* Profile Matcher Bar */}
          <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-5 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#101828] mb-1">Grower Type</label>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value as 'FARMER' | 'AQUACULTURE')}
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3 py-2.5 text-xs font-bold text-[#101828]"
                >
                  <option value="FARMER">Farmer / Cultivator</option>
                  <option value="AQUACULTURE">Aquaculture / Fish &amp; Shrimp</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#101828] mb-1">State</label>
                <select
                  value={selectedState}
                  onChange={(e) => {
                    const st = e.target.value;
                    setSelectedState(st);
                    const d = getDistrictsForState(st);
                    if (d.length > 0) setSelectedDistrict(d[0]);
                  }}
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3 py-2.5 text-xs font-bold text-[#101828]"
                >
                  {allStates.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#101828] mb-1">District</label>
                <select
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3 py-2.5 text-xs font-bold text-[#101828]"
                >
                  {!districts.includes(selectedDistrict) && <option value={selectedDistrict}>{selectedDistrict}</option>}
                  {districts.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#101828] mb-1">
                  {roleFilter === 'AQUACULTURE' ? 'Pond Area (Acres)' : 'Land Area (Acres)'}
                </label>
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={landArea}
                  onChange={(e) => setLandArea(e.target.value)}
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3 py-2.5 text-xs font-bold text-[#101828]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#101828] mb-1">Primary Crop / Species</label>
                <div className="relative">
                  <input
                    type="text"
                    value={crop}
                    onChange={(e) => setCrop(e.target.value)}
                    placeholder="e.g. Paddy, Chilli, Vannamei"
                    className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl pl-3 pr-10 py-2.5 text-xs font-bold text-[#101828]"
                  />
                  <SpeechMicButton
                    value={crop}
                    onResult={setCrop}
                    mode="replace"
                    ariaLabel="Speak crop or aquaculture species"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" aria-hidden="true" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search schemes (PMFBY, Drone, Solar Pump, PM-KISAN, KCC, PMMSY)..."
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl pl-9 pr-10 py-2 text-xs font-semibold text-[#101828]"
                />
                <SpeechMicButton
                  value={query}
                  onResult={setQuery}
                  mode="replace"
                  ariaLabel="Speak government scheme keyword"
                />
              </div>

              <button
                type="button"
                onClick={fetchMatchedSchemes}
                disabled={loading}
                className="btn-primary !py-2.5 !px-5 rounded-xl text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <Sparkles className="w-4 h-4 text-amber-300" aria-hidden="true" />
                <span>{loading ? 'Matching Schemes...' : 'Match Eligible Schemes'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {SCHEME_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition ${
                    category === c.id
                      ? 'bg-[#101828] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* PMFBY Crop Insurance Calculator Banner */}
          {pmfbyEstimate && (
            <div className="bg-gradient-to-r from-emerald-950 via-[#101828] to-blue-950 text-white rounded-3xl p-5 sm:p-6 shadow-xl border border-emerald-800/50 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
                    PMFBY Instant Insurance Calculator • {pmfbyEstimate.season}
                  </span>
                  <h2 className="text-base sm:text-xl font-black mt-1">
                    Estimated Crop Insurance Cover for {pmfbyEstimate.cropName} ({pmfbyEstimate.acres} Acres)
                  </h2>
                </div>
                <span className="text-xs font-bold text-amber-300">
                  Farmer Share: {pmfbyEstimate.farmerSharePct}% Only
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center sm:text-left">
                <div className="bg-white/10 border border-white/15 rounded-2xl p-3.5">
                  <span className="text-[11px] text-slate-300 block">Total Crop Sum Insured</span>
                  <span className="text-xl font-black text-white">₹{pmfbyEstimate.totalSumInsured.toLocaleString('en-IN')}</span>
                </div>
                <div className="bg-emerald-500/20 border border-emerald-400/40 rounded-2xl p-3.5">
                  <span className="text-[11px] text-emerald-200 block">Your Subsidized Premium</span>
                  <span className="text-xl font-black text-emerald-300">₹{pmfbyEstimate.farmerPremium.toLocaleString('en-IN')}</span>
                </div>
                <div className="bg-blue-500/20 border border-blue-400/40 rounded-2xl p-3.5">
                  <span className="text-[11px] text-blue-200 block">Govt Premium Subsidy Covered</span>
                  <span className="text-xl font-black text-blue-200">₹{pmfbyEstimate.govtSubsidyShare.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          )}

          {/* Matched Schemes Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {schemes.map((scheme) => {
              const readyCount = scheme.requiredDocuments.filter((doc) => checkedDocs[`${scheme.id}::${doc}`]).length;
              return (
                <article
                  key={scheme.id}
                  className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-5 sm:p-6 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-black uppercase bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                          {scheme.scope === 'STATE' ? `${selectedState} State Scheme` : 'Central Govt Scheme'}
                        </span>
                        <span className="text-[10px] font-black uppercase bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">
                          {scheme.shortTag}
                        </span>
                      </div>
                      <span className="text-[11px] font-black text-[#15803D] bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                        {scheme.eligibilityScore}% Match
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-black text-[#101828] leading-snug">
                      {scheme.name}
                    </h3>

                    <p className="text-xs text-[#334155] leading-relaxed">{scheme.subsidySummary}</p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3">
                        <span className="text-[10px] font-bold text-emerald-800 block uppercase">Est. Max Benefit / Cover</span>
                        <span className="text-base font-black text-[#15803D] flex items-center gap-0.5">
                          <IndianRupee className="w-4 h-4" aria-hidden="true" />
                          {scheme.estimatedBenefit.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3">
                        <span className="text-[10px] font-bold text-amber-900 block uppercase flex items-center gap-1">
                          <CalendarClock className="w-3 h-3" aria-hidden="true" /> Deadline / Window
                        </span>
                        <span className="text-xs font-bold text-amber-950">{scheme.deadlineWindow}</span>
                      </div>
                    </div>

                    <p className="text-[11px] text-[#64748B]">
                      <strong>Eligibility:</strong> {scheme.eligibilityRules}
                    </p>

                    {/* Interactive Document Checklist */}
                    <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-3.5 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-black text-[#101828] flex items-center gap-1.5">
                          <FileCheck2 className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
                          Required Documents Checklist
                        </span>
                        <span className="text-[11px] font-bold text-[#16A34A]">
                          {readyCount}/{scheme.requiredDocuments.length} Ready
                        </span>
                      </div>
                      <ul className="space-y-1.5">
                        {scheme.requiredDocuments.map((doc) => {
                          const isChecked = Boolean(checkedDocs[`${scheme.id}::${doc}`]);
                          return (
                            <li key={doc}>
                              <button
                                type="button"
                                onClick={() => toggleDocCheck(scheme.id, doc)}
                                className="w-full text-left flex items-start gap-2 text-xs text-[#334155] hover:text-[#101828] cursor-pointer"
                              >
                                {isChecked ? (
                                  <CheckSquare className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" aria-hidden="true" />
                                ) : (
                                  <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                                )}
                                <span className={isChecked ? 'line-through text-slate-400' : 'font-medium'}>{doc}</span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                    <span className="text-[11px] text-[#64748B] flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" />
                      Verified Official Portal
                    </span>
                    <a
                      href={scheme.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary !py-2 !px-4 rounded-xl text-xs font-black inline-flex items-center gap-1.5"
                    >
                      <span>Open Official Portal</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default GovtSchemes;
