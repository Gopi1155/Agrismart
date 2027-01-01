import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLanguage, applyGoogleTranslation } from '../context/LanguageContext';
import { useLoginPrompt } from '../context/LoginPromptContext';
import { getAuthHeaders, fetchAuthWithRetry } from '../utils/authFetch';
import { compressImageFileToDataUrl } from '../utils/imageCompression';
import { getAllStates, getDistrictsForState } from '../utils/indiaTerritories';
import { getPredictiveDiseaseStrings } from '../utils/predictiveDiseaseTranslations';
import { useSpeechInput, SpeechInputErrorCode, SpeechMergeMode } from '../utils/useSpeechInput';
import { Product } from '../types';
import BackButton from '../components/BackButton';
import CropHealthMonitorPanel, {
  CropHealthMonitorItem,
  CropHealthSummary
} from '../components/CropHealthMonitorPanel';
import {
  Bug,
  Upload,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Wrench,
  Leaf,
  Activity,
  Zap,
  Info,
  X,
  Camera,
  TrendingUp,
  TrendingDown,
  Minus,
  HeartPulse,
  CloudSun,
  ShieldAlert,
  CalendarClock,
  Droplets,
  Wind,
  Gauge,
  Sprout,
  Store,
  ShoppingCart,
  Check,
  TestTube,
  Mic,
  MicOff
} from 'lucide-react';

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

const GROWTH_STAGES = [
  'Seedling / Nursery',
  'Vegetative / Tillering',
  'Flowering / Panicle',
  'Fruiting / Pod Filling',
  'Pre-Harvest Maturity'
];

interface DiseaseDetectionProps {
  initialTab?: 'disease' | 'predictive';
}

const DiseaseDetection: React.FC<DiseaseDetectionProps> = ({ initialTab = 'disease' }) => {
  const { user, isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { requireLogin } = useLoginPrompt();
  const { language } = useLanguage();
  const st = getPredictiveDiseaseStrings(language);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'disease' | 'predictive'>(initialTab);
  const diseaseTabRef = useRef<HTMLButtonElement | null>(null);
  const predictiveTabRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Tab 1: Advanced Disease Detection state
  const [cropName, setCropName] = useState('');
  const [growthStage, setGrowthStage] = useState('Vegetative / Tillering');
  const [notes, setNotes] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [diagnosis, setDiagnosis] = useState<any | null>(null);
  const [matchedCatalogProducts, setMatchedCatalogProducts] = useState<Product[]>([]);
  const [addedProductIds, setAddedProductIds] = useState<string[]>([]);
  const [requestingProductName, setRequestingProductName] = useState<string | null>(null);
  const [notLeafInfo, setNotLeafInfo] = useState<{ detectedObject?: string; message?: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [creatingExpertReq, setCreatingExpertReq] = useState(false);

  // Continuous Crop-Health Monitoring & Progression state
  const scanFormRef = useRef<HTMLDivElement | null>(null);
  const [monitors, setMonitors] = useState<CropHealthMonitorItem[]>([]);
  const [healthSummary, setHealthSummary] = useState<CropHealthSummary | null>(null);
  const [loadingMonitors, setLoadingMonitors] = useState(false);
  const [trackPlotEnabled, setTrackPlotEnabled] = useState(true);
  const [plotName, setPlotName] = useState('');
  const [followUpMonitor, setFollowUpMonitor] = useState<CropHealthMonitorItem | null>(null);
  const [treatmentApplied, setTreatmentApplied] = useState('');
  const [savingCheckIn, setSavingCheckIn] = useState(false);
  const [checkInSavedMsg, setCheckInSavedMsg] = useState<string | null>(null);

  // Tab 2: Predictive Analytics state
  const allStates = getAllStates();
  const [predCrop, setPredCrop] = useState('Paddy / Rice');
  const [predState, setPredState] = useState(user?.state || 'Andhra Pradesh');
  const predDistricts = getDistrictsForState(predState);
  const [predDistrict, setPredDistrict] = useState(user?.district || 'Guntur');
  const [predStage, setPredStage] = useState('Vegetative / Tillering');
  const [predMoisture, setPredMoisture] = useState('Adequate');
  const [predLandArea, setPredLandArea] = useState('2');
  const [predLoading, setPredLoading] = useState(false);
  const [predError, setPredError] = useState<string | null>(null);
  const [predData, setPredData] = useState<any | null>(null);

  const handleSpeechResult = (fieldKey: string, nextValue: string) => {
    if (fieldKey === 'crop') setCropName(nextValue);
    else if (fieldKey === 'symptoms') setNotes(nextValue);
    else if (fieldKey === 'predCrop') setPredCrop(nextValue);
  };

  const handleSpeechError = (code: SpeechInputErrorCode) => {
    const messageByCode: Record<SpeechInputErrorCode, string> = {
      unsupported: st.voiceUnsupported,
      'permission-denied': st.voicePermissionDenied,
      'no-speech': st.voiceNoSpeech,
      generic: st.voiceGenericError,
    };
    const msg = messageByCode[code];
    if (activeTab === 'predictive') setPredError(msg);
    else setErrorMsg(msg);
  };

  const { activeField, toggleListening } = useSpeechInput({
    language,
    onResult: handleSpeechResult,
    onError: handleSpeechError,
  });

  const renderVoiceMicButton = (
    fieldKey: string,
    existingValue: string,
    mode: SpeechMergeMode,
    ariaLabel: string
  ) => {
    const isListening = activeField === fieldKey;
    return (
      <button
        type="button"
        onClick={() => {
          setErrorMsg(null);
          setPredError(null);
          toggleListening(fieldKey, existingValue, mode);
        }}
        aria-label={isListening ? st.voiceStopAria : ariaLabel}
        aria-pressed={isListening}
        title={isListening ? st.voiceStopAria : ariaLabel}
        className={`absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-xl transition cursor-pointer flex items-center justify-center ${
          isListening
            ? 'bg-rose-100 text-rose-700 ring-2 ring-rose-500 animate-pulse'
            : 'bg-white text-[#16A34A] hover:bg-emerald-50 border border-[#E2E8F0]'
        }`}
      >
        {isListening ? (
          <MicOff className="w-3.5 h-3.5" aria-hidden="true" />
        ) : (
          <Mic className="w-3.5 h-3.5" aria-hidden="true" />
        )}
      </button>
    );
  };

  const renderVoiceStatusBanner = (fields: string[]) => {
    if (!activeField || !fields.includes(activeField)) return null;
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex items-center gap-2 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-2.5"
      >
        <Mic className="w-3.5 h-3.5 text-emerald-600 animate-pulse shrink-0" aria-hidden="true" />
        <span>{st.voiceListening}</span>
      </div>
    );
  };

  // Native <dialog> live leaf camera modal state
  const cameraDialogRef = useRef<HTMLDialogElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const pointerDownOutsideRef = useRef(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.state) setPredState(user.state);
    if (user?.district) setPredDistrict(user.district);
  }, [user?.state, user?.district]);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  const fetchCropHealthMonitors = async () => {
    if (!isAuthenticated) {
      setMonitors([]);
      setHealthSummary(null);
      return;
    }
    setLoadingMonitors(true);
    try {
      const res = await fetch('/api/ai/crop-health', { headers: getAuthHeaders(false) });
      const data = await res.json();
      if (res.ok && data?.success) {
        setMonitors(Array.isArray(data.monitors) ? data.monitors : []);
        setHealthSummary(data.summary || null);
      }
    } catch {
      // Keep existing UI state on transient network error
    } finally {
      setLoadingMonitors(false);
    }
  };

  useEffect(() => {
    fetchCropHealthMonitors();
  }, [isAuthenticated]);

  const createThumbnailDataUrl = (src: string | null): Promise<string> =>
    new Promise((resolve) => {
      if (!src) return resolve('');
      const img = new Image();
      img.onload = () => {
        const maxSide = 300;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve('');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.62));
      };
      img.onerror = () => resolve('');
      img.src = src;
    });

  const saveScanToCropHealth = async (
    diagData: any,
    thumbDataUrl: string,
    targetMonitor: CropHealthMonitorItem | null
  ) => {
    if (!isAuthenticated || !diagData) return;
    setSavingCheckIn(true);
    try {
      const resolvedCrop = diagData.cropName || cropName.trim() || targetMonitor?.cropName || 'General Crop';
      const resolvedPlot =
        targetMonitor?.plotName ||
        plotName.trim() ||
        `${resolvedCrop} Plot (${predDistrict || 'Field'})`;
      const weatherStr = diagData.weatherContext
        ? `${diagData.weatherContext.temp}°C, ${diagData.weatherContext.condition}, ${diagData.weatherContext.humidity}`
        : '';

      const res = await fetch('/api/ai/crop-health', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          monitorId: targetMonitor?._id || undefined,
          plotName: resolvedPlot,
          cropName: resolvedCrop,
          district: predDistrict,
          state: predState,
          growthStage,
          diseaseName: diagData.diseaseName,
          pathogenType: diagData.pathogenType || '',
          confidence: diagData.confidence || '',
          severityLevel: diagData.severityLevel || 'MODERATE',
          severityScore: Number(diagData.severityScore ?? 55),
          spreadRisk: diagData.spreadRisk || 'MEDIUM',
          notes: notes.trim(),
          chemicalTreatment: diagData.chemicalTreatment || '',
          organicTreatment: diagData.organicTreatment || '',
          recommendedAction: diagData.recommendedAction || '',
          weatherSummary: weatherStr,
          imageThumbnail: thumbDataUrl,
          progressionSummary: diagData.progressionAssessment?.assessmentSummary || '',
          treatmentApplied: treatmentApplied.trim()
        })
      });
      const saved = await res.json();
      if (res.ok && saved?.success && saved.monitor) {
        if (targetMonitor) setFollowUpMonitor(saved.monitor);
        setCheckInSavedMsg(
          targetMonitor
            ? `Follow-up check-in saved to "${saved.monitor.plotName}"`
            : `New continuous monitor started: "${saved.monitor.plotName}"`
        );
        await fetchCropHealthMonitors();
      }
    } catch {
      // Non-blocking save error
    } finally {
      setSavingCheckIn(false);
    }
  };

  const handleStartFollowUp = (monitor: CropHealthMonitorItem) => {
    setFollowUpMonitor(monitor);
    setCropName(monitor.cropName || '');
    setPlotName(monitor.plotName || '');
    setTreatmentApplied('');
    setCheckInSavedMsg(null);
    setDiagnosis(null);
    setErrorMsg(null);
    setActiveTab('disease');
    scanFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleResolveMonitor = async (monitorId: string) => {
    try {
      const res = await fetch(`/api/ai/crop-health/${encodeURIComponent(monitorId)}/resolve`, {
        method: 'PATCH',
        headers: getAuthHeaders(false)
      });
      if (res.ok) {
        if (followUpMonitor?._id === monitorId) setFollowUpMonitor(null);
        await fetchCropHealthMonitors();
      }
    } catch {}
  };

  const handleDeleteMonitor = async (monitorId: string) => {
    try {
      const res = await fetch(`/api/ai/crop-health/${encodeURIComponent(monitorId)}`, {
        method: 'DELETE',
        headers: getAuthHeaders(false)
      });
      if (res.ok) {
        if (followUpMonitor?._id === monitorId) setFollowUpMonitor(null);
        await fetchCropHealthMonitors();
      }
    } catch {}
  };

  // Translate fallback engine output, weather telemetry, or crop health timeline in non-English languages
  useEffect(() => {
    if (!language || language === 'en') return;
    const needsTranslate =
      diagnosis?.source === 'AGRISMART_DISEASE_ENGINE' ||
      predData?.analytics?.source === 'AGRISMART_PREDICTIVE_ENGINE' ||
      monitors.length > 0;
    if (!needsTranslate) return;
    const timer = setTimeout(() => {
      applyGoogleTranslation(language, true);
    }, 150);
    return () => clearTimeout(timer);
  }, [diagnosis, predData, monitors, language]);

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = activeTab === 'disease' ? 'predictive' : 'disease';
      setActiveTab(next);
      if (next === 'disease') diseaseTabRef.current?.focus();
      else predictiveTabRef.current?.focus();
    }
  };

  const closeCameraDialog = () => {
    stopCameraStream();
    if (cameraDialogRef.current?.open) {
      cameraDialogRef.current.close();
    }
  };

  const openCameraModal = async () => {
    if (!requireLogin('capture a crop leaf photo', 'FARMER')) return;
    setCameraError(null);
    const dialog = cameraDialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(st.cameraUnsupported);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
    } catch (err: any) {
      setCameraError(err?.name === 'NotAllowedError' ? st.cameraBlocked : st.cameraStartFailed);
    }
  };

  const handleCaptureLeaf = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !video.videoWidth || !video.videoHeight) {
      setCameraError(st.frameNotReady);
      return;
    }
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    setMimeType('image/jpeg');
    setImagePreview(dataUrl);
    setImageBase64(dataUrl);
    setNotLeafInfo(null);
    setDiagnosis(null);
    setErrorMsg(null);
    closeCameraDialog();
  };

  const isPointerOutsideDialog = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = cameraDialogRef.current;
    if (!dialog) return false;
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImagePreview(URL.createObjectURL(file));
      setNotLeafInfo(null);
      setDiagnosis(null);
      setErrorMsg(null);

      try {
        const compressed = await compressImageFileToDataUrl(file, 1024, 0.78);
        setMimeType('image/jpeg');
        setImageBase64(compressed);
      } catch {
        setMimeType(file.type || 'image/jpeg');
        const reader = new FileReader();
        reader.onloadend = () => {
          setImageBase64(reader.result as string);
        };
        reader.readAsDataURL(file);
      }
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
    if (!requireLogin('run Advanced Plant Disease Detection', 'FARMER')) return;

    if (!imageBase64 && !notes.trim() && !cropName.trim()) {
      setDiagnosis(null);
      setNotLeafInfo(null);
      setErrorMsg(st.missingDetectInput);
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setNotLeafInfo(null);
    setCheckInSavedMsg(null);

    let previousScanContext: any = null;
    if (followUpMonitor) {
      const lastChk = followUpMonitor.checkIns?.[followUpMonitor.checkIns.length - 1];
      const lastTime = lastChk?.scanDate ? new Date(lastChk.scanDate).getTime() : Date.now();
      const daysElapsed = Math.max(1, Math.round((Date.now() - lastTime) / (24 * 60 * 60 * 1000)));
      previousScanContext = {
        plotName: followUpMonitor.plotName,
        diseaseName: followUpMonitor.currentDisease,
        severityScore: followUpMonitor.latestSeverityScore,
        severityLevel: lastChk?.severityLevel || 'MODERATE',
        daysSinceLastScan: daysElapsed,
        previousTreatment: treatmentApplied.trim() || lastChk?.chemicalTreatment || lastChk?.recommendedAction || ''
      };
    }

    try {
      const { res, data } = await fetchAuthWithRetry('/api/ai/disease-detection', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          cropName: cropName.trim(),
          growthStage,
          notes: notes.trim(),
          district: predDistrict,
          state: predState,
          imageBase64,
          mimeType,
          language,
          previousScanContext
        })
      });

      if (!res.ok || !data?.success) {
        throw new Error(
          data?.message ||
            (!data
              ? 'Disease detection service is waking up or temporarily busy. Please try again in a few seconds.'
              : 'Diagnosis failed. Please check inputs.')
        );
      }

      if (data.isLeafOrPlant === false) {
        setDiagnosis(null);
        setMatchedCatalogProducts([]);
        setNotLeafInfo({
          detectedObject: data.detectedObject || 'Non-plant item',
          message: data.message
        });
      } else if (data.diagnosis) {
        setNotLeafInfo(null);
        setDiagnosis(data.diagnosis);
        setMatchedCatalogProducts(Array.isArray(data.matchedCatalogProducts) ? data.matchedCatalogProducts : []);
        if (isAuthenticated && (followUpMonitor || trackPlotEnabled)) {
          const thumb = await createThumbnailDataUrl(imagePreview || imageBase64);
          await saveScanToCropHealth(data.diagnosis, thumb, followUpMonitor);
        }
      } else {
        throw new Error(data.message || 'Diagnosis failed.');
      }
    } catch (e: any) {
      setErrorMsg(e.message || 'Failed to connect to AI disease detection service.');
    } finally {
      setLoading(false);
    }
  };

  const handleRunPredictiveAnalytics = async (e?: React.FormEvent, overrideCrop?: string) => {
    if (e) e.preventDefault();
    if (!requireLogin('generate Predictive Analytics & Crop Risk Forecast', 'FARMER')) return;

    const targetCrop = (overrideCrop || predCrop || 'Paddy / Rice').trim();
    setPredLoading(true);
    setPredError(null);

    try {
      const { res, data } = await fetchAuthWithRetry('/api/ai/predictive-analytics', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          crop: targetCrop,
          district: predDistrict,
          state: predState,
          growthStage: predStage,
          soilMoisture: predMoisture,
          landArea: Number(predLandArea) || 2,
          language
        })
      });

      if (!res.ok || !data?.success) {
        throw new Error(
          data?.message ||
            (!data
              ? 'Predictive analytics service is waking up or temporarily busy. Please try again in a few seconds.'
              : 'Unable to generate predictive analytics.')
        );
      }
      setPredData(data);
    } catch (err: any) {
      setPredError(err?.message || 'Failed to connect to predictive analytics engine.');
    } finally {
      setPredLoading(false);
    }
  };

  const handleJumpToPredictive = async () => {
    const detectedCrop = diagnosis?.cropName || cropName || predCrop;
    if (detectedCrop) setPredCrop(detectedCrop);
    setActiveTab('predictive');
    await handleRunPredictiveAnalytics(undefined, detectedCrop);
  };

  const handleAddCatalogProductToCart = (prod: Product) => {
    if (!requireLogin('add treatment product to AgriSmart cart', 'FARMER')) return;
    addToCart(prod, 1);
    setAddedProductIds((prev) => [...prev, prod._id]);
    setTimeout(() => {
      setAddedProductIds((prev) => prev.filter((id) => id !== prod._id));
    }, 2000);
  };

  const handleRequestProductFromAgriShop = async (recProd: any) => {
    if (!requireLogin('request treatment products from AgriSmart Agri-Shops', 'FARMER')) return;
    setRequestingProductName(recProd.name);
    try {
      const token = localStorage.getItem('agrismart_token');
      const payload = {
        requestType: 'FERTILIZER',
        items: [
          {
            title: recProd.name,
            category: recProd.category || 'PESTICIDE',
            quantity: 1,
            packSize: recProd.dosage || 'Standard Pack',
            unitPrice: 0
          }
        ],
        totalAmount: 0,
        location: {
          village: user?.village || '',
          mandal: user?.mandal || '',
          district: user?.district || predDistrict || 'Guntur',
          state: user?.state || predState || 'Andhra Pradesh'
        },
        userNotes: `Disease Treatment Input Request (${diagnosis?.diseaseName || cropName}): ${recProd.name} — ${recProd.dosage || ''}`
      };

      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Failed to submit Agri-Shop request');
      navigate(`/requests/${data.data._id}`);
    } catch (err: any) {
      alert(err.message || 'Failed to connect to AgriSmart Agri-Shop');
    } finally {
      setRequestingProductName(null);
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
          notes: `AI Disease Detection: ${diagnosis?.diseaseName || cropName} (${diagnosis?.severityLevel || 'MODERATE'}).`
        },
        location: {
          village: user?.village || 'Burripalem',
          mandal: user?.mandal || 'Tenali',
          district: user?.district || predDistrict || 'Guntur',
          state: user?.state || predState || 'Andhra Pradesh'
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
      if (!res.ok || !data.success) throw new Error(data.message || 'Failed to submit request');
      navigate(`/requests/${data.data._id}`);
    } catch (err: any) {
      alert(err.message || 'Failed to trigger expert request');
    } finally {
      setCreatingExpertReq(false);
    }
  };

  const getPathogenBadgeStyle = (type?: string) => {
    const lower = (type || '').toLowerCase();
    if (lower.includes('virus')) return 'bg-purple-100 text-purple-700 border-purple-200';
    if (lower.includes('fung')) return 'bg-amber-100 text-amber-800 border-amber-200';
    if (lower.includes('bact')) return 'bg-rose-100 text-rose-700 border-rose-200';
    if (lower.includes('pest')) return 'bg-blue-100 text-blue-700 border-blue-200';
    return 'bg-emerald-100 text-[#16A34A] border-emerald-200';
  };

  const getRiskColor = (level = '') => {
    const up = String(level).toUpperCase();
    if (up === 'HIGH' || up === 'CRITICAL' || up === 'SEVERE') {
      return { badge: 'bg-rose-100 text-rose-800 border-rose-300', bar: 'bg-rose-600' };
    }
    if (up === 'MEDIUM' || up === 'MODERATE') {
      return { badge: 'bg-amber-100 text-amber-900 border-amber-300', bar: 'bg-amber-500' };
    }
    return { badge: 'bg-emerald-100 text-emerald-800 border-emerald-300', bar: 'bg-[#16A34A]' };
  };

  return (
    <div
      dir={language === 'ur' ? 'rtl' : 'ltr'}
      className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6 font-['Plus_Jakarta_Sans',sans-serif]"
    >
      <BackButton />

      {/* Header Banner */}
      <div className="bg-[#101828] text-white p-6 sm:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-[#1E293B]">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-[#16A34A] text-white uppercase tracking-wider shadow-sm">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" /> {st.badge}
          </span>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white flex items-center gap-2">
            <span>🧬 {st.pageTitle}</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] font-medium max-w-3xl">
            {st.pageSubtitle}
          </p>
        </div>
      </div>

      {/* Accessible Single-Row Horizontal Scroll Tablist */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm px-2 pt-2">
        <div
          role="tablist"
          aria-label={st.tabListAria}
          onKeyDown={handleTabKeyDown}
          className="flex overflow-x-auto gap-2 border-b border-[#E2E8F0]"
        >
          <button
            ref={diseaseTabRef}
            type="button"
            role="tab"
            id="tab-disease"
            aria-selected={activeTab === 'disease'}
            tabIndex={activeTab === 'disease' ? 0 : -1}
            onClick={() => setActiveTab('disease')}
            className={`relative flex-none px-4 py-3 text-xs sm:text-sm font-black flex items-center gap-2 cursor-pointer transition-colors border-b-4 ${
              activeTab === 'disease'
                ? 'text-[#15803D] border-[#16A34A]'
                : 'text-[#64748B] border-transparent hover:text-[#101828]'
            }`}
          >
            <Bug className="w-4 h-4" aria-hidden="true" />
            <span>{st.tabDisease}</span>
          </button>

          <button
            ref={predictiveTabRef}
            type="button"
            role="tab"
            id="tab-predictive"
            aria-selected={activeTab === 'predictive'}
            tabIndex={activeTab === 'predictive' ? 0 : -1}
            onClick={() => setActiveTab('predictive')}
            className={`relative flex-none px-4 py-3 text-xs sm:text-sm font-black flex items-center gap-2 cursor-pointer transition-colors border-b-4 ${
              activeTab === 'predictive'
                ? 'text-[#1D4ED8] border-[#3B82F6]'
                : 'text-[#64748B] border-transparent hover:text-[#101828]'
            }`}
          >
            <TrendingUp className="w-4 h-4" aria-hidden="true" />
            <span>{st.tabPredictive}</span>
          </button>
        </div>
      </div>

      {/* TAB 1: ADVANCED DISEASE DETECTION */}
      <div role="tabpanel" aria-labelledby="tab-disease" hidden={activeTab !== 'disease'}>
        <div className="space-y-6">
          <div ref={scanFormRef} className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-6 sm:p-8 space-y-5">
            <form noValidate onSubmit={handleDetect} className="space-y-5">
              {followUpMonitor ? (
                <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-black text-emerald-950">
                      <HeartPulse className="w-4 h-4 text-[#16A34A] shrink-0" aria-hidden="true" />
                      <span>
                        Follow-Up Check-In for &ldquo;{followUpMonitor.plotName}&rdquo; ({followUpMonitor.cropName}) — Prior Severity: {followUpMonitor.latestSeverityScore}% ({followUpMonitor.currentDisease})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFollowUpMonitor(null);
                        setPlotName('');
                        setTreatmentApplied('');
                      }}
                      className="bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 px-3 py-1 rounded-xl text-[11px] font-bold cursor-pointer self-start"
                    >
                      Switch to New Plot
                    </button>
                  </div>
                  <div>
                    <label htmlFor="dd-treatment-applied" className="block text-[11px] font-bold text-emerald-900 mb-1">
                      Treatment / Spray Applied Since Last Scan (Optional)
                    </label>
                    <input
                      id="dd-treatment-applied"
                      type="text"
                      value={treatmentApplied}
                      onChange={(e) => setTreatmentApplied(e.target.value)}
                      placeholder="e.g. Sprayed Neem Oil 5ml/L + Tricyclazole 0.6g/L 3 days ago"
                      className="w-full bg-white border border-emerald-300 rounded-xl px-3.5 py-2 text-xs font-medium text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#16A34A]"
                    />
                  </div>
                </div>
              ) : (
                isAuthenticated && (
                  <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <label className="flex items-center gap-2 text-xs font-bold text-[#101828] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={trackPlotEnabled}
                        onChange={(e) => setTrackPlotEnabled(e.target.checked)}
                        className="rounded border-slate-300 text-[#16A34A] focus:ring-[#16A34A]"
                      />
                      <HeartPulse className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
                      <span>Track Plot Health &amp; Disease Progression Over Time</span>
                    </label>
                    {trackPlotEnabled && (
                      <input
                        type="text"
                        value={plotName}
                        onChange={(e) => setPlotName(e.target.value)}
                        aria-label="Plot or field name for crop health tracking"
                        placeholder="Field / Plot Name (e.g. North Paddy Plot A)"
                        className="sm:w-72 bg-white border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs font-semibold text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#16A34A]"
                      />
                    )}
                  </div>
                )
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="dd-crop" className="block text-xs font-bold text-[#101828] mb-1.5 flex items-center gap-1.5">
                    <Leaf className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" /> {st.cropLabel}
                  </label>
                  <div className="relative">
                    <input
                      id="dd-crop"
                      type="text"
                      list="crop-list"
                      value={cropName}
                      onChange={(e) => setCropName(e.target.value)}
                      placeholder={st.cropPlaceholder}
                      className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-2xl pl-4 pr-12 py-3 text-xs font-bold text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#16A34A]"
                    />
                    {renderVoiceMicButton('crop', cropName, 'replace', st.voiceCropAria)}
                  </div>
                  <datalist id="crop-list">
                    {COMMON_CROPS.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label htmlFor="dd-stage" className="block text-xs font-bold text-[#101828] mb-1.5 flex items-center gap-1.5">
                    <CalendarClock className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" /> {st.growthStageLabel}
                  </label>
                  <select
                    id="dd-stage"
                    value={growthStage}
                    onChange={(e) => setGrowthStage(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-2xl px-4 py-3 text-xs font-bold text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#16A34A]"
                  >
                    {GROWTH_STAGES.map((gs) => (
                      <option key={gs} value={gs}>{gs}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="dd-symptoms" className="block text-xs font-bold text-[#101828] mb-1.5 flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" /> {st.symptomsLabel}
                  </label>
                  <div className="relative">
                    <input
                      id="dd-symptoms"
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={st.symptomsPlaceholder}
                      className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-2xl pl-4 pr-12 py-3 text-xs font-medium text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#16A34A]"
                    />
                    {renderVoiceMicButton('symptoms', notes, 'append', st.voiceSymptomsAria)}
                  </div>
                </div>
              </div>

              {renderVoiceStatusBanner(['crop', 'symptoms'])}

              {/* Camera & Upload Area */}
              <div className="border-2 border-dashed border-[#CBD5E1] rounded-3xl p-6 text-center bg-[#F8FAFC] space-y-4">
                <div className="flex flex-col sm:flex-row justify-center gap-3">
                  <button
                    type="button"
                    onClick={openCameraModal}
                    className="btn-primary !py-3 !px-5 rounded-2xl text-xs font-black inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                  >
                    <Camera className="w-4 h-4" aria-hidden="true" />
                    <span>{st.openCameraBtn}</span>
                  </button>

                  <label className="bg-white hover:bg-emerald-50 text-[#101828] border border-[#CBD5E1] hover:border-[#16A34A] py-3 px-5 rounded-2xl text-xs font-black cursor-pointer inline-flex items-center justify-center gap-2 shadow-sm transition">
                    <Upload className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
                    <span>{imagePreview ? st.changePhotoBtn : st.uploadPhotoBtn}</span>
                    <input type="file" accept="image/*" capture="environment" onChange={handleImageChange} className="sr-only" />
                  </label>
                </div>

                {imagePreview && (
                  <div className="relative inline-block mt-2">
                    <img
                      src={imagePreview}
                      alt={st.detectedSubjectLabel}
                      className="h-44 max-w-full rounded-2xl border-2 border-[#16A34A] shadow-md object-cover mx-auto"
                    />
                    <button
                      type="button"
                      onClick={clearImage}
                      aria-label={st.closeCameraAria}
                      className="absolute -top-2 -right-2 bg-rose-600 text-white rounded-full p-1.5 shadow-md hover:bg-rose-700 cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                )}

                <p className="text-[11px] text-[#64748B]">{st.photoHint}</p>
              </div>

              {errorMsg && (
                <div role="alert" className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-xs font-bold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary !py-4 rounded-2xl text-sm font-black shadow-lg cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Sparkles className={`w-4 h-4 text-amber-300 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>{loading ? st.detectingBtn : st.detectBtn}</span>
              </button>
            </form>
          </div>

          {/* Non-Leaf Alert */}
          {notLeafInfo && (
            <div role="alert" className="bg-white rounded-3xl border-2 border-rose-300 shadow-xl p-6 sm:p-8 space-y-4 text-[#101828]">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[11px] font-black uppercase bg-rose-100 text-rose-800 border border-rose-200 px-3 py-1 rounded-full inline-block">
                    {st.notLeafBadge}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-rose-950">{st.notLeafTitle}</h2>
                </div>
                <AlertTriangle className="w-8 h-8 text-rose-600 shrink-0" aria-hidden="true" />
              </div>
              <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-4 space-y-2 text-xs sm:text-sm">
                <div className="font-bold text-rose-950">
                  {st.detectedSubjectLabel}: {notLeafInfo.detectedObject}
                </div>
                <p className="text-rose-900">{notLeafInfo.message}</p>
              </div>
            </div>
          )}

          {/* Advanced Diagnosis Results */}
          {diagnosis && (
            <div aria-live="polite" className="bg-white rounded-3xl border border-[#E2E8F0] shadow-xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-[#E2E8F0] pb-5">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {diagnosis.pathogenType && (
                      <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${getPathogenBadgeStyle(diagnosis.pathogenType)}`}>
                        {diagnosis.pathogenType}
                      </span>
                    )}
                    <span className="text-[10px] font-black uppercase bg-emerald-50 text-[#16A34A] border border-emerald-200 px-2.5 py-1 rounded-full">
                      {st.confidenceLabel}: {diagnosis.confidence || '95%'}
                    </span>
                    {diagnosis.cropName && (
                      <span className="text-[10px] font-black uppercase bg-slate-100 text-[#101828] px-2.5 py-1 rounded-full">
                        {diagnosis.cropName}
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl sm:text-3xl font-black text-[#101828]">{diagnosis.diseaseName}</h2>
                </div>

                <button
                  type="button"
                  onClick={handleJumpToPredictive}
                  className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-black px-4 py-2.5 rounded-2xl text-xs flex items-center gap-2 cursor-pointer shrink-0 transition"
                >
                  <TrendingUp className="w-4 h-4" aria-hidden="true" />
                  <span>{st.checkPredictiveBtn}</span>
                </button>
              </div>

              {/* Continuous Crop-Health Save Banner / Manual Save Fallback */}
              {isAuthenticated && (
                <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl px-4 py-3 text-xs">
                  {checkInSavedMsg ? (
                    <span className="font-bold text-emerald-800 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
                      {checkInSavedMsg}
                    </span>
                  ) : (
                    <span className="font-semibold text-[#475569]">
                      Save this scan to track severity recovery and schedule follow-up check-ins.
                    </span>
                  )}
                  {!checkInSavedMsg && (
                    <button
                      type="button"
                      disabled={savingCheckIn}
                      onClick={async () => {
                        const thumb = await createThumbnailDataUrl(imagePreview || imageBase64);
                        await saveScanToCropHealth(diagnosis, thumb, followUpMonitor);
                      }}
                      className="btn-primary !py-2 !px-3.5 rounded-xl text-xs font-black cursor-pointer disabled:opacity-50"
                    >
                      {savingCheckIn ? 'Saving...' : 'Save to Crop Health Timeline'}
                    </button>
                  )}
                </div>
              )}

              {/* AI Follow-Up Progression & Treatment Effectiveness Assessment */}
              {diagnosis.progressionAssessment && (
                <div
                  className={`rounded-2xl border p-4 space-y-2 ${
                    String(diagnosis.progressionAssessment.trend).toUpperCase() === 'IMPROVING'
                      ? 'bg-emerald-50/80 border-emerald-300'
                      : String(diagnosis.progressionAssessment.trend).toUpperCase() === 'WORSENING'
                      ? 'bg-rose-50/80 border-rose-300'
                      : 'bg-amber-50/80 border-amber-300'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-black text-[#101828] flex items-center gap-1.5">
                      {String(diagnosis.progressionAssessment.trend).toUpperCase() === 'IMPROVING' ? (
                        <TrendingDown className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
                      ) : String(diagnosis.progressionAssessment.trend).toUpperCase() === 'WORSENING' ? (
                        <TrendingUp className="w-4 h-4 text-rose-600" aria-hidden="true" />
                      ) : (
                        <Minus className="w-4 h-4 text-amber-700" aria-hidden="true" />
                      )}
                      <span>Disease Progression vs Previous Scan</span>
                    </span>
                    <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-white border border-slate-300 text-[#101828]">
                      {diagnosis.progressionAssessment.trend} ({Number(diagnosis.progressionAssessment.deltaScore || 0) > 0 ? `+${diagnosis.progressionAssessment.deltaScore}` : diagnosis.progressionAssessment.deltaScore || 0}%) • Next scan in {diagnosis.progressionAssessment.nextCheckInDays || 3}d
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#101828]">
                    {diagnosis.progressionAssessment.assessmentSummary}
                  </p>
                  <p className="text-xs text-[#334155]">
                    <strong>Treatment Effectiveness:</strong> {diagnosis.progressionAssessment.treatmentEffectiveness}
                  </p>
                </div>
              )}

              {/* Advanced Severity & Microclimate Spread Risk Bars */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#F8FAFC] border border-[#E2E8F0] p-4 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-black text-[#101828] flex items-center gap-1.5">
                      <Gauge className="w-4 h-4 text-[#16A34A]" aria-hidden="true" /> {st.severityTitle}
                    </span>
                    <span className={`font-black px-2.5 py-0.5 rounded-full border text-[10px] ${getRiskColor(diagnosis.severityLevel).badge}`}>
                      {st.severityLevels[String(diagnosis.severityLevel || 'MODERATE').toUpperCase()] || diagnosis.severityLevel || 'MODERATE'} ({Number(diagnosis.severityScore ?? 55)}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${getRiskColor(diagnosis.severityLevel).bar}`}
                      style={{ width: `${Math.min(100, Math.max(8, Number(diagnosis.severityScore ?? 55)))}%` }}
                    />
                  </div>
                </div>

                <div className="bg-[#F8FAFC] border border-[#E2E8F0] p-4 rounded-2xl space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-black text-[#101828] flex items-center gap-1.5">
                      <CloudSun className="w-4 h-4 text-blue-600" aria-hidden="true" /> {st.spreadRiskTitle}
                    </span>
                    <span className={`font-black px-2.5 py-0.5 rounded-full border text-[10px] ${getRiskColor(diagnosis.spreadRisk).badge}`}>
                      {st.riskLevels[String(diagnosis.spreadRisk || 'MEDIUM').toUpperCase()] || diagnosis.spreadRisk || 'MEDIUM'}
                    </span>
                  </div>
                  {diagnosis.spreadReason && (
                    <p className="text-xs text-[#475569] leading-relaxed">{diagnosis.spreadReason}</p>
                  )}
                </div>
              </div>

              {/* Symptoms & Prevention */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-rose-50/70 p-4 rounded-2xl border border-rose-200/80 space-y-2">
                  <h3 className="font-black text-xs text-rose-900 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" /> {st.symptomsTitle}
                  </h3>
                  <ul className="space-y-1 text-xs text-rose-800">
                    {Array.isArray(diagnosis.symptoms)
                      ? diagnosis.symptoms.map((sym: string, i: number) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="text-rose-500 font-bold">•</span>
                            <span>{sym}</span>
                          </li>
                        ))
                      : <li>{diagnosis.symptoms}</li>}
                  </ul>
                </div>

                <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200/80 space-y-2">
                  <h3 className="font-black text-xs text-emerald-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" /> {st.preventionTitle}
                  </h3>
                  <ul className="space-y-1 text-xs text-emerald-800">
                    {Array.isArray(diagnosis.prevention)
                      ? diagnosis.prevention.map((prev: string, i: number) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="text-[#16A34A] font-bold">•</span>
                            <span>{prev}</span>
                          </li>
                        ))
                      : <li>{diagnosis.prevention}</li>}
                  </ul>
                </div>
              </div>

              {/* Chemical & Organic Treatment */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {diagnosis.chemicalTreatment && (
                  <div className="bg-blue-50/80 p-4 rounded-2xl border border-blue-200 space-y-1.5">
                    <h3 className="font-black text-xs text-blue-900 flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" /> {st.chemicalTitle}
                    </h3>
                    <p className="text-xs text-blue-800 leading-relaxed font-medium">{diagnosis.chemicalTreatment}</p>
                  </div>
                )}

                {diagnosis.organicTreatment && (
                  <div className="bg-emerald-50/80 p-4 rounded-2xl border border-emerald-200 space-y-1.5">
                    <h3 className="font-black text-xs text-emerald-900 flex items-center gap-1.5">
                      <Leaf className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" /> {st.organicTitle}
                    </h3>
                    <p className="text-xs text-emerald-800 leading-relaxed font-medium">{diagnosis.organicTreatment}</p>
                  </div>
                )}
              </div>

              {/* Differential Diagnosis & Nutrient Lookalike Check */}
              {(Array.isArray(diagnosis.differentialDiagnoses) || diagnosis.nutritionDeficiencyCheck) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Array.isArray(diagnosis.differentialDiagnoses) && diagnosis.differentialDiagnoses.length > 0 && (
                    <div className="bg-purple-50/70 border border-purple-200 p-4 rounded-2xl space-y-2">
                      <h3 className="font-black text-xs text-purple-950 flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 text-purple-600" aria-hidden="true" /> {st.differentialTitle}
                      </h3>
                      <ul className="space-y-1 text-xs text-purple-900">
                        {diagnosis.differentialDiagnoses.map((d: string, i: number) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="font-bold">•</span>
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {diagnosis.nutritionDeficiencyCheck && (
                    <div className="bg-amber-50/70 border border-amber-200 p-4 rounded-2xl space-y-1.5">
                      <h3 className="font-black text-xs text-amber-950 flex items-center gap-1.5">
                        <Info className="w-4 h-4 text-amber-700" aria-hidden="true" /> {st.nutritionTitle}
                      </h3>
                      <p className="text-xs text-amber-900 leading-relaxed">{diagnosis.nutritionDeficiencyCheck}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Day-by-Day Recovery Action Plan */}
              {Array.isArray(diagnosis.treatmentTimeline) && diagnosis.treatmentTimeline.length > 0 && (
                <div className="bg-[#F8FAFC] border border-[#CBD5E1] p-4 rounded-2xl space-y-3">
                  <h3 className="font-black text-xs text-[#101828] flex items-center gap-1.5">
                    <CalendarClock className="w-4 h-4 text-[#16A34A]" aria-hidden="true" /> {st.timelineTitle}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {diagnosis.treatmentTimeline.map((step: any, idx: number) => (
                      <div key={idx} className="bg-white border border-[#E2E8F0] rounded-xl p-3 space-y-1">
                        <span className="text-[11px] font-black text-[#16A34A] block">{step.day}</span>
                        <p className="text-xs text-[#334155] leading-relaxed">{step.action}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {diagnosis.recommendedAction && (
                <div className="bg-[#F8FAFC] border border-[#CBD5E1] p-4 rounded-2xl space-y-1 text-xs text-[#101828]">
                  <span className="font-black text-[#101828] flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" /> {st.actionTitle}
                  </span>
                  <p className="text-[#475569] leading-relaxed">{diagnosis.recommendedAction}</p>
                </div>
              )}

              {/* Recommended Treatment Products & Connected Agri-Shops */}
              <div className="bg-emerald-950 text-white p-6 rounded-3xl space-y-5 border border-emerald-700/50 shadow-lg">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="font-black text-sm sm:text-base flex items-center gap-2 text-white">
                      <Store className="w-5 h-5 text-amber-400" aria-hidden="true" />
                      <span>{st.recProductsTitle}</span>
                    </h3>
                    <p className="text-xs text-emerald-100/80">{st.recProductsSubtitle}</p>
                  </div>

                  <Link
                    to="/fertilizers"
                    className="bg-amber-400 hover:bg-amber-300 text-gray-950 font-black px-4 py-3 rounded-2xl text-xs shadow-md transition inline-flex items-center justify-center gap-2 shrink-0"
                  >
                    <TestTube className="w-4 h-4" aria-hidden="true" />
                    <span>🧪 {st.openFertilizersBtn}</span>
                  </Link>
                </div>

                {Array.isArray(diagnosis.recommendedProducts) && diagnosis.recommendedProducts.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {diagnosis.recommendedProducts.map((rec: any, idx: number) => {
                      const isSending = requestingProductName === rec.name;
                      return (
                        <div key={idx} className="bg-emerald-900/60 border border-emerald-700/60 rounded-2xl p-4 flex flex-col justify-between gap-3">
                          <div className="space-y-1.5">
                            <span className="text-[10px] font-black uppercase bg-emerald-800 text-emerald-200 px-2.5 py-0.5 rounded-full inline-block">
                              {rec.category || 'PESTICIDE'}
                            </span>
                            <h4 className="text-xs sm:text-sm font-black text-white leading-snug">{rec.name}</h4>
                            {rec.activeIngredient && (
                              <p className="text-[11px] text-emerald-200/90 font-medium">{rec.activeIngredient}</p>
                            )}
                            {rec.dosage && (
                              <p className="text-[11px] text-amber-300 font-bold">
                                {st.dosageLabel}: {rec.dosage}
                              </p>
                            )}
                            {rec.purpose && (
                              <p className="text-[11px] text-emerald-100/75 leading-relaxed">{rec.purpose}</p>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRequestProductFromAgriShop(rec)}
                            disabled={isSending}
                            className="w-full bg-[#16A34A] hover:bg-emerald-500 text-white font-black py-2.5 px-3 rounded-xl text-xs transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            <Store className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{isSending ? st.requestingAgriShopBtn : st.requestAgriShopBtn}</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {matchedCatalogProducts.length > 0 && (
                  <div className="space-y-2.5 pt-2 border-t border-emerald-800/80">
                    <span className="text-xs font-black text-emerald-200 block">{st.agriShopCatalogTitle}:</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {matchedCatalogProducts.map((item) => {
                        const isAdded = addedProductIds.includes(item._id);
                        return (
                          <div
                            key={item._id}
                            className="bg-emerald-900/50 border border-emerald-700/60 rounded-2xl p-3.5 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0 space-y-0.5">
                              <span className="text-[10px] font-bold text-amber-300 uppercase block">{item.brand}</span>
                              <p className="text-xs font-black text-white truncate">{item.name}</p>
                              <p className="text-xs font-bold text-emerald-300">
                                ₹{item.price} <span className="text-emerald-200/70 font-normal">/ {item.packSize}</span>
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleAddCatalogProductToCart(item)}
                              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer transition ${
                                isAdded
                                  ? 'bg-emerald-500 text-white'
                                  : 'bg-white text-emerald-950 hover:bg-emerald-100'
                              }`}
                            >
                              {isAdded ? (
                                <>
                                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>{st.addedToCartBtn}</span>
                                </>
                              ) : (
                                <>
                                  <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>{st.addToCartBtn}</span>
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Expert Help Dispatch */}
              <div className="bg-[#101828] text-white p-6 rounded-3xl space-y-3">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="w-5 h-5 text-amber-400" aria-hidden="true" />
                  <h3 className="font-extrabold text-sm">{st.expertTitle}</h3>
                </div>
                <p className="text-xs text-[#94A3B8] leading-relaxed">{st.expertDesc}</p>
                <button
                  type="button"
                  onClick={handleRequestExpertHelp}
                  disabled={creatingExpertReq}
                  className="w-full bg-amber-400 hover:bg-amber-500 text-gray-950 font-black py-3.5 rounded-2xl text-xs shadow-md transition flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Wrench className="w-4 h-4" aria-hidden="true" />
                  <span>{creatingExpertReq ? st.expertSubmitting : st.expertBtn}</span>
                </button>
              </div>
            </div>
          )}

          {/* Continuous Crop-Health Monitoring & Disease Progression Tracker */}
          <CropHealthMonitorPanel
            monitors={monitors}
            summary={healthSummary}
            loading={loadingMonitors}
            isAuthenticated={isAuthenticated}
            activeFollowUpId={followUpMonitor?._id || null}
            onStartFollowUp={handleStartFollowUp}
            onResolveMonitor={handleResolveMonitor}
            onDeleteMonitor={handleDeleteMonitor}
          />
        </div>
      </div>

      {/* TAB 2: PREDICTIVE ANALYTICS & FORECASTS */}
      <div role="tabpanel" aria-labelledby="tab-predictive" hidden={activeTab !== 'predictive'}>
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-6 sm:p-8 space-y-5">
            <div className="space-y-1">
              <h2 className="text-lg sm:text-xl font-black text-[#101828] flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600" aria-hidden="true" />
                <span>{st.predIntroTitle}</span>
              </h2>
              <p className="text-xs text-[#64748B]">{st.predIntroDesc}</p>
            </div>

            <form noValidate onSubmit={handleRunPredictiveAnalytics} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="pred-crop" className="block text-xs font-bold text-[#101828] mb-1">
                    {st.cropLabel}
                  </label>
                  <div className="relative">
                    <input
                      id="pred-crop"
                      type="text"
                      list="crop-list"
                      value={predCrop}
                      onChange={(e) => setPredCrop(e.target.value)}
                      className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-2xl pl-4 pr-12 py-3 text-xs font-bold text-[#101828] focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {renderVoiceMicButton('predCrop', predCrop, 'replace', st.voiceCropAria)}
                  </div>
                </div>

                <div>
                  <label htmlFor="pred-state" className="block text-xs font-bold text-[#101828] mb-1">
                    {st.predStateLabel}
                  </label>
                  <select
                    id="pred-state"
                    value={predState}
                    onChange={(e) => {
                      const stVal = e.target.value;
                      setPredState(stVal);
                      const dists = getDistrictsForState(stVal);
                      if (dists.length > 0) setPredDistrict(dists[0]);
                    }}
                    className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-2xl px-4 py-3 text-xs font-bold text-[#101828] focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {allStates.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="pred-district" className="block text-xs font-bold text-[#101828] mb-1">
                    {st.predDistrictLabel}
                  </label>
                  <select
                    id="pred-district"
                    value={predDistrict}
                    onChange={(e) => setPredDistrict(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-2xl px-4 py-3 text-xs font-bold text-[#101828] focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {!predDistricts.includes(predDistrict) && (
                      <option value={predDistrict}>{predDistrict}</option>
                    )}
                    {predDistricts.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="pred-stage" className="block text-xs font-bold text-[#101828] mb-1">
                    {st.growthStageLabel}
                  </label>
                  <select
                    id="pred-stage"
                    value={predStage}
                    onChange={(e) => setPredStage(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-2xl px-4 py-3 text-xs font-bold text-[#101828] focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {GROWTH_STAGES.map((gs) => (
                      <option key={gs} value={gs}>{gs}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="pred-moisture" className="block text-xs font-bold text-[#101828] mb-1">
                    {st.predMoistureLabel}
                  </label>
                  <select
                    id="pred-moisture"
                    value={predMoisture}
                    onChange={(e) => setPredMoisture(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-2xl px-4 py-3 text-xs font-bold text-[#101828] focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Dry">Dry</option>
                    <option value="Adequate">Adequate</option>
                    <option value="Wet / Waterlogged">Wet / Waterlogged</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="pred-land" className="block text-xs font-bold text-[#101828] mb-1">
                    {st.predLandLabel}
                  </label>
                  <input
                    id="pred-land"
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={predLandArea}
                    onChange={(e) => setPredLandArea(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-2xl px-4 py-3 text-xs font-bold text-[#101828] focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {renderVoiceStatusBanner(['predCrop'])}

              {predError && (
                <div role="alert" className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-xs font-bold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                  <span>{predError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={predLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl text-sm font-black shadow-lg cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 transition"
              >
                <TrendingUp className={`w-4 h-4 ${predLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>{predLoading ? st.runningPredBtn : st.runPredBtn}</span>
              </button>
            </form>
          </div>

          {predData?.analytics && (
            <div aria-live="polite" className="space-y-6">
              {/* Live Telemetry & Overall Risk Score Header */}
              <div className="bg-[#101828] text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-[#94A3B8] uppercase">{st.liveTelemetryTitle}</span>
                    <p className="text-sm sm:text-base font-bold text-white">
                      {predData.analytics.weatherTelemetrySummary}
                    </p>
                  </div>
                  <div className="bg-[#1E293B] border border-[#334155] rounded-2xl px-4 py-3 shrink-0 text-center">
                    <span className="text-[11px] text-[#94A3B8] block">{st.overallRiskTitle}</span>
                    <span className="text-2xl font-black text-amber-400">
                      {predData.analytics.overallRiskScore}%
                    </span>
                    <span className="text-[10px] font-black uppercase block text-white">
                      {st.riskLevels[String(predData.analytics.overallRiskLevel || 'MEDIUM').toUpperCase()] || predData.analytics.overallRiskLevel}
                    </span>
                  </div>
                </div>

                {predData.telemetry?.weather && (
                  <div className="flex flex-wrap gap-3 text-xs text-slate-200 pt-2 border-t border-[#1E293B]">
                    <span className="bg-[#1E293B] px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                      <CloudSun className="w-4 h-4 text-amber-400" aria-hidden="true" />
                      {predData.telemetry.weather.temp}°C • {predData.telemetry.weather.condition}
                    </span>
                    <span className="bg-[#1E293B] px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                      <Droplets className="w-4 h-4 text-blue-400" aria-hidden="true" />
                      {predData.telemetry.weather.humidity}
                    </span>
                    <span className="bg-[#1E293B] px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                      <Wind className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                      {predData.telemetry.weather.windSpeed}
                    </span>
                  </div>
                )}
              </div>

              {/* 7-14 Day Disease Outbreak Forecast */}
              <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-6 space-y-4">
                <h3 className="text-base font-black text-[#101828] flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-rose-600" aria-hidden="true" />
                  <span>{st.outbreakTitle}</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(predData.analytics.diseaseOutbreakForecast || []).map((risk: any, idx: number) => {
                    const colors = getRiskColor(risk.riskLevel);
                    return (
                      <div key={idx} className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-black text-[#101828]">{risk.name}</h4>
                          <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border shrink-0 ${colors.badge}`}>
                            {risk.riskScore}% • {st.riskLevels[String(risk.riskLevel).toUpperCase()] || risk.riskLevel}
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${colors.bar}`} style={{ width: `${Math.min(100, Math.max(8, Number(risk.riskScore || 50)))}%` }} />
                        </div>
                        <p className="text-[11px] font-bold text-[#64748B]">
                          {st.peakWindowLabel}: {risk.peakWindow}
                        </p>
                        <p className="text-xs text-[#334155]">{risk.triggerCondition}</p>
                        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-xs text-emerald-900 font-semibold">
                          {risk.preventiveAction}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Yield & Mandi Forecast Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {predData.analytics.yieldForecast && (
                  <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-6 space-y-3">
                    <h3 className="text-sm font-black text-[#101828] flex items-center gap-2">
                      <Sprout className="w-5 h-5 text-[#16A34A]" aria-hidden="true" />
                      <span>{st.yieldTitle}</span>
                    </h3>
                    <div className="text-2xl font-black text-[#15803D]">
                      {predData.analytics.yieldForecast.estimatedYieldPerAcre}
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-lg font-bold">
                        {st.harvestWindowLabel}: {predData.analytics.yieldForecast.expectedHarvestWindow}
                      </span>
                      <span className={`px-2.5 py-1 rounded-lg border font-bold ${getRiskColor(predData.analytics.yieldForecast.weatherStressLevel).badge}`}>
                        {st.stressLabel}: {st.riskLevels[String(predData.analytics.yieldForecast.weatherStressLevel).toUpperCase()] || predData.analytics.yieldForecast.weatherStressLevel}
                      </span>
                    </div>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      {predData.analytics.yieldForecast.summary}
                    </p>
                  </div>
                )}

                {predData.analytics.marketPriceForecast && (
                  <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-6 space-y-3">
                    <h3 className="text-sm font-black text-[#101828] flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-amber-600" aria-hidden="true" />
                      <span>{st.mandiForecastTitle}</span>
                    </h3>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xl font-black text-[#101828]">
                        {predData.analytics.marketPriceForecast.currentModalPrice}
                      </span>
                      <span className="text-[11px] font-black bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-0.5 rounded-full">
                        {st.trendLabels[String(predData.analytics.marketPriceForecast.priceTrend).toUpperCase()] || predData.analytics.marketPriceForecast.priceTrend}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-blue-800 bg-blue-50 border border-blue-200 p-3 rounded-xl">
                      {predData.analytics.marketPriceForecast.predicted7DayOutlook}
                    </p>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      {predData.analytics.marketPriceForecast.sellingAdvice}
                    </p>
                  </div>
                )}
              </div>

              {/* Spraying Window & 7-Day Field Checklist */}
              {predData.analytics.sprayingAndIrrigationPlan && (
                <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-black text-[#101828] flex items-center gap-2">
                      <Wind className="w-5 h-5 text-blue-600" aria-hidden="true" />
                      <span>{st.sprayPlanTitle}</span>
                    </h3>
                    <span
                      className={`text-xs font-black px-3 py-1 rounded-full border ${
                        predData.analytics.sprayingAndIrrigationPlan.canSprayNow
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : 'bg-rose-100 text-rose-800 border-rose-300'
                      }`}
                    >
                      {predData.analytics.sprayingAndIrrigationPlan.canSprayNow
                        ? st.safeSprayBadge
                        : st.avoidSprayBadge}
                    </span>
                  </div>

                  <p className="text-xs text-[#334155]">
                    {predData.analytics.sprayingAndIrrigationPlan.sprayWindowReason}
                  </p>

                  <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-3.5 text-xs text-blue-950">
                    <strong>{st.irrigationLabel}:</strong> {predData.analytics.sprayingAndIrrigationPlan.irrigationAdvice}
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-black text-[#101828] block">{st.checklistTitle}</span>
                    <ul className="space-y-1 text-xs text-[#334155]">
                      {(predData.analytics.sprayingAndIrrigationPlan.next7DaysChecklist || []).map((item: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Native <dialog> Live Leaf Camera Modal */}
      <dialog
        ref={cameraDialogRef}
        aria-labelledby="leaf-camera-title"
        onClose={stopCameraStream}
        onPointerDown={(e) => {
          pointerDownOutsideRef.current = isPointerOutsideDialog(e);
        }}
        onPointerUp={(e) => {
          if (pointerDownOutsideRef.current && isPointerOutsideDialog(e)) closeCameraDialog();
          pointerDownOutsideRef.current = false;
        }}
        className="rounded-3xl bg-[#0B1220] text-white border border-[#334155] p-5 sm:p-6 max-w-lg w-[calc(100%-2rem)] shadow-2xl"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h1 id="leaf-camera-title" className="text-lg font-black text-white flex items-center gap-2">
              <Camera className="w-5 h-5 text-[#22C55E]" aria-hidden="true" />
              <span>{st.modalTitle}</span>
            </h1>
            <button
              type="button"
              onClick={closeCameraDialog}
              aria-label={st.closeCameraAria}
              className="p-2 rounded-full bg-[#1E293B] hover:bg-[#334155] text-white cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <p className="text-xs text-[#94A3B8]">{st.modalDesc}</p>
          <div className="relative rounded-2xl overflow-hidden bg-black aspect-video border border-[#334155]">
            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
          </div>
          <canvas ref={canvasRef} className="hidden" />
          {cameraError && (
            <div role="alert" className="text-xs font-bold text-rose-200 bg-rose-950/70 border border-rose-500/50 px-3 py-2.5 rounded-xl">
              {cameraError}
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              autoFocus
              onClick={handleCaptureLeaf}
              disabled={Boolean(cameraError)}
              className="flex-1 btn-primary !py-3.5 rounded-2xl text-xs sm:text-sm font-black cursor-pointer disabled:opacity-40"
            >
              {st.captureBtn}
            </button>
            <button
              type="button"
              onClick={closeCameraDialog}
              className="bg-[#1E293B] hover:bg-[#334155] text-white font-bold px-5 py-3.5 rounded-2xl text-xs cursor-pointer"
            >
              {st.cancelBtn}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
};

export default DiseaseDetection;
