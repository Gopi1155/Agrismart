import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useLoginPrompt } from '../context/LoginPromptContext';
import AgriSmartBanner from '../components/AgriSmartBanner';
import { Sprout, CheckCircle2, AlertCircle, Upload, ShieldCheck } from 'lucide-react';

import BackButton from '../components/BackButton';

const SellCrop: React.FC = () => {
  const { user } = useAuth();
  const { requireLogin } = useLoginPrompt();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [cropName, setCropName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('Quintal');
  const [grade, setGrade] = useState('Grade A (Premium)');
  const [expectedPrice, setExpectedPrice] = useState('');
  const [harvestDate, setHarvestDate] = useState('');
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireLogin('submit crop selling requests', 'FARMER')) return;

    if (
      !cropName.trim() ||
      !quantity ||
      Number(quantity) <= 0 ||
      !expectedPrice ||
      Number(expectedPrice) <= 0 ||
      !harvestDate ||
      !notes.trim()
    ) {
      setError('Please fill in Crop Name, valid Quantity, Expected Price, Harvest Date, and Notes before submitting.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        requestType: 'CROP_SELLING',
        cropDetails: {
          cropName,
          quantity: Number(quantity),
          unit,
          grade,
          expectedPrice: Number(expectedPrice),
          harvestDate,
          notes
        },
        location: {
          village: user?.village || 'Burripalem',
          mandal: user?.mandal || 'Tenali',
          district: user?.district || 'Guntur',
          state: user?.state || 'Andhra Pradesh',
          address: user?.address || ''
        },
        userNotes: `Farmer Crop Selling Submission: ${cropName} (${quantity} ${unit})`
      };

      const token = localStorage.getItem('agrismart_token');
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to submit crop selling request');
      }

      navigate(`/requests/${data.data._id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to submit crop selling request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      <BackButton />
      
      {/* Header */}
      <div className="bg-gradient-to-r from-agri-700 to-agri-800 text-white p-6 sm:p-8 rounded-3xl shadow-lg">
        <span className="text-xs bg-amber-400 text-gray-950 font-bold px-2.5 py-0.5 rounded-full uppercase">
          {t('sell_crop')}
        </span>
        <h1 className="text-2xl sm:text-3xl font-black mt-1 flex items-center space-x-2">
          <span>🌾 {t('sell_harvest')}</span>
        </h1>
        <p className="text-xs text-green-100">AgriSmart coordinates procurement with verified institutional buyers</p>
      </div>

      <AgriSmartBanner />

      <div className="bg-white rounded-3xl border border-agri-100 shadow-sm p-6 sm:p-8 space-y-6">
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-xl text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Crop / Commodity Name *</label>
              <input
                type="text"
                required
                value={cropName}
                onChange={e => setCropName(e.target.value)}
                placeholder="e.g. Paddy, Red Chilli, Cotton, Maize"
                className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Quantity *</label>
                <input
                  type="number"
                  required
                  value={quantity}
                  onChange={e => setQuantity(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Unit</label>
                <select
                  value={unit}
                  onChange={e => setUnit(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl px-2 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                >
                  <option value="Quintal">Quintal</option>
                  <option value="Ton">Ton</option>
                  <option value="Bags">Bags</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Quality / Grade</label>
              <select
                value={grade}
                onChange={e => setGrade(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
              >
                <option value="Grade A (Premium)">Grade A (Premium Quality)</option>
                <option value="Grade B (Standard)">Grade B (Standard FAQ)</option>
                <option value="Commercial Grade">Commercial Grade</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Expected Price (₹ / {unit})</label>
              <input
                type="number"
                value={expectedPrice}
                onChange={e => setExpectedPrice(e.target.value)}
                placeholder="e.g. 2300"
                className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Harvest / Availability Date</label>
              <input
                type="date"
                value={harvestDate}
                onChange={e => setHarvestDate(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Storage Location</label>
              <input
                type="text"
                disabled
                value={`${user?.village || 'Burripalem'}, ${user?.district || 'Guntur'}`}
                className="w-full bg-gray-100 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Notes & Quality Specs</label>
            <textarea
              rows={3}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Moisture level, packaging condition, or specific buyer requirements..."
              className="w-full bg-white border border-gray-300 rounded-xl p-3 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-agri-700 hover:bg-agri-800 text-white font-extrabold py-3.5 rounded-2xl text-sm shadow-lg transition flex items-center justify-center space-x-2"
          >
            {loading ? (
              <span>Submitting Crop Listing...</span>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5" />
                <span>Submit Crop Selling Request to AgriSmart</span>
              </>
            )}
          </button>

        </form>
      </div>

    </div>
  );
};

export default SellCrop;
