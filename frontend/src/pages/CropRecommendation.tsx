import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useLoginPrompt } from '../context/LoginPromptContext';
import { getAuthHeaders, fetchAuthWithRetry } from '../utils/authFetch';
import AgriSmartBanner from '../components/AgriSmartBanner';
import SpeechMicButton from '../components/SpeechMicButton';
import { Sparkles, Droplets, Calendar, AlertTriangle } from 'lucide-react';

import BackButton from '../components/BackButton';

const CropRecommendation: React.FC = () => {
  const { user } = useAuth();
  const { requireLogin } = useLoginPrompt();
  const { t } = useLanguage();

  const [soilType, setSoilType] = useState('');
  const [season, setSeason] = useState('');
  const [waterAvailability, setWaterAvailability] = useState('');
  const [landArea, setLandArea] = useState('');
  const [previousCrop, setPreviousCrop] = useState('');

  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [disclaimer, setDisclaimer] = useState('');
  const [validationError, setValidationError] = useState('');

  const handleGetRecommendation = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    if (!requireLogin('run AI Crop Recommendations', 'FARMER')) {
      return;
    }

    if (!soilType || !season || !waterAvailability || !previousCrop.trim()) {
      setRecommendations([]);
      setDisclaimer('');
      setValidationError('Please select Soil Type, Cropping Season, Water Facility, and enter Previous Harvested Crop before submitting.');
      return;
    }

    setLoading(true);

    try {
      const { res, data } = await fetchAuthWithRetry('/api/ai/crop-recommendation', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          state: user?.state || 'Andhra Pradesh',
          district: user?.district || 'Guntur',
          soilType,
          season,
          waterAvailability,
          landArea: Number(landArea) || 1,
          previousCrop: previousCrop.trim()
        })
      });

      if (!res.ok || !data?.success) {
        throw new Error(
          data?.message ||
            (!data
              ? 'Crop recommendation service is waking up or temporarily busy. Please try again in a few seconds.'
              : 'Unable to generate crop recommendations.')
        );
      }
      setRecommendations(data.recommendations);
      setDisclaimer(data.disclaimer);
    } catch (err: any) {
      setValidationError(err.message || 'Failed to connect to AI crop recommendation service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      <BackButton />
      
      {/* Header */}
      <div className="bg-gradient-to-r from-agri-700 to-agri-800 text-white p-6 sm:p-8 rounded-3xl shadow-lg">
        <span className="text-xs bg-amber-400 text-gray-950 font-bold px-2.5 py-0.5 rounded-full uppercase">
          AI Agronomic Intelligence
        </span>
        <h1 className="text-2xl sm:text-3xl font-black mt-1 flex items-center space-x-2">
          <span>🌱 {t('crop_recommendation')}</span>
        </h1>
        <p className="text-xs text-green-100">Get data-driven crop selections tailored for your district, soil type, and irrigation.</p>
      </div>

      <AgriSmartBanner />

      {/* Input Form */}
      <div className="bg-white rounded-3xl border border-agri-100 shadow-sm p-6 sm:p-8 space-y-5">
        <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider border-b border-gray-100 pb-3">
          Enter Farm Parameters
        </h3>

        <form noValidate onSubmit={handleGetRecommendation} className="space-y-4">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Soil Type *</label>
              <select
                required
                value={soilType}
                onChange={e => { setSoilType(e.target.value); setValidationError(''); }}
                className="w-full bg-agri-bg border border-agri-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-agri-500"
              >
                <option value="">-- Select Soil Type --</option>
                <option value="Black Soil">Black Cotton Soil (Deep Heavy Clay)</option>
                <option value="Clay Loam">Clay Loam Soil</option>
                <option value="Red Sandy Loam">Red Sandy Loam Soil</option>
                <option value="Alluvial Soil">Alluvial Delta Soil</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Cropping Season *</label>
              <select
                required
                value={season}
                onChange={e => { setSeason(e.target.value); setValidationError(''); }}
                className="w-full bg-agri-bg border border-agri-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-agri-500"
              >
                <option value="">-- Select Cropping Season --</option>
                <option value="Kharif (Monsoon)">Kharif (Monsoon / June - Oct)</option>
                <option value="Rabi (Winter)">Rabi (Winter / Nov - March)</option>
                <option value="Zaid (Summer)">Zaid (Summer / April - May)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Water / Irrigation Facility *</label>
              <select
                required
                value={waterAvailability}
                onChange={e => { setWaterAvailability(e.target.value); setValidationError(''); }}
                className="w-full bg-agri-bg border border-agri-200 rounded-xl px-3 py-2 text-xs font-semibold"
              >
                <option value="">-- Select Water Facility --</option>
                <option value="Canal / Well Irrigated">Canal / Borewell Irrigated (High Water)</option>
                <option value="Micro Drip Irrigated">Drip / Micro Irrigation (Moderate Water)</option>
                <option value="Rainfed Only">Rainfed / Dryland (Low Water)</option>
              </select>
            </div>

            <div>
              <label htmlFor="crop-rec-prev-crop" className="block text-xs font-bold text-gray-700 mb-1">Previous Harvested Crop *</label>
              <div className="relative">
                <input
                  id="crop-rec-prev-crop"
                  type="text"
                  required
                  value={previousCrop}
                  onChange={e => { setPreviousCrop(e.target.value); setValidationError(''); }}
                  placeholder="e.g. Paddy, Cotton, Pulses"
                  className="w-full bg-agri-bg border border-agri-200 rounded-xl pl-3 pr-11 py-2 text-xs"
                />
                <SpeechMicButton
                  value={previousCrop}
                  onResult={(val) => {
                    setPreviousCrop(val);
                    setValidationError('');
                  }}
                  mode="replace"
                  ariaLabel="Speak previous harvested crop"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Land Area (Acres)</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={landArea}
                onChange={e => { setLandArea(e.target.value); setValidationError(''); }}
                placeholder="e.g. 3.0"
                className="w-full bg-agri-bg border border-agri-200 rounded-xl px-3 py-2 text-xs"
              />
            </div>
          </div>

          {validationError && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-agri-700 hover:bg-agri-800 text-white font-extrabold py-3 rounded-xl text-xs shadow-lg transition flex items-center justify-center space-x-2 cursor-pointer"
          >
            {loading ? (
              <span>{t('loading')}</span>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>{t('crop_recommendation')}</span>
              </>
            )}
          </button>

        </form>
      </div>

      {/* Recommendations Output */}
      {recommendations.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-base font-black text-agri-800 flex items-center space-x-2">
            <span>✨</span>
            <span>Recommended Crops for Your Field</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.map((rec, idx) => (
              <div key={idx} className="bg-white p-6 rounded-3xl border border-agri-100 shadow-sm space-y-3 relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-agri-700 text-white text-[10px] font-black px-3 py-1 rounded-bl-xl uppercase">
                  Option #{idx + 1}
                </div>

                <h4 className="text-lg font-black text-gray-900">{rec.name}</h4>
                <p className="text-xs text-amber-700 font-bold">Variety: {rec.variety}</p>

                <p className="text-xs text-gray-600">{rec.description}</p>

                <div className="space-y-1.5 pt-2 border-t border-gray-100 text-xs text-gray-700">
                  <div className="flex items-center space-x-2">
                    <Droplets className="w-4 h-4 text-blue-500 shrink-0" />
                    <span><strong>Water Need:</strong> {rec.waterRequirement}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-agri-600 shrink-0" />
                    <span><strong>Crop Duration:</strong> {rec.durationDays} Days</span>
                  </div>
                  <div className="bg-agri-50 p-2.5 rounded-xl border border-agri-200 mt-2 text-[11px] text-agri-900">
                    <span className="font-bold block">🧪 Fertilizer Advisory:</span>
                    <span>{rec.fertilizerAdvice}</span>
                  </div>
                </div>

              </div>
            ))}
          </div>

          {disclaimer && (
            <p className="text-[10px] text-gray-500 text-center italic bg-white p-3 rounded-xl border border-gray-100">
              ℹ️ {disclaimer}
            </p>
          )}
        </div>
      )}

    </div>
  );
};

export default CropRecommendation;
