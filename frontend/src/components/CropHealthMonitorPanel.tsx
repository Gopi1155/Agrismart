import React, { useState } from 'react';
import {
  Activity,
  TrendingDown,
  TrendingUp,
  Minus,
  CheckCircle2,
  CalendarClock,
  Camera,
  Trash2,
  HeartPulse,
  ShieldCheck,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Sprout
} from 'lucide-react';

export interface CropCheckIn {
  _id?: string;
  scanDate: string;
  growthStage?: string;
  diseaseName: string;
  pathogenType?: string;
  confidence?: string;
  severityLevel: string;
  severityScore: number;
  spreadRisk?: string;
  notes?: string;
  chemicalTreatment?: string;
  organicTreatment?: string;
  recommendedAction?: string;
  weatherSummary?: string;
  imageThumbnail?: string;
  progressionSummary?: string;
  treatmentApplied?: string;
}

export interface CropHealthMonitorItem {
  _id: string;
  plotName: string;
  cropName: string;
  district?: string;
  state?: string;
  status: 'ACTIVE' | 'RECOVERING' | 'WORSENING' | 'RESOLVED';
  currentDisease: string;
  pathogenType?: string;
  baselineSeverityScore: number;
  latestSeverityScore: number;
  severityDelta: number;
  progressionTrend: 'NEW' | 'IMPROVING' | 'STABLE' | 'WORSENING';
  healthScore: number;
  checkInIntervalDays: number;
  nextCheckInDate?: string;
  resolvedAt?: string | null;
  checkIns: CropCheckIn[];
  updatedAt?: string;
  createdAt?: string;
}

export interface CropHealthSummary {
  totalPlots: number;
  activePlots: number;
  recoveringPlots: number;
  worseningPlots: number;
  resolvedPlots: number;
  dueCheckIns: number;
  avgHealthScore: number;
}

interface CropHealthMonitorPanelProps {
  monitors: CropHealthMonitorItem[];
  summary: CropHealthSummary | null;
  loading: boolean;
  isAuthenticated: boolean;
  activeFollowUpId: string | null;
  onStartFollowUp: (monitor: CropHealthMonitorItem) => void;
  onResolveMonitor: (monitorId: string) => void;
  onDeleteMonitor: (monitorId: string) => void;
}

const formatShortDate = (iso?: string) => {
  if (!iso) return 'Today';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Today';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

const getDaysRemainingLabel = (nextIso?: string, status?: string) => {
  if (status === 'RESOLVED') return { text: 'Recovered', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
  if (!nextIso) return { text: 'Check-in Scheduled', cls: 'bg-slate-100 text-slate-700 border-slate-200' };
  const diffDays = Math.ceil((new Date(nextIso).getTime() - Date.now()) / (24 * 60 * 60 * 1000));
  if (diffDays <= 0) return { text: 'Follow-Up Due Now', cls: 'bg-amber-100 text-amber-900 border-amber-300' };
  if (diffDays === 1) return { text: 'Next Scan Tomorrow', cls: 'bg-blue-100 text-blue-800 border-blue-200' };
  return { text: `Next Scan in ${diffDays}d`, cls: 'bg-slate-100 text-slate-700 border-slate-200' };
};

const getTrendMeta = (trend: string, delta: number) => {
  if (trend === 'IMPROVING') {
    return {
      label: `Improving (${delta > 0 ? `+${delta}` : delta}% severity)`,
      cls: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      Icon: TrendingDown
    };
  }
  if (trend === 'WORSENING') {
    return {
      label: `Worsening (+${Math.abs(delta)}% severity)`,
      cls: 'bg-rose-100 text-rose-800 border-rose-300',
      Icon: TrendingUp
    };
  }
  if (trend === 'STABLE') {
    return {
      label: `Stable (${delta >= 0 ? `+${delta}` : delta}%)`,
      cls: 'bg-amber-100 text-amber-900 border-amber-300',
      Icon: Minus
    };
  }
  return {
    label: 'Baseline Logged',
    cls: 'bg-blue-100 text-blue-800 border-blue-200',
    Icon: Activity
  };
};

const SeverityProgressionChart: React.FC<{ checkIns: CropCheckIn[] }> = ({ checkIns }) => {
  if (!checkIns || checkIns.length === 0) return null;

  const width = 520;
  const height = 135;
  const padX = 28;
  const padY = 20;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const points = checkIns.map((chk, idx) => {
    const x = checkIns.length === 1 ? width / 2 : padX + (idx / (checkIns.length - 1)) * plotW;
    const score = Math.min(100, Math.max(0, Number(chk.severityScore ?? 50)));
    const y = padY + ((100 - score) / 100) * plotH;
    return { x, y, score, date: formatShortDate(chk.scanDate), level: chk.severityLevel };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPoints =
    points.length > 1
      ? `${points[0].x},${padY + plotH} ${polylinePoints} ${points[points.length - 1].x},${padY + plotH}`
      : '';

  return (
    <div className="bg-[#0B1220] text-white rounded-2xl p-4 border border-[#1E293B] space-y-2">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-bold text-slate-300 flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
          Disease Severity Trajectory (0% Healthy → 100% Critical)
        </span>
        <span className="text-slate-400 font-semibold">{checkIns.length} scan(s)</span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-36 overflow-visible"
        role="img"
        aria-label="Disease severity progression chart over time"
      >
        {[0, 50, 100].map((tick) => {
          const y = padY + ((100 - tick) / 100) * plotH;
          return (
            <g key={tick}>
              <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="#1E293B" strokeDasharray="4 4" />
              <text x={padX - 6} y={y + 3} textAnchor="end" fontSize="9" fill="#64748B">
                {tick}%
              </text>
            </g>
          );
        })}

        {areaPoints && <polygon points={areaPoints} fill="rgba(16, 185, 129, 0.14)" />}
        {points.length > 1 && (
          <polyline
            fill="none"
            stroke="#22C55E"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePoints}
          />
        )}

        {points.map((pt, idx) => {
          const dotColor = pt.score >= 70 ? '#F43F5E' : pt.score >= 35 ? '#F59E0B' : '#22C55E';
          return (
            <g key={idx}>
              <circle cx={pt.x} cy={pt.y} r="5" fill={dotColor} stroke="#0B1220" strokeWidth="2" />
              <text x={pt.x} y={pt.y - 9} textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#F8FAFC">
                {pt.score}%
              </text>
              <text x={pt.x} y={height - 2} textAnchor="middle" fontSize="9" fill="#94A3B8">
                #{idx + 1} ({pt.date})
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const CropHealthMonitorPanel: React.FC<CropHealthMonitorPanelProps> = ({
  monitors,
  summary,
  loading,
  isAuthenticated,
  activeFollowUpId,
  onStartFollowUp,
  onResolveMonitor,
  onDeleteMonitor
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (!isAuthenticated) {
    return (
      <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base sm:text-lg font-black text-[#101828] flex items-center gap-2">
            <HeartPulse className="w-5 h-5 text-[#16A34A]" aria-hidden="true" />
            <span>Continuous Crop-Health Monitoring &amp; Progression Tracker</span>
          </h2>
          <p className="text-xs text-[#64748B]">
            Sign in to save leaf scans, track lesion severity recovery over time, and receive follow-up check-in schedules for each field plot.
          </p>
        </div>
      </div>
    );
  }

  return (
    <section aria-labelledby="crop-health-tracker-heading" className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 rounded-full">
            <HeartPulse className="w-3.5 h-3.5" aria-hidden="true" /> Continuous Monitoring System
          </span>
          <h2 id="crop-health-tracker-heading" className="text-lg sm:text-xl font-black text-[#101828]">
            Crop Health Timeline &amp; Disease Progression Tracker
          </h2>
          <p className="text-xs text-[#64748B]">
            Track how each infected plot recovers after spraying, compare severity % across scans, and schedule next leaf check-ins.
          </p>
        </div>
      </div>

      {/* Live Monitoring KPI Cards */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4">
            <span className="text-[11px] font-bold text-[#64748B] block">Monitored Plots</span>
            <span className="text-2xl font-black text-[#101828]">{summary.totalPlots}</span>
            <span className="text-[11px] text-[#64748B] block">{summary.activePlots} active monitoring</span>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4">
            <span className="text-[11px] font-bold text-emerald-800 block">Avg Crop Health</span>
            <span className="text-2xl font-black text-[#15803D]">{summary.avgHealthScore}/100</span>
            <span className="text-[11px] text-emerald-700 block">{summary.recoveringPlots} recovering</span>
          </div>

          <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-4">
            <span className="text-[11px] font-bold text-rose-800 block">Worsening Alerts</span>
            <span className="text-2xl font-black text-rose-700">{summary.worseningPlots}</span>
            <span className="text-[11px] text-rose-700 block">Need urgent re-check</span>
          </div>

          <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4">
            <span className="text-[11px] font-bold text-amber-900 block">Due Follow-Up Scans</span>
            <span className="text-2xl font-black text-amber-700">{summary.dueCheckIns}</span>
            <span className="text-[11px] text-amber-800 block">{summary.resolvedPlots} plots recovered</span>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-xs font-bold text-[#64748B] py-6 text-center">
          Loading your continuous crop-health records...
        </div>
      ) : monitors.length === 0 ? (
        <div className="bg-[#F8FAFC] border border-dashed border-[#CBD5E1] rounded-2xl p-6 text-center space-y-2">
          <Sprout className="w-8 h-8 text-[#16A34A] mx-auto" aria-hidden="true" />
          <p className="text-sm font-black text-[#101828]">No monitored plots yet</p>
          <p className="text-xs text-[#64748B] max-w-md mx-auto">
            Run a leaf scan above with &ldquo;Track Plot Health Over Time&rdquo; checked. Each scan is saved so you can track recovery day by day.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {monitors.map((monitor) => {
            const trendMeta = getTrendMeta(monitor.progressionTrend, monitor.severityDelta);
            const TrendIcon = trendMeta.Icon;
            const dueMeta = getDaysRemainingLabel(monitor.nextCheckInDate, monitor.status);
            const isExpanded = expandedId === monitor._id || monitors.length === 1;
            const isSelectedFollowUp = activeFollowUpId === monitor._id;

            return (
              <div
                key={monitor._id}
                className={`rounded-2xl border p-4 sm:p-5 space-y-4 transition ${
                  isSelectedFollowUp
                    ? 'border-[#16A34A] bg-emerald-50/30 ring-2 ring-[#16A34A]/20'
                    : 'border-[#E2E8F0] bg-[#F8FAFC]/60'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm sm:text-base font-black text-[#101828]">
                        {monitor.plotName}
                      </h3>
                      <span className="text-[10px] font-black uppercase bg-slate-200/80 text-slate-800 px-2.5 py-0.5 rounded-full">
                        {monitor.cropName}
                      </span>
                      <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border inline-flex items-center gap-1 ${trendMeta.cls}`}>
                        <TrendIcon className="w-3 h-3" aria-hidden="true" />
                        {trendMeta.label}
                      </span>
                      <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border inline-flex items-center gap-1 ${dueMeta.cls}`}>
                        <CalendarClock className="w-3 h-3" aria-hidden="true" />
                        {dueMeta.text}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#475569]">
                      <span>
                        Latest Diagnosis: <strong className="text-[#101828]">{monitor.currentDisease}</strong>
                      </span>
                      <span>
                        Severity: <strong className="text-[#101828]">{monitor.baselineSeverityScore}% → {monitor.latestSeverityScore}%</strong>
                      </span>
                      <span>
                        Health Score: <strong className="text-[#15803D]">{monitor.healthScore}/100</strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {monitor.status !== 'RESOLVED' && (
                      <button
                        type="button"
                        onClick={() => onStartFollowUp(monitor)}
                        className="btn-primary !py-2 !px-3.5 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isSelectedFollowUp ? 'Ready for Follow-Up' : 'Log Follow-Up Scan'}</span>
                      </button>
                    )}

                    {monitor.status !== 'RESOLVED' && (
                      <button
                        type="button"
                        onClick={() => onResolveMonitor(monitor._id)}
                        className="bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-300 py-2 px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Mark Recovered</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setExpandedId(expandedId === monitor._id ? null : monitor._id)}
                      className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 py-2 px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>{isExpanded ? 'Hide Timeline' : `Timeline (${monitor.checkIns?.length || 0})`}</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteMonitor(monitor._id)}
                      aria-label={`Delete monitoring plot ${monitor.plotName}`}
                      className="p-2 rounded-xl bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Health Score Progress Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-[#64748B]">
                    <span>Canopy Health Index</span>
                    <span>{monitor.healthScore}% Healthy</span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        monitor.healthScore >= 70
                          ? 'bg-[#16A34A]'
                          : monitor.healthScore >= 40
                          ? 'bg-amber-500'
                          : 'bg-rose-600'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(5, monitor.healthScore))}%` }}
                    />
                  </div>
                </div>

                {isExpanded && (
                  <div className="space-y-4 pt-2">
                    <SeverityProgressionChart checkIns={monitor.checkIns || []} />

                    <div className="space-y-2.5">
                      <span className="text-xs font-black text-[#101828] block">
                        Chronological Scan History ({monitor.checkIns?.length || 0})
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {[...(monitor.checkIns || [])].reverse().map((chk, idx, arr) => {
                          const scanNumber = arr.length - idx;
                          const isHigh = chk.severityScore >= 70;
                          const isLow = chk.severityScore <= 25;
                          return (
                            <div
                              key={chk._id || idx}
                              className="bg-white border border-[#E2E8F0] rounded-2xl p-3.5 flex gap-3 items-start"
                            >
                              {chk.imageThumbnail ? (
                                <img
                                  src={chk.imageThumbnail}
                                  alt={`Scan ${scanNumber} for ${monitor.plotName}`}
                                  className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                                />
                              ) : (
                                <div className="w-16 h-16 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0 text-emerald-700 font-black text-xs">
                                  #{scanNumber}
                                </div>
                              )}

                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center justify-between gap-1">
                                  <span className="text-[11px] font-black text-[#101828]">
                                    Scan #{scanNumber} • {formatShortDate(chk.scanDate)}
                                  </span>
                                  <span
                                    className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                                      isHigh
                                        ? 'bg-rose-100 text-rose-800 border-rose-200'
                                        : isLow
                                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                                        : 'bg-amber-100 text-amber-900 border-amber-200'
                                    }`}
                                  >
                                    {chk.severityLevel} ({chk.severityScore}%)
                                  </span>
                                </div>
                                <p className="text-xs font-bold text-[#101828] truncate">{chk.diseaseName}</p>
                                {chk.growthStage && (
                                  <p className="text-[11px] text-[#64748B]">Stage: {chk.growthStage}</p>
                                )}
                                {chk.treatmentApplied && (
                                  <p className="text-[11px] text-blue-800 bg-blue-50 px-2 py-1 rounded-lg font-medium">
                                    Treatment applied: {chk.treatmentApplied}
                                  </p>
                                )}
                                {chk.progressionSummary && (
                                  <p className="text-[11px] text-emerald-900 bg-emerald-50 px-2 py-1 rounded-lg flex items-start gap-1">
                                    {isHigh ? (
                                      <AlertTriangle className="w-3 h-3 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
                                    ) : (
                                      <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                                    )}
                                    <span>{chk.progressionSummary}</span>
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default CropHealthMonitorPanel;
