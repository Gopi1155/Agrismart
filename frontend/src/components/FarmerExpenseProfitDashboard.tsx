import React, { useState, useEffect, useMemo } from 'react';
import {
  TrendingUp,
  Mountain,
  Receipt,
  Tractor,
  PiggyBank,
  Percent,
  SlidersHorizontal,
  CheckCircle2,
  Plus,
  RotateCcw,
  RefreshCw,
  Lock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useLoginPrompt } from '../context/LoginPromptContext';
import { getAuthHeaders } from '../utils/authFetch';
import { translateTextsClient } from '../utils/clientTranslate';
import { getFarmProfitStrings, REAL_SYNC_LABELS } from '../utils/farmProfitTranslations';
import SpeechMicButton from './SpeechMicButton';

const parseSpokenAmount = (spoken: string): string => {
  const cleaned = String(spoken || '').replace(/,/g, '').trim();
  const numMatch = cleaned.match(/\d+(?:\.\d+)?/);
  if (numMatch) {
    let val = parseFloat(numMatch[0]);
    if (/lakh|lac/i.test(cleaned)) val *= 100000;
    else if (/thousand|k\b/i.test(cleaned)) val *= 1000;
    else if (/hundred/i.test(cleaned)) val *= 100;
    return String(Math.round(val));
  }
  return '';
};

interface CropBudgetPlan {
  id: string;
  cropName: string;
  acres: number;
  seedCost: number;
  fertilizerCost: number;
  labourCost: number;
  equipmentCost: number;
  waterElectricityCost: number;
  expectedRevenue: number;
}

type YieldScenario = 'projected' | 'conservative' | 'high';

const createEmptyPlan = (baseAcres: number, cropName = 'My Crop'): CropBudgetPlan => ({
  id: `crop_${cropName.toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'main'}`,
  cropName,
  acres: Math.max(0, Number(baseAcres) || 0),
  seedCost: 0,
  fertilizerCost: 0,
  labourCost: 0,
  equipmentCost: 0,
  waterElectricityCost: 0,
  expectedRevenue: 0
});

const COST_COLORS = [
  { key: 'seedCost', color: '#E11D48', labelKey: 'seedCost' },
  { key: 'fertilizerCost', color: '#F59E0B', labelKey: 'fertilizerCost' },
  { key: 'labourCost', color: '#8B5CF6', labelKey: 'labourCost' },
  { key: 'equipmentCost', color: '#0D9488', labelKey: 'equipmentCost' },
  { key: 'waterElectricityCost', color: '#3B82F6', labelKey: 'waterElectricityCost' }
] as const;

const FarmerExpenseProfitDashboard: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { language } = useLanguage();
  const { requireLogin } = useLoginPrompt();
  const s = getFarmProfitStrings(language);
  const syncCopy = REAL_SYNC_LABELS[language] || REAL_SYNC_LABELS.en!;

  const storageKey = `agrismart_real_farm_budget_${user?.id || 'farmer'}`;

  const [hasSavedLocal, setHasSavedLocal] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem(storageKey));
    } catch {
      return false;
    }
  });

  const [plans, setPlans] = useState<CropBudgetPlan[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed?.plans) && parsed.plans.length > 0) return parsed.plans;
      }
    } catch {
      // Fallback to zeroed plan with real farmer acreage.
    }
    return [createEmptyPlan(Number(user?.landArea) || 0, 'My Crop')];
  });

  const [yieldScenario, setYieldScenario] = useState<YieldScenario>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.yieldScenario) return parsed.yieldScenario;
      }
    } catch {
      // Ignore parse error.
    }
    return 'projected';
  });

  const [selectedPlanId, setSelectedPlanId] = useState<string>(() => plans[0]?.id || 'ALL');
  const [newCropName, setNewCropName] = useState('');
  const [showAddCrop, setShowAddCrop] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [liveMandiInfo, setLiveMandiInfo] = useState<{ crop: string; modalPrice: number; market: string } | null>(null);
  const [translatedMandi, setTranslatedMandi] = useState<{ crop: string; market: string } | null>(null);

  useEffect(() => {
    let active = true;
    if (!liveMandiInfo || language === 'en') {
      setTranslatedMandi(null);
      return;
    }
    translateTextsClient([liveMandiInfo.crop, liveMandiInfo.market], language).then(([crop, market]) => {
      if (active) setTranslatedMandi({ crop, market });
    });
    return () => {
      active = false;
    };
  }, [liveMandiInfo, language]);

  const formatCropLabel = (name: string) => (name === 'My Crop' ? s.allCropPlans : name);

  useEffect(() => {
    if (!plans.some((p) => p.id === selectedPlanId) && selectedPlanId !== 'ALL') {
      setSelectedPlanId(plans[0]?.id || 'ALL');
    }
  }, [plans, selectedPlanId]);

  // Sync real AgriSmart farmer orders & live district Mandi rates
  const syncRealTelemetry = async (overwriteInputs = false) => {
    if (!isAuthenticated) return;
    setSyncing(true);
    try {
      const headers = getAuthHeaders();
      const dist = encodeURIComponent(user?.district || 'Guntur');
      const st = encodeURIComponent(user?.state || 'Andhra Pradesh');

      const [reqRes, mandiRes] = await Promise.all([
        fetch('/api/requests', { headers }).catch(() => null),
        fetch(`/api/mandi?state=${st}&district=${dist}`, { headers }).catch(() => null)
      ]);

      const reqData = reqRes && reqRes.ok ? await reqRes.json().catch(() => null) : null;
      const mandiData = mandiRes && mandiRes.ok ? await mandiRes.json().catch(() => null) : null;

      const mandiRows = Array.isArray(mandiData?.data) ? mandiData.data : [];
      if (mandiRows[0]) {
        setLiveMandiInfo({
          crop: String(mandiRows[0].commodity || ''),
          modalPrice: Number(mandiRows[0].modalPrice || 0),
          market: String(mandiRows[0].market || user?.district || '')
        });
      }

      if (overwriteInputs && Array.isArray(reqData?.data)) {
        const myReqs = reqData.data.filter(
          (r: any) => !user?.id || String(r.requesterId?._id || r.requesterId || '') === String(user.id)
        );

        let realFertOrSeed = 0;
        let realEquipment = 0;
        let realCropRevenue = 0;
        let primaryCropName = 'My Crop';

        for (const r of myReqs) {
          const rType = String(r.requestType || '').toUpperCase();
          const amt = Number(r.totalAmount || 0);
          if (rType.includes('FERTILIZER')) {
            realFertOrSeed += amt;
          } else if (rType.includes('EQUIPMENT')) {
            realEquipment += amt;
          } else if (rType.includes('CROP')) {
            const cropQty = Number(r.cropDetails?.quantity || 0);
            const expPrice = Number(r.cropDetails?.expectedPrice || 0);
            realCropRevenue += amt > 0 ? amt : cropQty * expPrice;
            if (r.cropDetails?.cropName) primaryCropName = String(r.cropDetails.cropName);
          }
        }

        const syncedPlan: CropBudgetPlan = {
          id: `crop_${primaryCropName.toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'main'}`,
          cropName: primaryCropName,
          acres: Number(user?.landArea) || 0,
          seedCost: 0,
          fertilizerCost: Math.round(realFertOrSeed),
          labourCost: 0,
          equipmentCost: Math.round(realEquipment),
          waterElectricityCost: 0,
          expectedRevenue: Math.round(realCropRevenue)
        };

        setPlans([syncedPlan]);
        setSelectedPlanId(syncedPlan.id);
      }
    } catch {
      // Keep clean zero state if backend is unreachable.
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      void syncRealTelemetry(!hasSavedLocal);
    }
  }, [isAuthenticated, user?.id]);

  const activeEditPlan = plans.find((p) => p.id === selectedPlanId) || plans[0];

  const scenarioMultiplier =
    yieldScenario === 'conservative' ? 0.85 : yieldScenario === 'high' ? 1.15 : 1;

  const summary = useMemo(() => {
    const scopePlans = selectedPlanId === 'ALL' ? plans : plans.filter((p) => p.id === selectedPlanId);
    const targetPlans = scopePlans.length > 0 ? scopePlans : plans;

    const totals = targetPlans.reduce(
      (acc, p) => {
        acc.acres += Number(p.acres) || 0;
        acc.seedCost += Number(p.seedCost) || 0;
        acc.fertilizerCost += Number(p.fertilizerCost) || 0;
        acc.labourCost += Number(p.labourCost) || 0;
        acc.equipmentCost += Number(p.equipmentCost) || 0;
        acc.waterElectricityCost += Number(p.waterElectricityCost) || 0;
        acc.expectedRevenue += (Number(p.expectedRevenue) || 0) * scenarioMultiplier;
        return acc;
      },
      {
        acres: 0,
        seedCost: 0,
        fertilizerCost: 0,
        labourCost: 0,
        equipmentCost: 0,
        waterElectricityCost: 0,
        expectedRevenue: 0
      }
    );

    const totalExpenses =
      totals.seedCost +
      totals.fertilizerCost +
      totals.labourCost +
      totals.equipmentCost +
      totals.waterElectricityCost;

    const equipAndUtilities = totals.equipmentCost + totals.waterElectricityCost;
    const netProfit = Math.round(totals.expectedRevenue - totalExpenses);
    const profitMargin =
      totals.expectedRevenue > 0
        ? ((netProfit / totals.expectedRevenue) * 100).toFixed(1)
        : '0.0';

    return {
      ...totals,
      expectedRevenue: Math.round(totals.expectedRevenue),
      totalExpenses: Math.round(totalExpenses),
      equipAndUtilities: Math.round(equipAndUtilities),
      netProfit,
      profitMargin
    };
  }, [plans, selectedPlanId, scenarioMultiplier]);

  const updatePlanField = (field: keyof CropBudgetPlan, rawVal: string) => {
    if (!requireLogin('calculate farm expenses & profit', 'FARMER')) return;
    const num = Math.max(0, Number(rawVal) || 0);
    setPlans((prev) =>
      prev.map((p) => (p.id === activeEditPlan.id ? { ...p, [field]: num } : p))
    );
  };

  const handleSaveAndRun = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireLogin('save farm financial analytics', 'FARMER')) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ plans, yieldScenario }));
      setHasSavedLocal(true);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } catch {
      // Ignore storage quota issues.
    }
  };

  const handleAddCropPlan = () => {
    if (!requireLogin('add crop budget plan', 'FARMER')) return;
    const name = newCropName.trim();
    if (!name) return;
    const nextPlan = createEmptyPlan(Number(user?.landArea) || 0, name);
    nextPlan.id = `crop_${Date.now()}`;
    setPlans((prev) => [...prev, nextPlan]);
    setSelectedPlanId(nextPlan.id);
    setNewCropName('');
    setShowAddCrop(false);
  };

  const handleReset = () => {
    const fresh = [createEmptyPlan(Number(user?.landArea) || 0, 'My Crop')];
    setPlans(fresh);
    setSelectedPlanId(fresh[0].id);
    setYieldScenario('projected');
    setHasSavedLocal(false);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Ignore error.
    }
  };

  const formatINR = (val: number) => {
    const abs = Math.abs(Math.round(val));
    const formatted = abs.toLocaleString('en-IN');
    return val < 0 ? `-₹${formatted}` : `₹${formatted}`;
  };

  const donutSegments = useMemo(() => {
    const total = summary.totalExpenses || 1;
    const radius = 52;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;
    return COST_COLORS.map((c) => {
      const val = summary[c.key];
      const pct = summary.totalExpenses > 0 ? (val / total) * 100 : 0;
      const dash = (pct / 100) * circumference;
      const seg = {
        ...c,
        value: val,
        pct,
        dashArray: `${dash} ${circumference - dash}`,
        dashOffset: -offset
      };
      offset += dash;
      return seg;
    });
  }, [summary]);

  const maxBarScale = Math.max(
    1,
    ...plans.map((p) =>
      Math.max(
        (Number(p.expectedRevenue) || 0) * scenarioMultiplier,
        (Number(p.seedCost) || 0) +
          (Number(p.fertilizerCost) || 0) +
          (Number(p.labourCost) || 0) +
          (Number(p.equipmentCost) || 0) +
          (Number(p.waterElectricityCost) || 0),
        Math.abs(
          (Number(p.expectedRevenue) || 0) * scenarioMultiplier -
            ((Number(p.seedCost) || 0) +
              (Number(p.fertilizerCost) || 0) +
              (Number(p.labourCost) || 0) +
              (Number(p.equipmentCost) || 0) +
              (Number(p.waterElectricityCost) || 0))
        )
      )
    )
  );

  if (!isAuthenticated) {
    return (
      <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#16A34A] flex items-center justify-center shrink-0">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-black text-[#101828]">{s.title}</h3>
            <p className="text-xs text-[#64748B]">{s.subtitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => requireLogin('use Farm Profit & Expense Analytics', 'FARMER')}
          className="btn-primary !py-2.5 !px-5 text-xs shrink-0 cursor-pointer"
        >
          Login to Calculate
        </button>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center flex-wrap gap-2">
              <h2 className="text-lg sm:text-xl font-black text-[#101828]">{s.title}</h2>
              <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                {yieldScenario === 'projected'
                  ? s.yieldProjected
                  : yieldScenario === 'conservative'
                    ? s.yieldConservative
                    : s.yieldHigh}
              </span>
              {(summary.expectedRevenue > 0 || summary.totalExpenses > 0) && (
                <span
                  className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${
                    summary.netProfit >= 0
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {summary.netProfit >= 0 ? s.profitBadge : s.lossBadge}
                </span>
              )}
            </div>
            <p className="text-xs text-[#64748B] mt-1">{syncCopy.noFakeNote}</p>
            {liveMandiInfo && liveMandiInfo.modalPrice > 0 && (
              <p className="text-[11px] font-bold text-emerald-700 mt-1">
                {syncCopy.liveMandiPrefix} ({translatedMandi?.market || liveMandiInfo.market}): {translatedMandi?.crop || liveMandiInfo.crop} — ₹{liveMandiInfo.modalPrice}/qtl
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void syncRealTelemetry(true)}
              disabled={syncing}
              className="text-xs font-bold px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition cursor-pointer inline-flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? syncCopy.syncing : syncCopy.syncBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAddCrop(!showAddCrop)}
              className="text-xs font-bold px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 transition cursor-pointer inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{s.addCropPlan.replace(/^\+\s*/, '')}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-bold px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition cursor-pointer inline-flex items-center gap-1"
              title={s.resetDefaults}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{s.resetDefaults}</span>
            </button>
          </div>
        </div>

        {showAddCrop && (
          <div className="flex flex-wrap items-center gap-2 bg-slate-50 border border-slate-200 p-3 rounded-2xl">
            <div className="relative flex-1 min-w-[180px]">
              <input
                type="text"
                value={newCropName}
                onChange={(e) => setNewCropName(e.target.value)}
                placeholder={s.customCropPlaceholder}
                className="w-full bg-white border border-slate-300 rounded-xl pl-3 pr-10 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
              <SpeechMicButton
                value={newCropName}
                onResult={setNewCropName}
                mode="replace"
                ariaLabel={s.customCropPlaceholder}
              />
            </div>
            <button
              type="button"
              onClick={handleAddCropPlan}
              className="bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
            >
              {s.addCropPlan}
            </button>
          </div>
        )}

        <form onSubmit={handleSaveAndRun} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-[#64748B] mb-1">{s.yieldLabel}</label>
              <select
                value={yieldScenario}
                onChange={(e) => setYieldScenario(e.target.value as YieldScenario)}
                className="w-full bg-white border border-[#CBD5E1] rounded-xl px-3 py-2.5 text-xs font-bold text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              >
                <option value="projected">{s.yieldProjected}</option>
                <option value="conservative">{s.yieldConservative}</option>
                <option value="high">{s.yieldHigh}</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#64748B] mb-1">{s.cropPlanLabel}</label>
              <select
                value={selectedPlanId}
                onChange={(e) => setSelectedPlanId(e.target.value)}
                className="w-full bg-white border border-[#CBD5E1] rounded-xl px-3 py-2.5 text-xs font-bold text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              >
                <option value="ALL">{s.allCropPlans}</option>
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {formatCropLabel(p.cropName)} ({p.acres} ac)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                {s.acresLabel} ({formatCropLabel(activeEditPlan.cropName)})
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={activeEditPlan.acres}
                onChange={(e) => updatePlanField('acres', e.target.value)}
                className="w-full bg-white border border-[#CBD5E1] rounded-xl px-3 py-2.5 text-xs font-bold text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 bg-[#F8FAFC] border border-[#E2E8F0] p-4 rounded-2xl">
            {(
              [
                { field: 'seedCost', label: s.seedCost, highlight: false },
                { field: 'fertilizerCost', label: s.fertilizerCost, highlight: false },
                { field: 'labourCost', label: s.labourCost, highlight: false },
                { field: 'equipmentCost', label: s.equipmentCost, highlight: false },
                { field: 'waterElectricityCost', label: s.waterElectricityCost, highlight: false },
                { field: 'expectedRevenue', label: s.expectedRevenue, highlight: true }
              ] as const
            ).map(({ field, label, highlight }) => {
              const rawNum = Number(activeEditPlan[field]) || 0;
              return (
                <div key={field}>
                  <label className={`block text-[11px] font-bold mb-1 ${highlight ? 'text-[#0F766E]' : 'text-[#334155]'}`}>
                    {label}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      value={rawNum === 0 ? '' : rawNum}
                      onChange={(e) => updatePlanField(field, e.target.value)}
                      className={`w-full bg-white rounded-xl pl-3 pr-10 py-2 text-xs focus:outline-none ${
                        highlight
                          ? 'border-2 border-emerald-400 font-black text-emerald-900 focus:ring-2 focus:ring-emerald-500'
                          : 'border border-[#CBD5E1] font-bold text-[#101828] focus:ring-2 focus:ring-[#0D9488]'
                      }`}
                    />
                    <SpeechMicButton
                      value={rawNum === 0 ? '' : String(rawNum)}
                      onResult={(spoken) => {
                        const parsed = parseSpokenAmount(spoken);
                        if (parsed) updatePlanField(field, parsed);
                      }}
                      mode="replace"
                      ariaLabel={`Speak ${label}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="bg-[#0F766E] hover:bg-[#0D9488] text-white font-black text-xs px-5 py-2.5 rounded-xl shadow transition inline-flex items-center gap-2 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{s.saveAndRun}</span>
            </button>
            {savedNotice && (
              <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                <span>{s.savedBadge}</span>
              </span>
            )}
          </div>
        </form>
      </div>

      {/* 6 KPI Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] border-t-4 border-t-[#0F766E] p-4 shadow-sm flex flex-col items-center text-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-[#0F766E] text-white flex items-center justify-center shadow-sm">
            <Mountain className="w-4 h-4" />
          </div>
          <div className="text-xl font-black text-[#101828]">{summary.acres}</div>
          <div className="text-[10px] font-bold text-[#64748B] tracking-wider uppercase">{s.kpiAcres}</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] border-t-4 border-t-[#10B981] p-4 shadow-sm flex flex-col items-center text-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-[#10B981] text-white flex items-center justify-center shadow-sm">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div className="text-xl font-black text-[#047857]">{formatINR(summary.expectedRevenue)}</div>
          <div className="text-[10px] font-bold text-[#64748B] tracking-wider uppercase">{s.kpiRevenue}</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] border-t-4 border-t-[#E11D48] p-4 shadow-sm flex flex-col items-center text-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-[#E11D48] text-white flex items-center justify-center shadow-sm">
            <Receipt className="w-4 h-4" />
          </div>
          <div className="text-xl font-black text-[#BE123C]">{formatINR(summary.totalExpenses)}</div>
          <div className="text-[10px] font-bold text-[#64748B] tracking-wider uppercase">{s.kpiExpenses}</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] border-t-4 border-t-[#F59E0B] p-4 shadow-sm flex flex-col items-center text-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-[#F59E0B] text-white flex items-center justify-center shadow-sm">
            <Tractor className="w-4 h-4" />
          </div>
          <div className="text-xl font-black text-[#B45309]">{formatINR(summary.equipAndUtilities)}</div>
          <div className="text-[10px] font-bold text-[#64748B] tracking-wider uppercase">{s.kpiEquipUtilities}</div>
        </div>

        <div
          className={`bg-white rounded-2xl border border-[#E2E8F0] border-t-4 p-4 shadow-sm flex flex-col items-center text-center gap-2 ${
            summary.netProfit >= 0 ? 'border-t-[#16A34A]' : 'border-t-[#DC2626]'
          }`}
        >
          <div
            className={`w-9 h-9 rounded-xl text-white flex items-center justify-center shadow-sm ${
              summary.netProfit >= 0 ? 'bg-[#16A34A]' : 'bg-[#DC2626]'
            }`}
          >
            <PiggyBank className="w-4 h-4" />
          </div>
          <div className={`text-xl font-black ${summary.netProfit >= 0 ? 'text-[#15803D]' : 'text-[#DC2626]'}`}>
            {formatINR(summary.netProfit)}
          </div>
          <div className="text-[10px] font-bold text-[#64748B] tracking-wider uppercase">
            {summary.netProfit >= 0 ? s.kpiProfit : s.kpiLoss}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] border-t-4 border-t-[#3B82F6] p-4 shadow-sm flex flex-col items-center text-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-[#3B82F6] text-white flex items-center justify-center shadow-sm">
            <Percent className="w-4 h-4" />
          </div>
          <div className="text-xl font-black text-[#1D4ED8]">{summary.profitMargin}%</div>
          <div className="text-[10px] font-bold text-[#64748B] tracking-wider uppercase">{s.kpiMargin}</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-5 sm:p-6 space-y-4">
          <h3 className="text-sm font-black text-[#101828]">{s.chartBarTitle}</h3>

          <div className="space-y-4">
            {plans.map((p) => {
              const rev = Math.round((Number(p.expectedRevenue) || 0) * scenarioMultiplier);
              const exp = Math.round(
                (Number(p.seedCost) || 0) +
                  (Number(p.fertilizerCost) || 0) +
                  (Number(p.labourCost) || 0) +
                  (Number(p.equipmentCost) || 0) +
                  (Number(p.waterElectricityCost) || 0)
              );
              const profit = rev - exp;
              const revW = Math.min(100, Math.round((rev / maxBarScale) * 100));
              const expW = Math.min(100, Math.round((exp / maxBarScale) * 100));
              const profW = Math.min(100, Math.round((Math.abs(profit) / maxBarScale) * 100));

              return (
                <div key={p.id} className="space-y-1.5 border-b border-slate-100 pb-3 last:border-b-0 last:pb-0">
                  <div className="flex items-center justify-between text-xs font-extrabold text-[#101828]">
                    <span>
                      {formatCropLabel(p.cropName)} <span className="text-[#64748B] font-semibold">({p.acres} ac)</span>
                    </span>
                    <span className={profit >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'}>
                      {formatINR(profit)}
                    </span>
                  </div>

                  <div className="space-y-1 text-[10px] font-bold">
                    <div className="flex items-center gap-2">
                      <span className="w-16 text-[#64748B] shrink-0">{s.kpiRevenue}</span>
                      <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-[#10B981] rounded-full transition-all" style={{ width: `${revW}%` }} />
                      </div>
                      <span className="w-20 text-right text-[#047857]">{formatINR(rev)}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="w-16 text-[#64748B] shrink-0">{s.totalLabel}</span>
                      <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-[#E11D48] rounded-full transition-all" style={{ width: `${expW}%` }} />
                      </div>
                      <span className="w-20 text-right text-[#BE123C]">{formatINR(exp)}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="w-16 text-[#64748B] shrink-0">{profit >= 0 ? s.kpiProfit : s.kpiLoss}</span>
                      <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${profit >= 0 ? 'bg-[#3B82F6]' : 'bg-[#DC2626]'}`}
                          style={{ width: `${profW}%` }}
                        />
                      </div>
                      <span className={`w-20 text-right ${profit >= 0 ? 'text-[#1D4ED8]' : 'text-[#DC2626]'}`}>
                        {formatINR(profit)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-5 sm:p-6 space-y-4">
          <h3 className="text-sm font-black text-[#101828]">{s.chartDonutTitle}</h3>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                <circle cx="70" cy="70" r="52" fill="none" stroke="#F1F5F9" strokeWidth="20" />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.key}
                    cx="70"
                    cy="70"
                    r="52"
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="20"
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-3">
                <span className="text-[10px] font-bold text-[#64748B] uppercase">{s.totalLabel}</span>
                <span className="text-sm font-black text-[#101828]">{formatINR(summary.totalExpenses)}</span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2 text-xs">
              {donutSegments.map((seg) => (
                <div key={seg.key} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
                    <span className="font-semibold text-[#334155] truncate">{s[seg.labelKey].replace(' (₹)', '')}</span>
                  </div>
                  <div className="font-extrabold text-[#101828] shrink-0">
                    {seg.pct.toFixed(1)}% <span className="text-[#64748B] font-semibold">({formatINR(seg.value)})</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FarmerExpenseProfitDashboard;
