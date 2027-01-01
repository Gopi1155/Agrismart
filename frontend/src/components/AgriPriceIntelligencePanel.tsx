import React, { useState, useEffect } from 'react';
import { getAuthHeaders, fetchAuthWithRetry } from '../utils/authFetch';
import SpeechMicButton from './SpeechMicButton';
import {
  Sparkles,
  TrendingUp,
  TrendingDown,
  Minus,
  MapPin,
  IndianRupee,
  Clock,
  Scale,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Truck,
  Store
} from 'lucide-react';

interface SellingOffer {
  offerId: string;
  channelType: 'LOCAL_APMC' | 'REGIONAL_APMC' | 'DIRECT_BUYER_ORDER' | 'AGRISMART_LISTING';
  buyerOrMarketName: string;
  location: string;
  commodity: string;
  variety: string;
  ratePerQuintal: number;
  modalPrice: number;
  minPrice: number;
  maxPrice: number;
  ratePerKg: number;
  grossRevenue: number;
  logisticsCost: number;
  netRevenue: number;
  trend: string;
  isHomeDistrict: boolean;
  notes: string;
}

interface SellingIntelResponse {
  success: boolean;
  crop: string;
  quantityInput: number;
  unit: string;
  normalizedQuintals: number;
  grade: string;
  location: { district: string; state: string };
  weatherSummary: string;
  perishable: boolean;
  marketTrend: {
    direction: 'RISING' | 'STABLE' | 'SOFTENING';
    matchedYardsCount: number;
    avgSpreadPct: number;
    activeBuyerOrdersCount: number;
    competingFarmerListingsCount: number;
    projected7DayRateRange: { minPerQuintal: number; maxPerQuintal: number } | null;
    projected7DayRevenueRange: { minRevenue: number; maxRevenue: number } | null;
  };
  decisionSupport: {
    timingVerdict: 'SELL_NOW' | 'HOLD_3_TO_7_DAYS' | 'SPLIT_SALE_50_50';
    timingHeadline: string;
    whenToSellReason: string;
    whereToSellReason: string;
    recommendedRatePerQuintal: number;
    recommendedChannel: string;
    estimatedBestNetRevenue: number;
    homeYardNetRevenue: number;
    potentialGainOverHomeYard: number;
  };
  offers: SellingOffer[];
}

interface AgriPriceIntelligencePanelProps {
  state: string;
  district: string;
  initialCrop?: string;
  initialQuantity?: string | number;
  initialUnit?: string;
  initialGrade?: string;
  expectedPrice?: string | number;
  suggestedCrops?: string[];
  mode: 'mandi' | 'sell';
  autoTriggerSignal?: number;
  onApplyRecommendedPrice?: (pricePerQtl: number, cropName: string) => void;
  onProceedToSell?: (cropName: string, pricePerQtl: number, qty: string, unit: string) => void;
}

const AgriPriceIntelligencePanel: React.FC<AgriPriceIntelligencePanelProps> = ({
  state,
  district,
  initialCrop = 'Tomato',
  initialQuantity = '15',
  initialUnit = 'Quintal',
  initialGrade = 'Grade A (Premium)',
  expectedPrice,
  suggestedCrops = [],
  mode,
  autoTriggerSignal = 0,
  onApplyRecommendedPrice,
  onProceedToSell
}) => {
  const [crop, setCrop] = useState(initialCrop || 'Tomato');
  const [quantity, setQuantity] = useState(String(initialQuantity || '15'));
  const [unit, setUnit] = useState(initialUnit || 'Quintal');
  const [grade, setGrade] = useState(initialGrade || 'Grade A (Premium)');
  const [storageReady, setStorageReady] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SellingIntelResponse | null>(null);

  useEffect(() => {
    if (initialCrop && initialCrop.trim()) setCrop(initialCrop.trim());
  }, [initialCrop]);

  useEffect(() => {
    if (initialQuantity !== undefined && String(initialQuantity).trim() !== '') {
      setQuantity(String(initialQuantity));
    }
  }, [initialQuantity]);

  useEffect(() => {
    if (initialUnit) setUnit(initialUnit);
  }, [initialUnit]);

  useEffect(() => {
    if (initialGrade) setGrade(initialGrade);
  }, [initialGrade]);

  const runAnalysis = async (overrideCrop?: string) => {
    const targetCrop = (overrideCrop ?? crop).trim() || 'Tomato';
    if (overrideCrop) setCrop(targetCrop);

    setLoading(true);
    setError(null);
    try {
      const { res, data } = await fetchAuthWithRetry('/api/ai/selling-intelligence', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          crop: targetCrop,
          quantity: Number(quantity) || 10,
          unit,
          grade,
          district: district === 'ALL' ? '' : district,
          state: state === 'ALL' ? 'Andhra Pradesh' : state,
          expectedPrice: Number(expectedPrice) || undefined,
          storageReady
        })
      });

      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Unable to compute smart selling intelligence right now.');
      }
      setResult(data as SellingIntelResponse);
    } catch (err: any) {
      setError(err?.message || 'Failed to reach AgriPrice AI selling intelligence.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (autoTriggerSignal > 0 && initialCrop) {
      runAnalysis(initialCrop);
    }
  }, [autoTriggerSignal]);

  const getVerdictColors = (verdict?: string) => {
    if (verdict === 'HOLD_3_TO_7_DAYS') {
      return {
        badge: 'bg-blue-100 text-blue-900 border-blue-300',
        card: 'from-blue-950 via-[#0F172A] to-emerald-950'
      };
    }
    if (verdict === 'SPLIT_SALE_50_50') {
      return {
        badge: 'bg-amber-100 text-amber-950 border-amber-300',
        card: 'from-[#101828] via-slate-900 to-amber-950/60'
      };
    }
    return {
      badge: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      card: 'from-[#0B1220] via-[#101828] to-emerald-950'
    };
  };

  const getTrendBadge = (dir?: string) => {
    if (dir === 'RISING') {
      return { cls: 'bg-emerald-100 text-emerald-800 border-emerald-300', Icon: TrendingUp, label: 'Rising Trend' };
    }
    if (dir === 'SOFTENING') {
      return { cls: 'bg-rose-100 text-rose-800 border-rose-300', Icon: TrendingDown, label: 'Softening Trend' };
    }
    return { cls: 'bg-amber-100 text-amber-900 border-amber-300', Icon: Minus, label: 'Stable Trend' };
  };

  const getChannelLabel = (type: SellingOffer['channelType']) => {
    if (type === 'DIRECT_BUYER_ORDER') return { label: 'Verified Buyer Offer', cls: 'bg-purple-100 text-purple-800 border-purple-200' };
    if (type === 'LOCAL_APMC') return { label: 'Home District Mandi', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
    if (type === 'REGIONAL_APMC') return { label: 'Regional Hub Mandi', cls: 'bg-blue-100 text-blue-800 border-blue-200' };
    return { label: 'Your Listing Target', cls: 'bg-amber-100 text-amber-900 border-amber-200' };
  };

  const verdictStyle = getVerdictColors(result?.decisionSupport?.timingVerdict);
  const trendMeta = getTrendBadge(result?.marketTrend?.direction);
  const TrendIcon = trendMeta.Icon;

  return (
    <section
      aria-labelledby="agriprice-ai-heading"
      className="bg-white rounded-3xl border border-[#CBD5E1] shadow-md p-5 sm:p-7 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-950 border border-amber-300 px-2.5 py-0.5 rounded-full">
            <Sparkles className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" /> AgriPrice AI • Smart Selling Intelligence
          </span>
          <h2 id="agriprice-ai-heading" className="text-lg sm:text-xl font-black text-[#101828]">
            When &amp; Where to Sell Decision Support
          </h2>
          <p className="text-xs text-[#64748B]">
            Compare live APMC yards and buyer offers, analyze market price trends, and estimate net selling revenue after logistics.
          </p>
        </div>

        {suggestedCrops.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {suggestedCrops.slice(0, 5).map((cName) => (
              <button
                key={cName}
                type="button"
                onClick={() => runAnalysis(cName)}
                className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 hover:bg-emerald-100 text-[#101828] hover:text-emerald-900 border border-slate-200 transition cursor-pointer"
              >
                {cName}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Interactive Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div>
          <label htmlFor="ap-crop" className="block text-[11px] font-bold text-[#101828] mb-1">
            Crop / Commodity *
          </label>
          <div className="relative">
            <input
              id="ap-crop"
              type="text"
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              placeholder="e.g. Tomato, Paddy, Chilli"
              className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl pl-3 pr-10 py-2.5 text-xs font-bold text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#16A34A]"
            />
            <SpeechMicButton
              value={crop}
              onResult={(val) => setCrop(val)}
              mode="replace"
              ariaLabel="Speak crop name for selling analysis"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="ap-qty" className="block text-[11px] font-bold text-[#101828] mb-1">
              Quantity
            </label>
            <input
              id="ap-qty"
              type="number"
              min="1"
              step="any"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3 py-2.5 text-xs font-bold text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#16A34A]"
            />
          </div>
          <div>
            <label htmlFor="ap-unit" className="block text-[11px] font-bold text-[#101828] mb-1">
              Unit
            </label>
            <select
              id="ap-unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-2 py-2.5 text-xs font-bold text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#16A34A]"
            >
              <option value="Quintal">Quintal</option>
              <option value="Ton">Ton</option>
              <option value="Bags">Bags (50kg)</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="ap-grade" className="block text-[11px] font-bold text-[#101828] mb-1">
            Harvest Quality Grade
          </label>
          <select
            id="ap-grade"
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3 py-2.5 text-xs font-bold text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#16A34A]"
          >
            <option value="Grade A (Premium)">Grade A (Premium)</option>
            <option value="Grade B (Standard)">Grade B (Standard)</option>
            <option value="Commercial Grade">Commercial Grade</option>
          </select>
        </div>

        <div>
          <label htmlFor="ap-storage" className="block text-[11px] font-bold text-[#101828] mb-1">
            Storage Readiness
          </label>
          <select
            id="ap-storage"
            value={storageReady ? 'yes' : 'no'}
            onChange={(e) => setStorageReady(e.target.value === 'yes')}
            className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3 py-2.5 text-xs font-bold text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#16A34A]"
          >
            <option value="yes">Can Hold 5–10 Days Safely</option>
            <option value="no">Sell Immediately / No Storage</option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={() => runAnalysis()}
            disabled={loading}
            className="w-full btn-primary !py-2.5 !px-4 rounded-xl text-xs font-black shadow-md cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <Sparkles className={`w-4 h-4 text-amber-300 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{loading ? 'Analyzing Markets...' : 'Evaluate Sell Plan'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-3.5 text-xs font-bold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div aria-live="polite" className="space-y-5 pt-2">
          {/* Decision Hero Banner */}
          <div className={`bg-gradient-to-br ${verdictStyle.card} text-white rounded-3xl p-5 sm:p-6 shadow-xl border border-slate-800 space-y-4`}>
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-[10px] font-black uppercase px-3 py-1 rounded-full border ${verdictStyle.badge}`}>
                    {result.decisionSupport.timingVerdict.replace(/_/g, ' ')}
                  </span>
                  <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full border inline-flex items-center gap-1 ${trendMeta.cls}`}>
                    <TrendIcon className="w-3 h-3" aria-hidden="true" />
                    {trendMeta.label}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-300">
                    {result.normalizedQuintals} Quintals • {result.grade}
                  </span>
                </div>
                <h3 className="text-lg sm:text-2xl font-black text-white">
                  {result.decisionSupport.timingHeadline}
                </h3>
              </div>

              <div className="bg-white/10 border border-white/20 rounded-2xl px-4 py-3 text-left lg:text-right shrink-0">
                <span className="text-[10px] uppercase font-bold text-emerald-300 block">
                  Estimated Best Net Revenue
                </span>
                <span className="text-2xl font-black text-white flex items-center lg:justify-end gap-0.5">
                  <IndianRupee className="w-5 h-5 text-emerald-400" aria-hidden="true" />
                  {result.decisionSupport.estimatedBestNetRevenue.toLocaleString('en-IN')}
                </span>
                {result.decisionSupport.potentialGainOverHomeYard > 0 && (
                  <span className="text-[11px] font-bold text-amber-300 block">
                    +₹{result.decisionSupport.potentialGainOverHomeYard.toLocaleString('en-IN')} more than home yard
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5 space-y-1">
                <span className="font-black text-amber-300 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" /> When to Sell Analysis
                </span>
                <p className="text-slate-200 leading-relaxed">{result.decisionSupport.whenToSellReason}</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5 space-y-1">
                <span className="font-black text-emerald-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" /> Where to Sell Recommendation
                </span>
                <p className="text-slate-200 leading-relaxed">{result.decisionSupport.whereToSellReason}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10 text-[11px] text-slate-300">
              <div className="flex flex-wrap gap-3">
                <span>
                  Weather check: <strong className="text-white">{result.weatherSummary}</strong>
                </span>
                {result.marketTrend.projected7DayRateRange && (
                  <span>
                    7-Day Outlook:{' '}
                    <strong className="text-emerald-300">
                      ₹{result.marketTrend.projected7DayRateRange.minPerQuintal.toLocaleString('en-IN')} – ₹
                      {result.marketTrend.projected7DayRateRange.maxPerQuintal.toLocaleString('en-IN')}/qtl
                    </strong>
                  </span>
                )}
                <span>
                  Platform Demand: <strong className="text-white">{result.marketTrend.activeBuyerOrdersCount} buyer order(s)</strong>
                </span>
              </div>

              {mode === 'sell' && onApplyRecommendedPrice && result.decisionSupport.recommendedRatePerQuintal > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onApplyRecommendedPrice(result.decisionSupport.recommendedRatePerQuintal, result.crop)
                  }
                  className="bg-amber-400 hover:bg-amber-300 text-gray-950 font-black px-4 py-2 rounded-xl text-xs cursor-pointer inline-flex items-center gap-1.5 shadow"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Use ₹{result.decisionSupport.recommendedRatePerQuintal}/qtl in Listing</span>
                </button>
              )}

              {mode === 'mandi' && onProceedToSell && (
                <button
                  type="button"
                  onClick={() =>
                    onProceedToSell(
                      result.crop,
                      result.decisionSupport.recommendedRatePerQuintal,
                      quantity,
                      unit
                    )
                  }
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-4 py-2 rounded-xl text-xs cursor-pointer inline-flex items-center gap-1.5 shadow"
                >
                  <Store className="w-4 h-4" aria-hidden="true" />
                  <span>Create Selling Request at Best Rate</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Buyer Offers & APMC Yards Comparison */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-[#101828] flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
                <span>Compare Available Buyer Offers &amp; APMC Markets ({result.offers.length})</span>
              </h3>
            </div>

            {result.offers.length === 0 ? (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs text-slate-600">
                No APMC or buyer offers matched this exact commodity today. Submit your harvest listing so AgriSmart coordinates verified institutional buyer bids.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {result.offers.map((offer, idx) => {
                  const chMeta = getChannelLabel(offer.channelType);
                  const isBest = idx === 0;
                  return (
                    <div
                      key={offer.offerId}
                      className={`rounded-2xl border p-4 space-y-3 transition ${
                        isBest
                          ? 'bg-emerald-50/70 border-[#16A34A] ring-2 ring-[#16A34A]/20'
                          : 'bg-[#F8FAFC] border-[#E2E8F0]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border inline-block ${chMeta.cls}`}>
                            {chMeta.label}
                          </span>
                          <h4 className="text-xs sm:text-sm font-black text-[#101828] leading-snug">
                            {offer.buyerOrMarketName}
                          </h4>
                          <p className="text-[11px] text-[#64748B] flex items-center gap-1">
                            <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>{offer.location}</span>
                          </p>
                        </div>

                        {isBest && (
                          <span className="text-[10px] font-black uppercase bg-[#16A34A] text-white px-2.5 py-1 rounded-full shrink-0">
                            Best Net
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-center bg-white rounded-xl p-2.5 border border-slate-200/80">
                        <div>
                          <span className="text-[10px] text-[#64748B] block font-bold">Rate / Qtl</span>
                          <span className="text-xs font-black text-[#101828]">₹{offer.ratePerQuintal.toLocaleString('en-IN')}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-[#64748B] block font-bold">Freight</span>
                          <span className="text-xs font-bold text-rose-700 flex items-center justify-center gap-0.5">
                            <Truck className="w-3 h-3" aria-hidden="true" />
                            {offer.logisticsCost > 0 ? `-₹${offer.logisticsCost.toLocaleString('en-IN')}` : '₹0'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-emerald-700 block font-black">Net Est.</span>
                          <span className="text-xs font-black text-[#15803D]">₹{offer.netRevenue.toLocaleString('en-IN')}</span>
                        </div>
                      </div>

                      <p className="text-[11px] text-[#475569] leading-snug">{offer.notes}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default AgriPriceIntelligencePanel;
