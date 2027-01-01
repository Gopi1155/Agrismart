import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLoginPrompt } from '../context/LoginPromptContext';
import { getAuthHeaders } from '../utils/authFetch';
import { getAllStates, getDistrictsForState } from '../utils/indiaTerritories';
import SpeechMicButton from './SpeechMicButton';
import {
  Truck,
  Users,
  MapPin,
  Calendar,
  IndianRupee,
  Plus,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Navigation,
  PackageCheck,
  AlertTriangle
} from 'lucide-react';

interface PoolParticipant {
  _id?: string;
  farmerId: string;
  farmerName: string;
  village?: string;
  mandal?: string;
  cropName: string;
  quantityQuintals: number;
  soloCostEstimate: number;
  sharedCostShare: number;
  savingsAmount: number;
}

interface PoolMilestone {
  _id?: string;
  stage: string;
  label: string;
  note: string;
  updatedByRole: string;
  timestamp: string;
}

interface LogisticsPool {
  _id: string;
  poolCode: string;
  createdByRole: string;
  createdByName: string;
  state: string;
  district: string;
  mandal?: string;
  destinationApmcYard: string;
  dispatchDate: string;
  vehicleType: string;
  vehicleNumber?: string;
  totalCapacityQuintals: number;
  usedQuintals: number;
  baseTripFreight: number;
  costPerQuintalShared: number;
  assignedDeliveryPartnerId?: string | null;
  assignedDeliveryPartnerName?: string;
  status: string;
  participants: PoolParticipant[];
  milestones: PoolMilestone[];
}

const MILESTONE_STEPS = [
  { key: 'OPEN_POOLING', short: 'Open Pool' },
  { key: 'DRIVER_CLAIMED', short: 'Driver Claimed' },
  { key: 'AT_PICKUP_VILLAGE', short: 'At Village' },
  { key: 'PICKED_UP', short: 'Loaded' },
  { key: 'IN_TRANSIT', short: 'In Transit' },
  { key: 'AT_APMC_YARD', short: 'At APMC' },
  { key: 'DELIVERED', short: 'Delivered' }
];

interface LogisticsPoolBoardProps {
  mode: 'FARMER' | 'DRIVER';
}

const LogisticsPoolBoard: React.FC<LogisticsPoolBoardProps> = ({ mode }) => {
  const { user, isAuthenticated } = useAuth();
  const { requireLogin } = useLoginPrompt();

  const allStates = getAllStates();
  const [filterState, setFilterState] = useState(user?.state || 'Andhra Pradesh');
  const districts = getDistrictsForState(filterState);
  const [filterDistrict, setFilterDistrict] = useState(user?.district || 'Guntur');
  const [filterMandal, setFilterMandal] = useState('');

  const [pools, setPools] = useState<LogisticsPool[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Create Pool Modal / Panel state
  const [showCreate, setShowCreate] = useState(false);
  const [mandalInput, setMandalInput] = useState(user?.mandal || 'Tenali');
  const [villageInput, setVillageInput] = useState(user?.village || '');
  const [apmcYardInput, setApmcYardInput] = useState(`${user?.district || 'Guntur'} APMC Market Yard`);
  const [dispatchDate, setDispatchDate] = useState(new Date().toISOString().split('T')[0]);
  const [vehicleType, setVehicleType] = useState(user?.vehicleType || 'Pickup Truck');
  const [vehicleNumber, setVehicleNumber] = useState(user?.vehicleNumber || '');
  const [capacityQtl, setCapacityQtl] = useState('45');
  const [baseFreight, setBaseFreight] = useState('2800');
  const [cropName, setCropName] = useState('');
  const [qtyQtl, setQtyQtl] = useState('12');
  const [submitting, setSubmitting] = useState(false);

  // Join Pool Inline state
  const [joiningPoolId, setJoiningPoolId] = useState<string | null>(null);
  const [joinCrop, setJoinCrop] = useState('');
  const [joinQty, setJoinQty] = useState('10');
  const [joinVillage, setJoinVillage] = useState(user?.village || '');

  useEffect(() => {
    if (user?.state) setFilterState(user.state);
    if (user?.district) {
      setFilterDistrict(user.district);
      setApmcYardInput(`${user.district} APMC Market Yard`);
    }
    if (user?.mandal) setMandalInput(user.mandal);
    if (user?.village) {
      setVillageInput(user.village);
      setJoinVillage(user.village);
    }
  }, [user?.state, user?.district, user?.mandal, user?.village]);

  const fetchPools = async () => {
    if (!isAuthenticated) {
      setPools([]);
      return;
    }
    setLoading(true);
    try {
      const q = new URLSearchParams({
        state: filterState,
        district: filterDistrict,
        ...(filterMandal.trim() ? { mandal: filterMandal.trim() } : {})
      });
      const res = await fetch(`/api/logistics-pools?${q.toString()}`, {
        headers: getAuthHeaders(false)
      });
      const data = await res.json();
      if (res.ok && data?.success) {
        setPools(Array.isArray(data.pools) ? data.pools : []);
      }
    } catch {
      // Keep existing UI state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPools();
  }, [isAuthenticated, filterState, filterDistrict, filterMandal]);

  const handleCreatePool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireLogin('create a shared mandi logistics pool', mode === 'DRIVER' ? 'DELIVERY_PARTNER' : 'FARMER')) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    if (mode === 'FARMER' && (!cropName.trim() || !Number(qtyQtl))) {
      setErrorMsg('Please enter your crop name and quantity (Quintals) to start a shared pool.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/logistics-pools', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          state: filterState,
          district: filterDistrict,
          mandal: mandalInput,
          village: villageInput,
          destinationApmcYard: apmcYardInput,
          dispatchDate,
          vehicleType,
          vehicleNumber,
          totalCapacityQuintals: Number(capacityQtl) || 45,
          baseTripFreight: Number(baseFreight) || 2800,
          cropName: cropName.trim(),
          quantityQuintals: Number(qtyQtl) || 0
        })
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || 'Failed to create logistics pool');
      setShowCreate(false);
      setCropName('');
      setSuccessMsg(`Shared Trip Pool ${data.pool.poolCode} created! Nearby farmers in ${mandalInput || filterDistrict} can now join and split freight.`);
      await fetchPools();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to create pool');
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoinPool = async (poolId: string) => {
    if (!requireLogin('join a shared logistics pool', 'FARMER')) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!joinCrop.trim() || !Number(joinQty) || Number(joinQty) <= 0) {
      setErrorMsg('Enter your crop name and positive quintals before joining.');
      return;
    }

    try {
      const res = await fetch(`/api/logistics-pools/${encodeURIComponent(poolId)}/join`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          cropName: joinCrop.trim(),
          quantityQuintals: Number(joinQty),
          village: joinVillage,
          mandal: mandalInput
        })
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || 'Could not join pool');
      setJoiningPoolId(null);
      setJoinCrop('');
      setSuccessMsg(`Joined ${data.pool.poolCode}! Shared freight dropped to ₹${data.pool.costPerQuintalShared}/Quintal.`);
      await fetchPools();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error joining pool');
    }
  };

  const handleUpdateMilestone = async (poolId: string, nextStatus: string, note: string) => {
    if (!requireLogin('update shared trip milestone', 'DELIVERY_PARTNER')) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/logistics-pools/${encodeURIComponent(poolId)}/milestone`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          status: nextStatus,
          note,
          vehicleNumber: user?.vehicleNumber || vehicleNumber
        })
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || 'Failed to update milestone');
      setSuccessMsg(`Updated ${data.pool.poolCode} → ${nextStatus.replace(/_/g, ' ')}`);
      await fetchPools();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Milestone update failed');
    }
  };

  return (
    <div className="space-y-6">
      {/* Control Header & Filters */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-black text-[#101828] flex items-center gap-2">
              <Users className="w-5 h-5 text-[#16A34A]" aria-hidden="true" />
              <span>Shared Mandi Logistics Pools &amp; Freight Cost Splitter</span>
            </h2>
            <p className="text-xs text-[#64748B]">
              {mode === 'DRIVER'
                ? 'Claim pooled village-to-APMC trips in your district and update live pickup-to-delivery milestones.'
                : 'Share a tractor or pickup heading to the same APMC yard to split transport freight with nearby mandal farmers.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowCreate(!showCreate)}
            className="btn-primary !py-2.5 !px-4 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0 shadow"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{mode === 'DRIVER' ? 'Open Shared Route' : 'Start New Mandi Pool'}</span>
          </button>
        </div>

        {/* Location Filter Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <select
            value={filterState}
            onChange={(e) => {
              const st = e.target.value;
              setFilterState(st);
              const dList = getDistrictsForState(st);
              if (dList.length > 0) setFilterDistrict(dList[0]);
            }}
            aria-label="Filter pools by State"
            className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs font-bold text-[#101828]"
          >
            {allStates.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select
            value={filterDistrict}
            onChange={(e) => setFilterDistrict(e.target.value)}
            aria-label="Filter pools by District"
            className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs font-bold text-[#101828]"
          >
            <option value="ALL">All Districts in {filterState}</option>
            {!districts.includes(filterDistrict) && filterDistrict !== 'ALL' && (
              <option value={filterDistrict}>{filterDistrict}</option>
            )}
            {districts.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>

          <div className="relative">
            <input
              type="text"
              value={filterMandal}
              onChange={(e) => setFilterMandal(e.target.value)}
              placeholder="Filter by Mandal (e.g. Tenali)..."
              className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl pl-3 pr-10 py-2 text-xs font-semibold text-[#101828]"
            />
            <SpeechMicButton
              value={filterMandal}
              onResult={setFilterMandal}
              mode="replace"
              ariaLabel="Speak mandal name to filter shared trips"
            />
          </div>
        </div>

        {/* Create Pool Form */}
        {showCreate && (
          <form onSubmit={handleCreatePool} className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 sm:p-5 space-y-4">
            <h3 className="text-xs font-black text-emerald-950 uppercase tracking-wider">
              {mode === 'DRIVER' ? 'Publish Shared Village-to-APMC Route' : 'Create Shared APMC Transport Pool'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Mandal / Pickup Area *</label>
                <input
                  type="text"
                  required
                  value={mandalInput}
                  onChange={(e) => setMandalInput(e.target.value)}
                  className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Destination APMC Yard *</label>
                <input
                  type="text"
                  required
                  value={apmcYardInput}
                  onChange={(e) => setApmcYardInput(e.target.value)}
                  placeholder="e.g. Vijayawada Gollapudi APMC"
                  className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Dispatch Date</label>
                <input
                  type="date"
                  value={dispatchDate}
                  onChange={(e) => setDispatchDate(e.target.value)}
                  className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Vehicle Type</label>
                <select
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                  className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900"
                >
                  <option value="Pickup Truck">Pickup Truck (40–50 Qtl)</option>
                  <option value="Tractor Trailer">Tractor Trailer (60–80 Qtl)</option>
                  <option value="Mini Freight Van">Mini Freight Van (25–35 Qtl)</option>
                  <option value="Insulated Aqua Truck">Insulated Aqua Truck (60 Qtl)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Vehicle Capacity (Quintals)</label>
                <input
                  type="number"
                  min="5"
                  value={capacityQtl}
                  onChange={(e) => setCapacityQtl(e.target.value)}
                  className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Total Shared Trip Freight (₹)</label>
                <input
                  type="number"
                  min="300"
                  value={baseFreight}
                  onChange={(e) => setBaseFreight(e.target.value)}
                  className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900"
                />
              </div>

              {mode === 'FARMER' ? (
                <>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Your Crop *</label>
                    <input
                      type="text"
                      required
                      value={cropName}
                      onChange={(e) => setCropName(e.target.value)}
                      placeholder="e.g. Paddy, Chilli"
                      className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Your Quantity (Qtl) *</label>
                    <input
                      type="number"
                      min="1"
                      step="0.5"
                      required
                      value={qtyQtl}
                      onChange={(e) => setQtyQtl(e.target.value)}
                      className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900"
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Vehicle Reg Number</label>
                  <input
                    type="text"
                    value={vehicleNumber}
                    onChange={(e) => setVehicleNumber(e.target.value)}
                    placeholder="e.g. AP 07 TA 4567"
                    className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary !py-2 !px-5 rounded-xl text-xs font-black cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Creating Pool...' : 'Publish Shared Trip Pool'}
              </button>
            </div>
          </form>
        )}

        {errorMsg && (
          <div role="alert" className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-3 text-xs font-bold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl p-3 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" aria-hidden="true" />
            <span>{successMsg}</span>
          </div>
        )}
      </div>

      {/* Active Shared Pools List */}
      {loading ? (
        <div className="bg-white p-10 rounded-3xl border border-[#E2E8F0] text-center text-xs font-bold text-[#64748B]">
          Matching shared mandi pools in {filterDistrict}...
        </div>
      ) : pools.length === 0 ? (
        <div className="bg-white p-10 rounded-3xl border border-dashed border-[#CBD5E1] text-center space-y-2">
          <Truck className="w-8 h-8 text-[#16A34A] mx-auto" aria-hidden="true" />
          <p className="text-sm font-black text-[#101828]">No open pools in {filterDistrict} right now</p>
          <p className="text-xs text-[#64748B] max-w-md mx-auto">
            Click &ldquo;{mode === 'DRIVER' ? 'Open Shared Route' : 'Start New Mandi Pool'}&rdquo; above to share freight costs with nearby farmers heading to the same APMC yard.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {pools.map((pool) => {
            const pctUsed = Math.min(100, Math.round(((pool.usedQuintals || 0) / Math.max(1, pool.totalCapacityQuintals)) * 100));
            const remainingQtl = Math.max(0, Number((pool.totalCapacityQuintals - (pool.usedQuintals || 0)).toFixed(1)));
            const currentStageIdx = MILESTONE_STEPS.findIndex((s) => s.key === pool.status);
            const canJoin = mode === 'FARMER' && !['IN_TRANSIT', 'AT_APMC_YARD', 'DELIVERED'].includes(pool.status) && remainingQtl > 0;

            return (
              <div key={pool._id} className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-5 sm:p-6 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-black bg-slate-900 text-white px-2.5 py-0.5 rounded-full">
                        {pool.poolCode}
                      </span>
                      <span className="text-[11px] font-black bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                        {pool.vehicleType}
                      </span>
                      <span className="text-[11px] font-bold bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">
                        {pool.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-black text-[#101828] flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#16A34A] shrink-0" aria-hidden="true" />
                      <span>
                        {pool.mandal ? `${pool.mandal}, ` : ''}{pool.district} → {pool.destinationApmcYard}
                      </span>
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#64748B]">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" aria-hidden="true" /> {pool.dispatchDate}
                      </span>
                      <span>Total Trip Freight: <strong className="text-[#101828]">₹{pool.baseTripFreight.toLocaleString('en-IN')}</strong></span>
                      <span>
                        Shared Rate:{' '}
                        <strong className="text-[#15803D]">₹{pool.costPerQuintalShared}/Quintal</strong>
                      </span>
                      {pool.assignedDeliveryPartnerName && (
                        <span>
                          Driver: <strong className="text-[#101828]">{pool.assignedDeliveryPartnerName}</strong>
                          {pool.vehicleNumber ? ` (${pool.vehicleNumber})` : ''}
                        </span>
                      )}
                    </div>
                  </div>

                  {canJoin && (
                    <button
                      type="button"
                      onClick={() => setJoiningPoolId(joiningPoolId === pool._id ? null : pool._id)}
                      className="btn-primary !py-2.5 !px-4 rounded-xl text-xs font-black cursor-pointer shrink-0"
                    >
                      {joiningPoolId === pool._id ? 'Close Join Form' : 'Join Pool & Split Cost'}
                    </button>
                  )}
                </div>

                {/* Vehicle Load Capacity Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-[#64748B]">
                    <span>Pooled Load: {pool.usedQuintals || 0} / {pool.totalCapacityQuintals} Quintals ({pctUsed}%)</span>
                    <span>{remainingQtl} Qtl Space Available</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-[#16A34A] rounded-full transition-all" style={{ width: `${pctUsed}%` }} />
                  </div>
                </div>

                {/* Farmer Join Inline Form */}
                {joiningPoolId === pool._id && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                    <div>
                      <label className="block text-[11px] font-bold text-emerald-950 mb-1">Your Crop *</label>
                      <input
                        type="text"
                        value={joinCrop}
                        onChange={(e) => setJoinCrop(e.target.value)}
                        placeholder="e.g. Tomato / Paddy"
                        className="w-full bg-white border border-emerald-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-emerald-950 mb-1">Quantity (Qtl, max {remainingQtl})</label>
                      <input
                        type="number"
                        min="0.5"
                        max={remainingQtl}
                        step="0.5"
                        value={joinQty}
                        onChange={(e) => setJoinQty(e.target.value)}
                        className="w-full bg-white border border-emerald-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-emerald-950 mb-1">Pickup Village</label>
                      <input
                        type="text"
                        value={joinVillage}
                        onChange={(e) => setJoinVillage(e.target.value)}
                        placeholder="Your village"
                        className="w-full bg-white border border-emerald-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleJoinPool(pool._id)}
                      className="btn-primary !py-2 rounded-xl text-xs font-black cursor-pointer"
                    >
                      Confirm &amp; Split Freight
                    </button>
                  </div>
                )}

                {/* Cost Splitter Breakdown Table */}
                {Array.isArray(pool.participants) && pool.participants.length > 0 && (
                  <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 space-y-2.5">
                    <span className="text-xs font-black text-[#101828] flex items-center gap-1.5">
                      <IndianRupee className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" />
                      Farmer Freight Split Breakdown ({pool.participants.length} farmer(s) sharing)
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {pool.participants.map((part, idx) => (
                        <div key={part._id || idx} className="bg-white border border-slate-200 rounded-xl p-3 space-y-1 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-black text-[#101828]">{part.farmerName}</span>
                            <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                              Save ₹{(part.savingsAmount || 0).toLocaleString('en-IN')}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#64748B]">
                            {part.cropName} • <strong>{part.quantityQuintals} Qtl</strong>
                            {part.village ? ` (${part.village})` : ''}
                          </p>
                          <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px]">
                            <span className="line-through text-slate-400">Solo: ₹{(part.soloCostEstimate || 0).toLocaleString('en-IN')}</span>
                            <span className="font-black text-[#15803D]">Your Split: ₹{(part.sharedCostShare || 0).toLocaleString('en-IN')}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Live Pickup-to-Delivery Milestones Stepper */}
                <div className="space-y-3 pt-1">
                  <span className="text-xs font-black text-[#101828] flex items-center gap-1.5">
                    <Navigation className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
                    Live Pickup-to-Delivery Milestones
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                    {MILESTONE_STEPS.map((st, idx) => {
                      const reached = idx <= currentStageIdx;
                      return (
                        <div
                          key={st.key}
                          className={`rounded-xl px-2.5 py-2 text-center border text-[11px] font-bold ${
                            reached
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                              : 'bg-slate-50 border-slate-200 text-slate-400'
                          }`}
                        >
                          <div className="text-[10px] font-black">{idx + 1}. {st.short}</div>
                        </div>
                      );
                    })}
                  </div>

                  {Array.isArray(pool.milestones) && pool.milestones.length > 0 && (
                    <div className="text-[11px] text-[#475569] bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1">
                      {[...pool.milestones].reverse().slice(0, 3).map((m, idx) => (
                        <div key={m._id || idx} className="flex items-start justify-between gap-2">
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3 h-3 text-[#16A34A] shrink-0" aria-hidden="true" />
                            <strong>{m.label}:</strong> {m.note}
                          </span>
                          <span className="text-[10px] text-slate-400 shrink-0">
                            {new Date(m.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Delivery Partner Milestone Controls */}
                {mode === 'DRIVER' && pool.status !== 'DELIVERED' && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                    {pool.status === 'OPEN_POOLING' && (
                      <button
                        type="button"
                        onClick={() => handleUpdateMilestone(pool._id, 'DRIVER_CLAIMED', 'Delivery Partner claimed shared APMC trip')}
                        className="btn-primary !py-2 !px-3.5 rounded-xl text-xs font-black cursor-pointer"
                      >
                        🚚 Claim Shared Trip
                      </button>
                    )}
                    {pool.status === 'DRIVER_CLAIMED' && (
                      <button
                        type="button"
                        onClick={() => handleUpdateMilestone(pool._id, 'AT_PICKUP_VILLAGE', `Arrived at ${pool.mandal || pool.district} village pickup point`)}
                        className="bg-amber-400 hover:bg-amber-500 text-gray-950 font-black px-3.5 py-2 rounded-xl text-xs cursor-pointer"
                      >
                        📍 Arrived at Village Pickup
                      </button>
                    )}
                    {pool.status === 'AT_PICKUP_VILLAGE' && (
                      <button
                        type="button"
                        onClick={() => handleUpdateMilestone(pool._id, 'PICKED_UP', 'All pooled farmer produce loaded and weighed')}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-black px-3.5 py-2 rounded-xl text-xs cursor-pointer"
                      >
                        📦 Produce Loaded
                      </button>
                    )}
                    {pool.status === 'PICKED_UP' && (
                      <button
                        type="button"
                        onClick={() => handleUpdateMilestone(pool._id, 'IN_TRANSIT', `In transit toward ${pool.destinationApmcYard}`)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-3.5 py-2 rounded-xl text-xs cursor-pointer"
                      >
                        🛣️ Start Transit to APMC
                      </button>
                    )}
                    {pool.status === 'IN_TRANSIT' && (
                      <button
                        type="button"
                        onClick={() => handleUpdateMilestone(pool._id, 'AT_APMC_YARD', `Arrived at ${pool.destinationApmcYard}`)}
                        className="bg-teal-600 hover:bg-teal-700 text-white font-black px-3.5 py-2 rounded-xl text-xs cursor-pointer"
                      >
                        🏛️ Arrived at APMC Yard
                      </button>
                    )}
                    {pool.status === 'AT_APMC_YARD' && (
                      <button
                        type="button"
                        onClick={() => handleUpdateMilestone(pool._id, 'DELIVERED', `All lots unloaded at ${pool.destinationApmcYard}`)}
                        className="bg-[#16A34A] hover:bg-emerald-700 text-white font-black px-3.5 py-2 rounded-xl text-xs cursor-pointer inline-flex items-center gap-1"
                      >
                        <PackageCheck className="w-4 h-4" aria-hidden="true" />
                        <span>Complete Delivery</span>
                      </button>
                    )}
                  </div>
                )}

                <div className="text-[11px] text-[#64748B] flex items-center gap-1.5 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" />
                  <span>AgriSmart Dispatch Privacy: Personal phone numbers stay private across pooled farmers and drivers.</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default LogisticsPoolBoard;
