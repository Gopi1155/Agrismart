import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useLoginPrompt } from '../context/LoginPromptContext';
import { getAuthHeaders } from '../utils/authFetch';
import {
  Bug,
  Upload,
  Sparkles,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  Wrench,
  Leaf,
  Activity,
  Zap,
  Info,
  X
} from 'lucide-react';

import BackButton from '../components/BackButton';

const COMMON_CROPS = [
  'Tomato',
  'Chilli',
  'Paddy / Rice',
  'Cotton',
  'Maize (Corn)',
  'Potato',
  'Wheat',
  'Groundnut',
  'Soybean',
  'Sugarcane',
  'Onion',
  'Banana',
  'Papaya',
  'Mango',
  'Brinjal (Eggplant)'
];

const DiseaseDetection: React.FC = () => {
  const { user } = useAuth();
  const { requireLogin } = useLoginPrompt();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [cropName, setCropName] = useState('');
  const [notes, setNotes] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');

  const [diagnosis, setDiagnosis] = useState<any | null>(null);
  const [notLeafInfo, setNotLeafInfo] = useState<{ detectedObject?: string; message?: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [creatingExpertReq, setCreatingExpertReq] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setMimeType(file.type || 'image/jpeg');
      setImagePreview(URL.createObjectURL(file));
      setNotLeafInfo(null);
      setDiagnosis(null);
      setErrorMsg(null);

      const reader = new FileReader();
      reader.onloadend = () => {
        setImageBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => {
    setImagePreview(null);
    setImageBase64(null);
    setNotLeafInfo(null);
    setDiagnosis(null);
    setErrorMsg(null);
  };

  const handleDetect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireLogin('run AI Plant Disease Detection', 'FARMER')) {
      return;
    }

    if (!imageBase64 && !notes.trim() && !cropName.trim()) {
      setDiagnosis(null);
      setNotLeafInfo(null);
      setErrorMsg('Please upload a leaf photo or enter symptoms / crop name to diagnose.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setNotLeafInfo(null);

    try {
      const res = await fetch('/api/ai/disease-detection', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          cropName: cropName.trim(),
          notes: notes.trim(),
          imageBase64,
          mimeType
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Diagnosis failed. Please check inputs.');
      }

      if (data.isLeafOrPlant === false) {
        setDiagnosis(null);
        setNotLeafInfo({
          detectedObject: data.detectedObject || 'Non-plant material (Paper / Document)',
          message: data.message || 'The uploaded image was identified as non-plant material. Please upload a clear photo of an affected crop leaf or stem.'
        });
      } else if (data.diagnosis) {
        setNotLeafInfo(null);
        setDiagnosis(data.diagnosis);
      } else {
        throw new Error(data.message || 'Diagnosis failed. Please check inputs.');
      }
    } catch (e: any) {
      console.error(e);
      setErrorMsg(e.message || 'Failed to connect to AI disease detection service.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestExpertHelp = async () => {
    if (!requireLogin('request an agronomist field inspection', 'FARMER')) return;

    setCreatingExpertReq(true);

    try {
      const payload = {
        requestType: 'SERVICE_BOOKING',
        serviceDetails: {
          title: `Agronomist Disease Field Inspection (${diagnosis?.diseaseName || cropName})`,
          category: 'AGRICULTURAL_TECHNICAL_ADVICE',
          preferredDate: new Date().toISOString().split('T')[0],
          notes: `AI Disease Detection Trigger: ${diagnosis?.diseaseName || cropName}. Farmer requested expert field inspection.`
        },
        location: {
          village: user?.village || 'Burripalem',
          mandal: user?.mandal || 'Tenali',
          district: user?.district || 'Guntur',
          state: user?.state || 'Andhra Pradesh'
        },
        userNotes: `Expert Help Requested for ${diagnosis?.diseaseName || cropName}`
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
        throw new Error(data.message || 'Failed to submit expert request');
      }

      navigate(`/requests/${data.data._id}`);
    } catch (err: any) {
      alert(err.message || 'Failed to trigger expert request');
    } finally {
      setCreatingExpertReq(false);
    }
  };

  const getPathogenBadgeStyle = (type?: string) => {
    const t = (type || '').toLowerCase();
    if (t.includes('virus')) {
      return 'bg-purple-100 text-purple-700 border-purple-200';
    } else if (t.includes('fung')) {
      return 'bg-amber-100 text-amber-800 border-amber-200';
    } else if (t.includes('bact')) {
      return 'bg-rose-100 text-rose-700 border-rose-200';
    } else if (t.includes('pest')) {
      return 'bg-blue-100 text-blue-700 border-blue-200';
    }
    return 'bg-emerald-100 text-[#16A34A] border-emerald-200';
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 font-['Plus_Jakarta_Sans',sans-serif]">
      
      <BackButton />
      
      {/* Header Banner */}
      <div className="bg-[#101828] text-white p-6 sm:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-[#1E293B]">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-[#16A34A] text-white uppercase tracking-wider shadow-sm">
            <Sparkles className="w-3.5 h-3.5" /> AI Plant Pathology & Vision Diagnostics
          </span>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white flex items-center gap-2">
            <span>🦠 {t('disease_detect')}</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] font-medium max-w-2xl">
            Upload an affected leaf photo or describe symptoms. Google Gemini AI diagnostics identifies plant viruses, fungal blights, and provides organic and chemical control treatments.
          </p>
        </div>
      </div>

      {/* Upload & Form Card */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-6 sm:p-8 space-y-5">
        <form noValidate onSubmit={handleDetect} className="space-y-5">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#101828] mb-1.5 flex items-center gap-1.5">
                <Leaf className="w-3.5 h-3.5 text-[#16A34A]" /> Crop / Plant Category (Optional)
              </label>
              <input
                type="text"
                list="crop-list"
                value={cropName}
                onChange={e => setCropName(e.target.value)}
                placeholder="Leave blank for Auto-Detect or select (e.g. Tomato, Chilli, Paddy)"
                className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-2xl px-4 py-3 text-xs font-bold text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#16A34A] focus:border-transparent transition"
              />
              <datalist id="crop-list">
                {COMMON_CROPS.map(c => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#101828] mb-1.5 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-[#16A34A]" /> Observed Leaf / Plant Symptoms (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Optional: Describe observed symptoms (e.g. yellow spots, leaf curling, wilting)"
                className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-2xl px-4 py-3 text-xs font-medium text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#16A34A] focus:border-transparent transition"
              />
            </div>
          </div>

          {/* Photo uploader with real Multimodal Vision */}
          <div className="border-2 border-dashed border-[#CBD5E1] rounded-3xl p-6 text-center bg-[#F8FAFC] space-y-3 relative hover:border-[#16A34A] transition-all">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#16A34A] flex items-center justify-center mx-auto shadow-sm">
              <Upload className="w-6 h-6" />
            </div>
            
            <div className="space-y-1">
              <div className="text-xs font-black text-[#101828]">{t('upload_verification_doc')}</div>
              <p className="text-[11px] text-[#64748B]">Google Gemini Multimodal Vision will visually examine the leaf discoloration, lesions, and curling</p>
            </div>

            <div>
              <label className="btn-primary !py-2.5 !px-5 text-xs font-bold cursor-pointer inline-flex items-center gap-2 shadow-sm">
                <Upload className="w-3.5 h-3.5" />
                <span>{imagePreview ? 'Change Leaf Photo' : 'Choose Photo (JPG/PNG)'}</span>
                <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
              </label>
            </div>

            {imagePreview && (
              <div className="relative inline-block mt-3 animate-fade-in">
                <img
                  src={imagePreview}
                  alt="Leaf Preview"
                  className="h-44 max-w-full rounded-2xl border-2 border-[#16A34A] shadow-md object-cover mx-auto"
                />
                <button
                  type="button"
                  onClick={clearImage}
                  className="absolute -top-2 -right-2 bg-rose-600 text-white rounded-full p-1.5 shadow-md hover:bg-rose-700 transition"
                  title="Remove image"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            
            <p className="text-[10px] text-[#94A3B8]">Supports JPG, PNG, WEBP camera shots up to 10MB</p>
          </div>

          {errorMsg && (
            <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary !py-4 rounded-2xl text-sm font-black shadow-lg cursor-pointer flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 animate-spin text-amber-300" />
                <span>{t('loading')}</span>
              </span>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>{t('disease_detect')}</span>
              </>
            )}
          </button>

        </form>
      </div>

      {/* ⚠️ NOT A LEAF / NON-PLANT VALIDATION CARD */}
      {notLeafInfo && (
        <div className="bg-white rounded-3xl border-2 border-rose-300 shadow-xl p-6 sm:p-8 space-y-5 animate-fade-in text-[#101828]">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-rose-100 pb-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-black uppercase bg-rose-100 text-rose-800 border border-rose-200 px-3 py-1 rounded-full">
                  ⚠️ Image Validation Alert
                </span>
                <span className="text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300 px-3 py-1 rounded-full">
                  Not a Plant or Leaf
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-rose-950 mt-1">
                Uploaded Image is Not an Agricultural Leaf or Plant
              </h3>
            </div>
            
            <div className="w-14 h-14 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shadow-sm shrink-0">
              <AlertTriangle className="w-8 h-8 text-rose-600" />
            </div>
          </div>

          <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-[#64748B] uppercase tracking-wider">Identified Image Subject:</span>
              <span className="font-black text-rose-900 bg-white px-3 py-1 rounded-xl border border-rose-200 shadow-sm text-sm">
                🔍 {notLeafInfo.detectedObject}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-rose-900 font-medium leading-relaxed">
              {notLeafInfo.message}
            </p>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 space-y-1.5">
            <div className="font-black flex items-center gap-1.5 text-amber-950">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>Plant Pathology Vision Protocol:</span>
            </div>
            <p className="leading-relaxed text-[#64748B]">
              AgriSmart AI vision requires an authentic, focused photo of an infected crop leaf, plant stem, foliage, or fruit. Notebooks, paper documents, screenshots, and household items cannot be diagnosed for crop diseases.
            </p>
          </div>

          <div className="pt-1 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={clearImage}
              className="btn-primary !bg-rose-600 hover:!bg-rose-700 !py-3.5 text-xs font-bold rounded-2xl cursor-pointer flex items-center justify-center gap-2 shadow-md"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Real Crop Leaf Photo</span>
            </button>
          </div>
        </div>
      )}

      {/* Diagnosis Results Card */}
      {diagnosis && (
        <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-xl p-6 sm:p-8 space-y-6 animate-fade-in">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-[#E2E8F0] pb-5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                {diagnosis.pathogenType && (
                  <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${getPathogenBadgeStyle(diagnosis.pathogenType)}`}>
                    {diagnosis.pathogenType} Pathogen
                  </span>
                )}
                <span className="text-[10px] font-black uppercase bg-emerald-50 text-[#16A34A] border border-emerald-200 px-2.5 py-1 rounded-full">
                  Confidence: {diagnosis.confidence || '95%'}
                </span>
                {diagnosis.source && (
                  <span className="text-[10px] font-bold bg-slate-100 text-[#64748B] px-2.5 py-1 rounded-full flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-[#16A34A]" /> {diagnosis.source}
                  </span>
                )}
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-[#101828] mt-1">
                {diagnosis.diseaseName}
              </h3>
            </div>
            
            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shadow-sm shrink-0">
              <Bug className="w-7 h-7" />
            </div>
          </div>

          {/* Diagnosis Sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Symptoms */}
            <div className="bg-rose-50/70 p-4 rounded-2xl border border-rose-200/80 space-y-2">
              <span className="font-black text-xs text-rose-900 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600" /> Key Identified Symptoms:
              </span>
              <ul className="space-y-1 text-xs text-rose-800">
                {Array.isArray(diagnosis.symptoms) ? diagnosis.symptoms.map((sym: string, i: number) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-rose-500 font-bold">•</span>
                    <span>{sym}</span>
                  </li>
                )) : <li>{diagnosis.symptoms}</li>}
              </ul>
            </div>

            {/* Prevention */}
            <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200/80 space-y-2">
              <span className="font-black text-xs text-emerald-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" /> Prevention & Field Control:
              </span>
              <ul className="space-y-1 text-xs text-emerald-800">
                {Array.isArray(diagnosis.prevention) ? diagnosis.prevention.map((prev: string, i: number) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-[#16A34A] font-bold">•</span>
                    <span>{prev}</span>
                  </li>
                )) : <li>{diagnosis.prevention}</li>}
              </ul>
            </div>

          </div>

          {/* Treatment Options (Chemical vs Organic) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            {diagnosis.chemicalTreatment && (
              <div className="bg-blue-50/80 p-4 rounded-2xl border border-blue-200 space-y-1.5">
                <span className="font-black text-xs text-blue-900 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-blue-600" /> Recommended Chemical Treatment:
                </span>
                <p className="text-xs text-blue-800 leading-relaxed font-medium">
                  {diagnosis.chemicalTreatment}
                </p>
              </div>
            )}

            {diagnosis.organicTreatment && (
              <div className="bg-emerald-50/80 p-4 rounded-2xl border border-emerald-200 space-y-1.5">
                <span className="font-black text-xs text-emerald-900 flex items-center gap-1.5">
                  <Leaf className="w-3.5 h-3.5 text-[#16A34A]" /> Organic / Biological Remedy:
                </span>
                <p className="text-xs text-emerald-800 leading-relaxed font-medium">
                  {diagnosis.organicTreatment}
                </p>
              </div>
            )}
          </div>

          {/* Agronomist Advice & Expert Help Dispatch */}
          {diagnosis.recommendedAction && (
            <div className="bg-[#F8FAFC] border border-[#CBD5E1] p-4 rounded-2xl space-y-1 text-xs text-[#101828]">
              <span className="font-black text-[#101828] flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-[#16A34A]" /> Agronomist Recommendation:
              </span>
              <p className="text-[#64748B] leading-relaxed">
                {diagnosis.recommendedAction}
              </p>
            </div>
          )}

          {/* Need In-Field Expert Help Section */}
          <div className="bg-[#101828] text-white p-6 rounded-3xl space-y-3">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              <h4 className="font-extrabold text-sm">Need On-Field Agronomist Inspection?</h4>
            </div>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              AI recommendations provide initial guidance. For severe infestations or drone chemical spraying, dispatch an AgriSmart verified agricultural service provider.
            </p>

            <button
              onClick={handleRequestExpertHelp}
              disabled={creatingExpertReq}
              className="w-full bg-amber-400 hover:bg-amber-500 text-gray-950 font-black py-3.5 rounded-2xl text-xs shadow-md transition flex items-center justify-center space-x-2 cursor-pointer"
            >
              <Wrench className="w-4 h-4" />
              <span>{creatingExpertReq ? 'Submitting Request...' : 'Dispatch AgriSmart Service Specialist'}</span>
            </button>
          </div>

        </div>
      )}

    </div>
  );
};

export default DiseaseDetection;
