import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useLoginPrompt } from '../context/LoginPromptContext';
import AgriSmartBanner from '../components/AgriSmartBanner';
import { CheckCircle2, AlertCircle, Upload, Camera, X } from 'lucide-react';

import BackButton from '../components/BackButton';
import SpeechMicButton from '../components/SpeechMicButton';

const MAX_CROP_PHOTOS = 3;

const compressCropPhotoToDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const result = String(reader.result || '');
      const img = new Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        const maxDim = 1200;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
};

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
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoUploading, setPhotoUploading] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files || []);
    e.target.value = '';
    if (fileList.length === 0) return;

    const remainingSlots = MAX_CROP_PHOTOS - photos.length;
    if (remainingSlots <= 0) {
      setError(`You can upload up to ${MAX_CROP_PHOTOS} produce photos.`);
      return;
    }

    const selected = fileList.slice(0, remainingSlots);
    const invalid = selected.find((f) => !f.type.startsWith('image/'));
    if (invalid) {
      setError('Please select valid image files (JPG, PNG, WEBP) for your crop produce.');
      return;
    }
    const oversized = selected.find((f) => f.size > 15 * 1024 * 1024);
    if (oversized) {
      setError('Each photo must be under 15 MB before upload.');
      return;
    }

    setError('');
    setPhotoUploading(true);
    try {
      const encoded = await Promise.all(selected.map((file) => compressCropPhotoToDataUrl(file)));
      setPhotos((prev) => [...prev, ...encoded].slice(0, MAX_CROP_PHOTOS));
    } catch (err: any) {
      setError(err?.message || 'Failed to process selected crop photo.');
    } finally {
      setPhotoUploading(false);
    }
  };

  const removePhoto = (idx: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireLogin('submit crop selling requests', 'FARMER')) return;

    const qtyNum = Number(quantity);
    const priceNum = Number(expectedPrice);

    if (
      !cropName.trim() ||
      !quantity ||
      !Number.isFinite(qtyNum) ||
      qtyNum <= 0 ||
      !expectedPrice ||
      !Number.isFinite(priceNum) ||
      priceNum <= 0 ||
      !harvestDate ||
      !notes.trim()
    ) {
      setError('Please fill in Crop Name, positive Quantity, positive Expected Price, Harvest Date, and Notes before submitting.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        requestType: 'CROP_SELLING',
        cropDetails: {
          cropName: cropName.trim(),
          quantity: qtyNum,
          unit,
          grade,
          expectedPrice: priceNum,
          harvestDate,
          photos,
          notes: notes.trim()
        },
        totalAmount: Math.round(qtyNum * priceNum),
        location: {
          village: user?.village || 'Burripalem',
          mandal: user?.mandal || 'Tenali',
          district: user?.district || 'Guntur',
          state: user?.state || 'Andhra Pradesh',
          address: user?.address || ''
        },
        userNotes: `Farmer Crop Selling Submission: ${cropName.trim()} (${qtyNum} ${unit})`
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
              <label htmlFor="sell-crop-name" className="block text-xs font-bold text-gray-700 mb-1">Crop / Commodity Name *</label>
              <div className="relative">
                <input
                  id="sell-crop-name"
                  type="text"
                  required
                  value={cropName}
                  onChange={e => setCropName(e.target.value)}
                  placeholder="e.g. Paddy, Red Chilli, Cotton, Maize"
                  className="w-full bg-white border border-gray-300 rounded-xl pl-3 pr-11 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                />
                <SpeechMicButton
                  value={cropName}
                  onResult={setCropName}
                  mode="replace"
                  ariaLabel="Speak crop or commodity name"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="sell-quantity" className="block text-xs font-bold text-gray-700 mb-1">Quantity *</label>
                <input
                  id="sell-quantity"
                  type="number"
                  min="1"
                  step="any"
                  required
                  value={quantity}
                  onChange={e => {
                    const val = e.target.value;
                    if (val === '' || Number(val) >= 0) setQuantity(val);
                  }}
                  placeholder="e.g. 25"
                  className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
                />
              </div>
              <div>
                <label htmlFor="sell-unit" className="block text-xs font-bold text-gray-700 mb-1">Unit</label>
                <select
                  id="sell-unit"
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
              <label htmlFor="sell-grade" className="block text-xs font-bold text-gray-700 mb-1">Quality / Grade</label>
              <select
                id="sell-grade"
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
              <label htmlFor="sell-expected-price" className="block text-xs font-bold text-gray-700 mb-1">Expected Price (₹ / {unit}) *</label>
              <input
                id="sell-expected-price"
                type="number"
                min="1"
                step="any"
                required
                value={expectedPrice}
                onChange={e => {
                  const val = e.target.value;
                  if (val === '' || Number(val) >= 0) setExpectedPrice(val);
                }}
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
            <label htmlFor="sell-notes" className="block text-xs font-bold text-gray-700 mb-1">Notes & Quality Specs *</label>
            <div className="relative">
              <textarea
                id="sell-notes"
                rows={3}
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Moisture level, packaging condition, or specific buyer requirements..."
                className="w-full bg-white border border-gray-300 rounded-xl p-3 pr-12 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white"
              />
              <SpeechMicButton
                value={notes}
                onResult={setNotes}
                mode="append"
                position="top"
                size="md"
                ariaLabel="Speak crop notes and quality specifications"
              />
            </div>
          </div>

          {/* Crop / Produce Picture Upload for Admin Verification & Buyer Outreach */}
          <div className="bg-emerald-50/70 border-2 border-dashed border-emerald-200 rounded-2xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="block text-xs font-extrabold text-gray-900">
                  Upload Produce / Harvest Photo (Up to {MAX_CROP_PHOTOS})
                </span>
                <p className="text-[11px] text-gray-600">
                  AgriSmart Admin inspects & downloads your crop picture to verify quality before contacting verified consumers/buyers and reaching back to you.
                </p>
              </div>
              {photos.length < MAX_CROP_PHOTOS && (
                <label
                  htmlFor="crop-photos-input"
                  className="bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-300 px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer inline-flex items-center justify-center gap-1.5 shadow-sm shrink-0 transition"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{photoUploading ? 'Processing...' : photos.length > 0 ? 'Add Another Photo' : 'Upload Produce Picture'}</span>
                  <input
                    id="crop-photos-input"
                    type="file"
                    accept="image/*"
                    capture="environment"
                    multiple
                    disabled={photoUploading}
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                </label>
              )}
            </div>

            {photos.length > 0 ? (
              <div className="grid grid-cols-3 gap-3 pt-1">
                {photos.map((src, idx) => (
                  <div key={idx} className="relative rounded-xl overflow-hidden border border-emerald-200 bg-white shadow-sm aspect-video">
                    <img
                      src={src}
                      alt={`Uploaded crop produce ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(idx)}
                      aria-label={`Remove produce photo ${idx + 1}`}
                      className="absolute top-1.5 right-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-full p-1 shadow cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-[11px] text-emerald-800 font-semibold">
                <Camera className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                <span>Clear photos of grain/harvest sacks or fresh produce help buyers confirm deals faster.</span>
              </div>
            )}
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
