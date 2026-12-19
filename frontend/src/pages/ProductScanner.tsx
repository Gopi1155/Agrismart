import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLanguage, applyGoogleTranslation } from '../context/LanguageContext';
import { useLoginPrompt } from '../context/LoginPromptContext';
import { getAuthHeaders } from '../utils/authFetch';
import { Product } from '../types';
import BackButton from '../components/BackButton';
import {
  Camera,
  ScanLine,
  Upload,
  Search,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  Sprout,
  FlaskConical,
  IndianRupee,
  ShoppingCart,
  Check,
  X,
  Info,
  PackageCheck
} from 'lucide-react';

interface ScannedProductDetails {
  isAgroProduct?: boolean;
  detectedObject?: string;
  productName: string;
  brand?: string;
  category?: string;
  npkOrActiveIngredient?: string;
  compositionDetails?: string;
  detectedBarcodeOrBatch?: string;
  description?: string;
  suitableCrops?: string[];
  recommendedDosage?: string;
  bestApplicationStage?: string;
  estimatedMarketPrice?: string;
  safetyAndPrecautions?: string[];
  compatibilityNotes?: string;
  authenticityCheckTips?: string[];
  source?: string;
}

const POPULAR_FERTILIZERS = [
  'Neem Coated Urea (46% N)',
  'DAP 18-46-0',
  'MOP Potash (0-0-60)',
  'NPK 19-19-19 Water Soluble',
  'IFFCO Nano Urea Liquid',
  'Zinc Sulphate (33% Zn)',
  'Imidacloprid 17.8% SL'
];

const ProductScanner: React.FC = () => {
  const { language, t } = useLanguage();
  const { requireLogin } = useLoginPrompt();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  const [query, setQuery] = useState('');
  const [barcode, setBarcode] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState('image/jpeg');

  const [scanning, setScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [notAgroInfo, setNotAgroInfo] = useState<{ detectedObject?: string; message?: string } | null>(null);
  const [scannedProduct, setScannedProduct] = useState<ScannedProductDetails | null>(null);
  const [matchedCatalog, setMatchedCatalog] = useState<Product[]>([]);
  const [addedCartIds, setAddedCartIds] = useState<string[]>([]);

  // Live Camera Native <dialog> State
  const cameraDialogRef = useRef<HTMLDialogElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const pointerDownOutsideRef = useRef(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [liveBarcodeStatus, setLiveBarcodeStatus] = useState('');

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const closeCameraDialog = () => {
    stopCameraStream();
    setCameraOpen(false);
    setLiveBarcodeStatus('');
    if (cameraDialogRef.current?.open) {
      cameraDialogRef.current.close();
    }
  };

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  useEffect(() => {
    if (!language || language === 'en') return;
    if (!scannedProduct && !notAgroInfo && !errorMsg) return;
    const timer = setTimeout(() => {
      applyGoogleTranslation(language, true);
    }, 150);
    return () => clearTimeout(timer);
  }, [scannedProduct, notAgroInfo, errorMsg, language]);

  // Live barcode detection loop while camera modal is open (when browser supports BarcodeDetector)
  useEffect(() => {
    if (!cameraOpen) return;
    const win = window as any;
    if (!('BarcodeDetector' in win)) return;

    let cancelled = false;
    let detector: any = null;
    try {
      detector = new win.BarcodeDetector({
        formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'qr_code']
      });
    } catch {
      return;
    }

    const tick = async () => {
      if (cancelled || !videoRef.current || videoRef.current.readyState < 2) {
        if (!cancelled) setTimeout(tick, 450);
        return;
      }
      try {
        const codes = await detector.detect(videoRef.current);
        if (codes && codes.length > 0 && codes[0].rawValue) {
          const detectedVal = String(codes[0].rawValue).trim();
          setBarcode(detectedVal);
          setLiveBarcodeStatus(`Detected code: ${detectedVal}`);
          // Also capture current video frame so Gemini can inspect the package alongside the barcode
          const captured = captureFrameDataUrl();
          closeCameraDialog();
          await runProductScan({
            overrideBarcode: detectedVal,
            overrideImage: captured
          });
          return;
        }
      } catch {
        // Ignore single-frame detection errors
      }
      if (!cancelled) setTimeout(tick, 450);
    };

    const timer = setTimeout(tick, 600);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [cameraOpen]);

  const openCameraScanner = async () => {
    if (!requireLogin('scan a fertilizer or product label', 'FARMER')) return;

    setCameraError(null);
    setLiveBarcodeStatus('');
    const dialog = cameraDialogRef.current;
    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }
    setCameraOpen(true);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Live camera streaming is not supported in this browser. Please use "Upload / Take Photo" below.');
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
      setCameraError(
        err?.name === 'NotAllowedError'
          ? 'Camera permission was blocked. Allow camera access or use "Upload / Take Photo" below.'
          : 'Could not start live camera. Please use "Upload / Take Photo" below.'
      );
    }
  };

  const captureFrameDataUrl = (): string | null => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !video.videoWidth || !video.videoHeight) return null;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.88);
  };

  const handleCaptureFromCamera = async () => {
    const dataUrl = captureFrameDataUrl();
    if (!dataUrl) {
      setCameraError('Camera frame is not ready yet. Please wait a second or upload a photo.');
      return;
    }
    setMimeType('image/jpeg');
    setImagePreview(dataUrl);
    setImageBase64(dataUrl);
    closeCameraDialog();
    await runProductScan({ overrideImage: dataUrl });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const type = file.type || 'image/jpeg';
    setMimeType(type);
    setImagePreview(URL.createObjectURL(file));
    setNotAgroInfo(null);
    setScannedProduct(null);
    setErrorMsg(null);

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setImageBase64(result);
    };
    reader.readAsDataURL(file);
  };

  const clearInputs = () => {
    setImagePreview(null);
    setImageBase64(null);
    setBarcode('');
    setQuery('');
    setNotAgroInfo(null);
    setScannedProduct(null);
    setMatchedCatalog([]);
    setErrorMsg(null);
  };

  const runProductScan = async ({
    overrideQuery,
    overrideBarcode,
    overrideImage
  }: {
    overrideQuery?: string;
    overrideBarcode?: string;
    overrideImage?: string | null;
  } = {}) => {
    if (!requireLogin('scan fertilizer or agro-product details', 'FARMER')) return;

    const finalQuery = (overrideQuery !== undefined ? overrideQuery : query).trim();
    const finalBarcode = (overrideBarcode !== undefined ? overrideBarcode : barcode).trim();
    const finalImage = overrideImage !== undefined ? overrideImage : imageBase64;

    if (!finalImage && !finalQuery && !finalBarcode) {
      setErrorMsg('Please open the camera, upload a product photo, or enter a fertilizer name / barcode.');
      return;
    }

    setScanning(true);
    setErrorMsg(null);
    setNotAgroInfo(null);

    try {
      const res = await fetch('/api/ai/scan-product', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          query: finalQuery,
          barcode: finalBarcode,
          imageBase64: finalImage,
          mimeType,
          language
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Unable to scan product right now.');
      }

      if (data.isAgroProduct === false) {
        setScannedProduct(null);
        setMatchedCatalog([]);
        setNotAgroInfo({
          detectedObject: data.detectedObject || 'Non-agricultural item',
          message:
            data.message ||
            'The captured image does not appear to be a fertilizer, pesticide, or seed product.'
        });
      } else if (data.product) {
        setNotAgroInfo(null);
        setScannedProduct(data.product);
        setMatchedCatalog(Array.isArray(data.matchedCatalogProducts) ? data.matchedCatalogProducts : []);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to connect to AgriSmart Product Scanner.');
    } finally {
      setScanning(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await runProductScan();
  };

  const handleQuickExample = async (sampleName: string) => {
    setQuery(sampleName);
    setImagePreview(null);
    setImageBase64(null);
    await runProductScan({ overrideQuery: sampleName, overrideImage: null });
  };

  const handleAddMatchedToCart = (prod: Product) => {
    if (!requireLogin('add scanned product to request cart', 'FARMER')) return;
    addToCart(prod, 1);
    setAddedCartIds((prev) => [...prev, prod._id]);
    setTimeout(() => {
      setAddedCartIds((prev) => prev.filter((id) => id !== prod._id));
    }, 2000);
  };

  const isPointerOutsideDialog = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = cameraDialogRef.current;
    if (!dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <BackButton />

      {/* Header Banner */}
      <div className="bg-[#101828] text-white p-6 sm:p-8 rounded-3xl shadow-xl relative overflow-hidden border border-[#1E293B]">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-[#16A34A] text-white uppercase tracking-wider shadow-sm">
            <ScanLine className="w-3.5 h-3.5" aria-hidden="true" /> Smart Fertilizer &amp; Input Verification
          </span>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white flex items-center gap-2">
            <span>📷 {t('product_scanner')}</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] font-medium max-w-2xl">
            Before buying any fertilizer, pesticide, or seed pack, scan its bag label or barcode to instantly inspect NPK formula, dosage per acre, suitable crops, genuine MRP, and safety tips.
          </p>
        </div>
      </div>

      {/* Scanner Controls Card */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-6 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={openCameraScanner}
            className="btn-primary !py-4 rounded-2xl text-xs sm:text-sm font-black shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <Camera className="w-5 h-5" aria-hidden="true" />
            <span>Open Live Camera Scanner</span>
          </button>

          <label className="bg-[#F8FAFC] hover:bg-emerald-50 text-[#101828] border-2 border-dashed border-[#16A34A]/50 hover:border-[#16A34A] rounded-2xl py-4 px-4 text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer transition">
            <Upload className="w-5 h-5 text-[#16A34A]" aria-hidden="true" />
            <span>{imagePreview ? 'Change Product Photo' : 'Upload / Capture Bag Photo'}</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        </div>

        {imagePreview && (
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src={imagePreview}
                alt="Scanned fertilizer or product packaging preview"
                className="w-24 h-24 rounded-2xl object-cover border-2 border-[#16A34A] shadow-sm"
              />
              <div className="space-y-1 text-left">
                <span className="text-xs font-black text-[#101828] block">
                  Product Packaging Ready to Scan
                </span>
                <p className="text-[11px] text-[#64748B]">
                  Click &ldquo;Scan &amp; Show Product Details&rdquo; below to extract NPK nutrients, dosage &amp; authenticity info.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={clearInputs}
              className="text-xs font-bold text-rose-600 hover:text-rose-700 bg-rose-50 px-3 py-2 rounded-xl border border-rose-200 flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        )}

        <form noValidate onSubmit={handleFormSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="product-scan-query" className="block text-xs font-bold text-[#101828] mb-1">
                Fertilizer / Agro-Product Name (Optional with Photo)
              </label>
              <p id="product-scan-query-hint" className="text-[11px] text-[#64748B] mb-1.5">
                Type bag name if photo is blurry (e.g. DAP 18-46-0, Urea, NPK 19-19-19)
              </p>
              <div className="relative">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5" aria-hidden="true" />
                <input
                  id="product-scan-query"
                  type="text"
                  aria-describedby="product-scan-query-hint"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. IFFCO Nano Urea, DAP, MOP..."
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-2xl pl-10 pr-4 py-3 text-xs font-bold text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#16A34A]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="product-scan-barcode" className="block text-xs font-bold text-[#101828] mb-1">
                Barcode / QR / Batch Number (Optional)
              </label>
              <p id="product-scan-barcode-hint" className="text-[11px] text-[#64748B] mb-1.5">
                Auto-filled by live camera barcode scanner or entered manually
              </p>
              <input
                id="product-scan-barcode"
                type="text"
                aria-describedby="product-scan-barcode-hint"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                placeholder="e.g. 8901234567890 or FCO batch code"
                className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-2xl px-4 py-3 text-xs font-bold text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#16A34A]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={scanning}
            className="w-full btn-primary !py-4 rounded-2xl text-sm font-black shadow-lg cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Sparkles className={`w-4 h-4 text-amber-300 ${scanning ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{scanning ? 'Analyzing Product Label...' : 'Scan & Show Product Details'}</span>
          </button>
        </form>

        {/* Quick Popular Fertilizer Buttons */}
        <div className="pt-2 border-t border-[#E2E8F0] space-y-2">
          <span className="text-[11px] font-extrabold text-[#64748B] uppercase tracking-wider block">
            Quick Check Common Fertilizers &amp; Inputs:
          </span>
          <div className="flex flex-wrap gap-2">
            {POPULAR_FERTILIZERS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => handleQuickExample(item)}
                className="text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-[#15803D] border border-emerald-200 px-3 py-1.5 rounded-xl transition cursor-pointer"
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-xs font-bold flex items-center gap-2"
          >
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Non-Agricultural Image Alert */}
      {notAgroInfo && (
        <div
          role="alert"
          className="bg-white rounded-3xl border-2 border-rose-300 shadow-lg p-6 space-y-4 text-[#101828]"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[11px] font-black uppercase bg-rose-100 text-rose-800 border border-rose-200 px-3 py-1 rounded-full inline-block">
                Product Label Not Detected
              </span>
              <h2 className="text-xl font-black text-rose-950">
                Detected: {notAgroInfo.detectedObject}
              </h2>
            </div>
            <AlertTriangle className="w-8 h-8 text-rose-600 shrink-0" aria-hidden="true" />
          </div>
          <p className="text-xs sm:text-sm text-rose-900 font-medium">{notAgroInfo.message}</p>
        </div>
      )}

      {/* Scanned Product Details Card */}
      {scannedProduct && (
        <div aria-live="polite" className="bg-white rounded-3xl border border-[#E2E8F0] shadow-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-[#E2E8F0] pb-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {scannedProduct.category && (
                  <span className="text-[10px] font-black uppercase bg-emerald-100 text-[#15803D] border border-emerald-200 px-2.5 py-1 rounded-full">
                    {scannedProduct.category.replace('_', ' ')}
                  </span>
                )}
                {scannedProduct.brand && (
                  <span className="text-[10px] font-black uppercase bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-full">
                    Brand: {scannedProduct.brand}
                  </span>
                )}
                {scannedProduct.source && (
                  <span className="text-[10px] font-bold bg-slate-100 text-[#64748B] px-2.5 py-1 rounded-full">
                    {scannedProduct.source}
                  </span>
                )}
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#101828]">
                {scannedProduct.productName}
              </h2>
              {scannedProduct.description && (
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed max-w-2xl">
                  {scannedProduct.description}
                </p>
              )}
            </div>

            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-[#16A34A] flex items-center justify-center shrink-0">
              <PackageCheck className="w-7 h-7" aria-hidden="true" />
            </div>
          </div>

          {/* Core Specs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-emerald-50/80 border border-emerald-200 p-4 rounded-2xl space-y-1.5">
              <h3 className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
                <FlaskConical className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
                <span>NPK / Active Composition</span>
              </h3>
              <p className="text-sm font-black text-[#15803D]">
                {scannedProduct.npkOrActiveIngredient || 'See packaging label'}
              </p>
              {scannedProduct.compositionDetails && (
                <p className="text-xs text-emerald-900 leading-relaxed">
                  {scannedProduct.compositionDetails}
                </p>
              )}
            </div>

            <div className="bg-amber-50/80 border border-amber-200 p-4 rounded-2xl space-y-1.5">
              <h3 className="text-xs font-black text-amber-950 flex items-center gap-1.5">
                <IndianRupee className="w-4 h-4 text-amber-700" aria-hidden="true" />
                <span>Estimated MRP &amp; Label Info</span>
              </h3>
              <p className="text-sm font-black text-amber-900">
                {scannedProduct.estimatedMarketPrice || 'Verify printed MRP on bag'}
              </p>
              {scannedProduct.detectedBarcodeOrBatch && (
                <p className="text-xs text-amber-800">
                  <strong>Barcode / Batch / Pack:</strong> {scannedProduct.detectedBarcodeOrBatch}
                </p>
              )}
            </div>

            <div className="bg-blue-50/80 border border-blue-200 p-4 rounded-2xl space-y-1.5">
              <h3 className="text-xs font-black text-blue-950 flex items-center gap-1.5">
                <Sprout className="w-4 h-4 text-blue-600" aria-hidden="true" />
                <span>Recommended Dosage &amp; Application</span>
              </h3>
              <p className="text-xs text-blue-900 font-semibold leading-relaxed">
                {scannedProduct.recommendedDosage}
              </p>
              {scannedProduct.bestApplicationStage && (
                <p className="text-[11px] text-blue-800">
                  <strong>Best Stage:</strong> {scannedProduct.bestApplicationStage}
                </p>
              )}
            </div>

            <div className="bg-[#F8FAFC] border border-[#CBD5E1] p-4 rounded-2xl space-y-2">
              <h3 className="text-xs font-black text-[#101828] flex items-center gap-1.5">
                <Info className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
                <span>Suitable Crops</span>
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(scannedProduct.suitableCrops || []).map((crop) => (
                  <span
                    key={crop}
                    className="text-xs font-bold bg-white text-[#15803D] border border-emerald-200 px-2.5 py-1 rounded-lg"
                  >
                    {crop}
                  </span>
                ))}
              </div>
              {scannedProduct.compatibilityNotes && (
                <p className="text-[11px] text-[#475569] pt-1">
                  <strong>Mixing Rule:</strong> {scannedProduct.compatibilityNotes}
                </p>
              )}
            </div>
          </div>

          {/* Safety Precautions & Authenticity Check */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-rose-50/70 border border-rose-200 p-4 rounded-2xl space-y-2">
              <h3 className="text-xs font-black text-rose-950 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-600" aria-hidden="true" />
                <span>Farmer Safety &amp; Storage Precautions</span>
              </h3>
              <ul className="space-y-1 text-xs text-rose-900">
                {(scannedProduct.safetyAndPrecautions || []).map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="font-black text-rose-600">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-emerald-50/70 border border-emerald-200 p-4 rounded-2xl space-y-2">
              <h3 className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
                <span>How to Verify Original Product</span>
              </h3>
              <ul className="space-y-1 text-xs text-emerald-900">
                {(scannedProduct.authenticityCheckTips || []).map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Matched Live AgriSmart Shop Catalog Items */}
          <div className="bg-[#101828] text-white rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-black text-sm sm:text-base">
                  Buy Through AgriSmart Verified Shops
                </h3>
                <p className="text-xs text-[#94A3B8]">
                  {matchedCatalog.length > 0
                    ? `Found ${matchedCatalog.length} matching product(s) in AgriSmart District Catalog.`
                    : 'Browse all verified Fertilizers, Seeds & Pesticides available in your district.'}
                </p>
              </div>
              <Link
                to="/fertilizers"
                className="bg-amber-400 hover:bg-amber-500 text-gray-950 font-black px-4 py-2.5 rounded-xl text-xs transition inline-flex items-center justify-center shrink-0"
              >
                Open Fertilizers Store
              </Link>
            </div>

            {matchedCatalog.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {matchedCatalog.map((item) => {
                  const isAdded = addedCartIds.includes(item._id);
                  return (
                    <div
                      key={item._id}
                      className="bg-[#1E293B] border border-[#334155] rounded-2xl p-4 flex items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <span className="text-[10px] font-bold text-amber-400 uppercase block">
                          {item.brand}
                        </span>
                        <p className="text-xs font-black text-white truncate">{item.name}</p>
                        <p className="text-xs font-bold text-emerald-400">
                          ₹{item.price} <span className="text-[#94A3B8] font-normal">/ {item.packSize}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddMatchedToCart(item)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer transition ${
                          isAdded
                            ? 'bg-emerald-600 text-white'
                            : 'bg-[#16A34A] hover:bg-emerald-500 text-white'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{isAuthenticated ? 'Add' : 'Login to Buy'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Native <dialog> Live Camera Scanner Modal */}
      <dialog
        ref={cameraDialogRef}
        aria-labelledby="camera-scanner-title"
        onClose={() => {
          stopCameraStream();
          setCameraOpen(false);
        }}
        onPointerDown={(e) => {
          pointerDownOutsideRef.current = isPointerOutsideDialog(e);
        }}
        onPointerUp={(e) => {
          if (pointerDownOutsideRef.current && isPointerOutsideDialog(e)) {
            closeCameraDialog();
          }
          pointerDownOutsideRef.current = false;
        }}
        className="rounded-3xl bg-[#0B1220] text-white border border-[#334155] p-5 sm:p-6 max-w-lg w-[calc(100%-2rem)] shadow-2xl"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h1 id="camera-scanner-title" className="text-lg font-black text-white flex items-center gap-2">
              <Camera className="w-5 h-5 text-[#22C55E]" aria-hidden="true" />
              <span>Scan Fertilizer Bag or Barcode</span>
            </h1>
            <button
              type="button"
              onClick={closeCameraDialog}
              aria-label="Close live camera scanner"
              className="p-2 rounded-full bg-[#1E293B] hover:bg-[#334155] text-white cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <p className="text-xs text-[#94A3B8]">
            Point your camera at the fertilizer bag front label, NPK numbers, or barcode, then tap &ldquo;Capture &amp; Scan&rdquo;.
          </p>

          <div className="relative rounded-2xl overflow-hidden bg-black aspect-video border border-[#334155] flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-6 border-2 border-emerald-400/80 rounded-2xl shadow-[0_0_0_9999px_rgba(0,0,0,0.28)]"
            />
          </div>

          <canvas ref={canvasRef} className="hidden" />

          {liveBarcodeStatus && (
            <div role="status" className="text-xs font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-600/40 px-3 py-2 rounded-xl">
              {liveBarcodeStatus}
            </div>
          )}

          {cameraError && (
            <div role="alert" className="text-xs font-bold text-rose-200 bg-rose-950/70 border border-rose-500/50 px-3 py-2.5 rounded-xl">
              {cameraError}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              autoFocus
              onClick={handleCaptureFromCamera}
              disabled={Boolean(cameraError)}
              className="flex-1 btn-primary !py-3.5 rounded-2xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
            >
              <ScanLine className="w-4 h-4" aria-hidden="true" />
              <span>Capture &amp; Scan Product</span>
            </button>
            <button
              type="button"
              onClick={closeCameraDialog}
              className="bg-[#1E293B] hover:bg-[#334155] text-white font-bold px-5 py-3.5 rounded-2xl text-xs cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
};

export default ProductScanner;
