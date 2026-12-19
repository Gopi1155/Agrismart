import { LanguageCode } from '../context/LanguageContext';

export interface ScannerStrings {
  badge: string;
  title: string;
  subtitle: string;
  openCameraBtn: string;
  uploadPhotoBtn: string;
  changePhotoBtn: string;
  photoReadyTitle: string;
  photoReadyHint: string;
  clearBtn: string;
  queryLabel: string;
  queryHint: string;
  queryPlaceholder: string;
  barcodeLabel: string;
  barcodeHint: string;
  barcodePlaceholder: string;
  scanBtn: string;
  scanningBtn: string;
  quickCheckLabel: string;
  missingInputError: string;
  notAgroBadge: string;
  detectedPrefix: string;
  brandLabel: string;
  npkTitle: string;
  seeLabelFallback: string;
  mrpTitle: string;
  mrpFallback: string;
  barcodeBatchLabel: string;
  dosageTitle: string;
  bestStageLabel: string;
  suitableCropsTitle: string;
  mixingRuleLabel: string;
  safetyTitle: string;
  authenticityTitle: string;
  buySectionTitle: string;
  buyMatchedDesc: string;
  buyDefaultDesc: string;
  openStoreBtn: string;
  addedBtn: string;
  addBtn: string;
  loginToBuyBtn: string;
  modalTitle: string;
  modalDesc: string;
  captureBtn: string;
  cancelBtn: string;
  closeCameraAria: string;
  cameraUnsupported: string;
  cameraBlocked: string;
  cameraStartFailed: string;
  frameNotReady: string;
  detectedCodePrefix: string;
  categories: Record<string, string>;
}

const en: ScannerStrings = {
  badge: 'Smart Fertilizer & Input Verification',
  title: 'Product Scanner',
  subtitle:
    'Before buying any fertilizer, pesticide, or seed pack, scan its bag label or barcode to instantly view NPK formula, dosage per acre, suitable crops, genuine MRP, and safety tips.',
  openCameraBtn: 'Open Live Camera Scanner',
  uploadPhotoBtn: 'Upload / Capture Bag Photo',
  changePhotoBtn: 'Change Product Photo',
  photoReadyTitle: 'Product Packaging Ready to Scan',
  photoReadyHint: 'Tap "Scan & Show Product Details" below to inspect NPK nutrients, dosage & authenticity.',
  clearBtn: 'Clear',
  queryLabel: 'Fertilizer / Agro-Product Name (Optional with Photo)',
  queryHint: 'Type bag name if photo is blurry (e.g. DAP 18-46-0, Urea, NPK 19-19-19)',
  queryPlaceholder: 'e.g. IFFCO Nano Urea, DAP, MOP...',
  barcodeLabel: 'Barcode / QR / Batch Number (Optional)',
  barcodeHint: 'Auto-filled by live camera barcode scanner or entered manually',
  barcodePlaceholder: 'e.g. 8901234567890 or FCO batch code',
  scanBtn: 'Scan & Show Product Details',
  scanningBtn: 'Analyzing Product Label...',
  quickCheckLabel: 'Quick Check Common Fertilizers & Inputs:',
  missingInputError: 'Please open the camera, upload a product photo, or enter a fertilizer name / barcode.',
  notAgroBadge: 'Product Label Not Detected',
  detectedPrefix: 'Detected',
  brandLabel: 'Brand',
  npkTitle: 'NPK / Active Composition',
  seeLabelFallback: 'See packaging label',
  mrpTitle: 'Estimated MRP & Label Info',
  mrpFallback: 'Verify printed MRP on bag',
  barcodeBatchLabel: 'Barcode / Batch / Pack',
  dosageTitle: 'Recommended Dosage & Application',
  bestStageLabel: 'Best Stage',
  suitableCropsTitle: 'Suitable Crops',
  mixingRuleLabel: 'Mixing Rule',
  safetyTitle: 'Farmer Safety & Storage Precautions',
  authenticityTitle: 'How to Verify Original Product',
  buySectionTitle: 'Buy Through AgriSmart Verified Shops',
  buyMatchedDesc: 'Matching verified products available in your AgriSmart District Catalog:',
  buyDefaultDesc: 'Browse all verified Fertilizers, Seeds & Pesticides available in your district.',
  openStoreBtn: 'Open Fertilizers Store',
  addedBtn: 'Added',
  addBtn: 'Add',
  loginToBuyBtn: 'Login to Buy',
  modalTitle: 'Scan Fertilizer Bag or Barcode',
  modalDesc: 'Point your camera at the fertilizer bag front label, NPK numbers, or barcode, then tap "Capture & Scan Product".',
  captureBtn: 'Capture & Scan Product',
  cancelBtn: 'Cancel',
  closeCameraAria: 'Close live camera scanner',
  cameraUnsupported: 'Live camera streaming is not supported in this browser. Please use "Upload / Capture Bag Photo".',
  cameraBlocked: 'Camera permission was blocked. Allow camera access or use "Upload / Capture Bag Photo".',
  cameraStartFailed: 'Could not start live camera. Please use "Upload / Capture Bag Photo".',
  frameNotReady: 'Camera frame is not ready yet. Please wait a second or upload a photo.',
  detectedCodePrefix: 'Detected code',
  categories: {
    FERTILIZER: 'Fertilizer',
    PESTICIDE: 'Pesticide',
    FUNGICIDE: 'Fungicide',
    HERBICIDE: 'Herbicide',
    MICRONUTRIENT: 'Micronutrient',
    SEED: 'Seed',
    BIO_FERTILIZER: 'Bio-Fertilizer'
  }
};

const te: ScannerStrings = {
  badge: 'స్మార్ట్ ఎరువులు & ఉత్పత్తి తనిఖీ',
  title: 'ఉత్పత్తి స్కానర్',
  subtitle:
    'ఏదైనా ఎరువు, పురుగుమందు లేదా విత్తన ప్యాకెట్ కొనే ముందు దాని బస్తా లేబుల్ లేదా QR/బార్‌కోడ్‌ను స్కాన్ చేసి NPK పోషకాలు, ఎకరాకు మోతాదు, పంటలు, MRP మరియు భద్రతా వివరాలు తెలుసుకోండి.',
  openCameraBtn: 'లైవ్ కెమెరా స్కానర్ తెరవండి',
  uploadPhotoBtn: 'బస్తా ఫోటో అప్‌లోడ్ / తీయండి',
  changePhotoBtn: 'ఫోటో మార్చండి',
  photoReadyTitle: 'ఉత్పత్తి ఫోటో స్కాన్ చేయడానికి సిద్ధంగా ఉంది',
  photoReadyHint: 'వివరాలు చూడటానికి క్రింద ఉన్న "స్కాన్ చేసి వివరాలు చూడండి" బటన్‌ను నొక్కండి.',
  clearBtn: 'క్లియర్',
  queryLabel: 'ఎరువు / ఉత్పత్తి పేరు (ఫోటోతో ఐచ్ఛికం)',
  queryHint: 'ఫోటో స్పష్టంగా లేకపోతే పేరు టైప్ చేయండి (ఉదా. DAP 18-46-0, యూరియా, NPK 19-19-19)',
  queryPlaceholder: 'ఉదా. ఇఫ్కో నానో యూరియా, DAP, MOP...',
  barcodeLabel: 'బార్‌కోడ్ / QR / బ్యాచ్ నంబర్ (ఐచ్ఛికం)',
  barcodeHint: 'లైవ్ కెమెరా స్కానర్ ద్వారా లేదా మాన్యువల్‌గా నమోదు చేయండి',
  barcodePlaceholder: 'ఉదా. 8901234567890 లేదా బ్యాచ్ కోడ్',
  scanBtn: 'స్కాన్ చేసి ఉత్పత్తి వివరాలు చూడండి',
  scanningBtn: 'ఉత్పత్తి లేబుల్‌ను పరిశీలిస్తున్నాము...',
  quickCheckLabel: 'ప్రముఖ ఎరువులను త్వరగా చూడండి:',
  missingInputError: 'దయచేసి కెమెరా తెరవండి, బస్తా ఫోటో అప్‌లోడ్ చేయండి లేదా ఎరువు పేరు / కోడ్ నమోదు చేయండి.',
  notAgroBadge: 'వ్యవసాయ ఉత్పత్తి లేబుల్ గుర్తించబడలేదు',
  detectedPrefix: 'గుర్తించినది',
  brandLabel: 'బ్రాండ్',
  npkTitle: 'NPK / ప్రధాన పోషక విలువలు',
  seeLabelFallback: 'ప్యాక్ లేబుల్ చూడండి',
  mrpTitle: 'అంచనా MRP & లేబుల్ వివరాలు',
  mrpFallback: 'బస్తాపై ముద్రించిన MRP చూసుకోండి',
  barcodeBatchLabel: 'బార్‌కోడ్ / బ్యాచ్ / ప్యాక్',
  dosageTitle: 'సిఫార్సు చేసిన మోతాదు & వాడే విధానం',
  bestStageLabel: 'సరైన దశ',
  suitableCropsTitle: 'అనుకూలమైన పంటలు',
  mixingRuleLabel: 'కలిపే నియమం',
  safetyTitle: 'రైతు భద్రత & నిల్వ జాగ్రత్తలు',
  authenticityTitle: 'అసలు ఉత్పత్తిని ఎలా గుర్తించాలి',
  buySectionTitle: 'AgriSmart ధృవీకరించబడిన దుకాణాల ద్వారా కొనండి',
  buyMatchedDesc: 'మీ జిల్లా AgriSmart జాబితాలో సరిపోయే ఉత్పత్తులు అందుబాటులో ఉన్నాయి:',
  buyDefaultDesc: 'మీ జిల్లాలో అందుబాటులో ఉన్న అన్ని ధృవీకరించబడిన ఎరువులు, విత్తనాలు & పురుగుమందులను చూడండి.',
  openStoreBtn: 'ఎరువుల స్టోర్ తెరవండి',
  addedBtn: 'జతచేయబడింది',
  addBtn: 'జోడించు',
  loginToBuyBtn: 'కొనడానికి లాగిన్ అవ్వండి',
  modalTitle: 'ఎరువుల బస్తా లేదా బార్‌కోడ్ స్కాన్ చేయండి',
  modalDesc: 'బస్తా ముందు లేబుల్, NPK సంఖ్యలు లేదా బార్‌కోడ్ వైపు కెమెరాను ఉంచి "క్యాప్చర్ & స్కాన్" నొక్కండి.',
  captureBtn: 'క్యాప్చర్ & స్కాన్ చేయండి',
  cancelBtn: 'రద్దు చేయండి',
  closeCameraAria: 'లైవ్ కెమెరా స్కానర్ మూసివేయండి',
  cameraUnsupported: 'ఈ బ్రౌజర్‌లో లైవ్ కెమెరా సపోర్ట్ లేదు. "బస్తా ఫోటో అప్‌లోడ్ / తీయండి" ఉపయోగించండి.',
  cameraBlocked: 'కెమెరా అనుమతి నిరాకరించబడింది. కెమెరాకు అనుమతి ఇవ్వండి లేదా ఫోటో అప్‌లోడ్ చేయండి.',
  cameraStartFailed: 'కెమెరా ప్రారంభించలేకపోయాము. దయచేసి ఫోటో అప్‌లోడ్ ఆప్షన్ ఉపయోగించండి.',
  frameNotReady: 'కెమెరా ఫ్రేమ్ ఇంకా సిద్ధంగా లేదు. ఒక క్షణం ఆగి మళ్లీ ప్రయత్నించండి.',
  detectedCodePrefix: 'గుర్తించిన కోడ్',
  categories: {
    FERTILIZER: 'ఎరువు',
    PESTICIDE: 'పురుగుమందు',
    FUNGICIDE: 'శిలీంధ్ర నాశిని',
    HERBICIDE: 'కలుపు మందు',
    MICRONUTRIENT: 'సూక్ష్మ పోషకం',
    SEED: 'విత్తనం',
    BIO_FERTILIZER: 'జీవ ఎరువు'
  }
};

const hi: ScannerStrings = {
  badge: 'स्मार्ट उर्वरक एवं उत्पाद जांच',
  title: 'उत्पाद स्कैनर',
  subtitle:
    'कोई भी खाद, कीटनाशक या बीज पैकेट खरीदने से पहले उसके बैग का लेबल या QR/बारकोड स्कैन करें और NPK मात्रा, प्रति एकड़ खुराक, उपयुक्त फसलें, सही MRP व सुरक्षा निर्देश देखें।',
  openCameraBtn: 'लाइव कैमरा स्कैनर खोलें',
  uploadPhotoBtn: 'पैकेट फोटो अपलोड / खींचें',
  changePhotoBtn: 'फोटो बदलें',
  photoReadyTitle: 'उत्पाद पैकेजिंग स्कैन के लिए तैयार है',
  photoReadyHint: 'NPK पोषक तत्व, खुराक और असली पहचान देखने के लिए नीचे "स्कैन करें" बटन दबाएं।',
  clearBtn: 'साफ़ करें',
  queryLabel: 'खाद / कृषि उत्पाद का नाम (फोटो के साथ वैकल्पिक)',
  queryHint: 'यदि फोटो धुंधली हो तो नाम लिखें (जैसे DAP 18-46-0, यूरिया, NPK 19-19-19)',
  queryPlaceholder: 'जैसे IFFCO नैनो यूरिया, DAP, MOP...',
  barcodeLabel: 'बारकोड / QR / बैच नंबर (वैकल्पिक)',
  barcodeHint: 'लाइव कैमरा स्कैनर से स्वतः भर जाएगा या मैन्युअल लिखें',
  barcodePlaceholder: 'जैसे 8901234567890 या FCO बैच कोड',
  scanBtn: 'स्कैन करें और उत्पाद विवरण देखें',
  scanningBtn: 'उत्पाद लेबल की जांच हो रही है...',
  quickCheckLabel: 'प्रमुख उर्वरक तुरंत जांचें:',
  missingInputError: 'कृपया कैमरा खोलें, उत्पाद फोटो अपलोड करें, या खाद का नाम / बारकोड दर्ज करें।',
  notAgroBadge: 'कृषि उत्पाद लेबल नहीं मिला',
  detectedPrefix: 'पहचाना गया',
  brandLabel: 'ब्रांड',
  npkTitle: 'NPK / सक्रिय तत्व संरचना',
  seeLabelFallback: 'पैकेट लेबल देखें',
  mrpTitle: 'अनुमानित MRP एवं लेबल जानकारी',
  mrpFallback: 'बैग पर छपा सरकारी/अधिकृत MRP जांचें',
  barcodeBatchLabel: 'बारकोड / बैच / पैक',
  dosageTitle: 'अनुशंसित खुराक और उपयोग विधि',
  bestStageLabel: 'उपयुक्त समय',
  suitableCropsTitle: 'उपयुक्त फसलें',
  mixingRuleLabel: 'मिलाने के नियम',
  safetyTitle: 'किसान सुरक्षा एवं भंडारण सावधानियां',
  authenticityTitle: 'असली उत्पाद की पहचान कैसे करें',
  buySectionTitle: 'AgriSmart सत्यापित दुकानों से खरीदें',
  buyMatchedDesc: 'आपके जिले के AgriSmart कैटलॉग में मेल खाने वाले सत्यापित उत्पाद उपलब्ध हैं:',
  buyDefaultDesc: 'अपने जिले में उपलब्ध सभी सत्यापित खाद, बीज और कीटनाशक देखें।',
  openStoreBtn: 'उर्वरक स्टोर खोलें',
  addedBtn: 'जोड़ा गया',
  addBtn: 'जोड़ें',
  loginToBuyBtn: 'खरीदने के लिए लॉगिन करें',
  modalTitle: 'खाद का बैग या बारकोड स्कैन करें',
  modalDesc: 'खाद के बैग के सामने के लेबल, NPK या बारकोड पर कैमरा रखें और "कैप्चर व स्कैन" दबाएं।',
  captureBtn: 'कैप्चर और स्कैन करें',
  cancelBtn: 'रद्द करें',
  closeCameraAria: 'लाइव कैमरा स्कैनर बंद करें',
  cameraUnsupported: 'इस ब्राउज़र में लाइव कैमरा समर्थित नहीं है। कृपया "पैकेट फोटो अपलोड / खींचें" उपयोग करें।',
  cameraBlocked: 'कैमरा अनुमति बंद है। कृपया कैमरा अनुमति दें या फोटो अपलोड करें।',
  cameraStartFailed: 'लाइव कैमरा चालू नहीं हो सका। कृपया फोटो अपलोड विकल्प चुनें।',
  frameNotReady: 'कैमरा फ्रेम अभी तैयार नहीं है। एक सेकंड प्रतीक्षा करें या फोटो अपलोड करें।',
  detectedCodePrefix: 'पहचाना गया कोड',
  categories: {
    FERTILIZER: 'उर्वरक / खाद',
    PESTICIDE: 'कीटनाशक',
    FUNGICIDE: 'फफूंदनाशी',
    HERBICIDE: 'खरपतवारनाशी',
    MICRONUTRIENT: 'सूक्ष्म पोषक तत्व',
    SEED: 'बीज',
    BIO_FERTILIZER: 'जैव उर्वरक'
  }
};

const ta: ScannerStrings = {
  ...en,
  badge: 'ஸ்மார்ட் உரம் & உள்ளீடு சரிபார்ப்பு',
  title: 'தயாரிப்பு ஸ்கேனர்',
  subtitle: 'உரம், பூச்சிக்கொல்லி அல்லது விதை பாக்கெட்டை வாங்கும் முன் அதன் லேபிள் அல்லது QR/பார்கோடை ஸ்கேன் செய்து NPK அளவு, ஏக்கர் அளவீடு, பயிர்கள் மற்றும் பாதுகாப்பு விவரங்களைப் பார்க்கவும்.',
  openCameraBtn: 'நேரடி கேமரா ஸ்கேனர் திறக்கவும்',
  uploadPhotoBtn: 'உரப் பை புகைப்படம் எடுக்கவும் / பதிவேற்றவும்',
  changePhotoBtn: 'புகைப்படத்தை மாற்றவும்',
  clearBtn: 'அழி',
  queryLabel: 'உரம் / தயாரிப்பு பெயர் (விருப்பத்தேர்வு)',
  barcodeLabel: 'பார்கோடு / QR / பேட்ச் எண் (விருப்பத்தேர்வு)',
  scanBtn: 'ஸ்கேன் செய்து விவரங்களைக் காண்க',
  scanningBtn: 'தயாரிப்பு லேபிள் ஆய்வு செய்யப்படுகிறது...',
  quickCheckLabel: 'பொதுவான உரங்களை விரைவாக சரிபார்க்கவும்:',
  notAgroBadge: 'விவசாய தயாரிப்பு லேபிள் கண்டறியப்படவில்லை',
  detectedPrefix: 'கண்டறியப்பட்டது',
  brandLabel: 'பிராண்ட்',
  npkTitle: 'NPK / செயலூக்க கூறுகள்',
  mrpTitle: 'மதிப்பிடப்பட்ட MRP & லேபிள் தகவல்',
  dosageTitle: 'பரிந்துரைக்கப்பட்ட அளவு & பயன்பாடு',
  suitableCropsTitle: 'பொருத்தமான பயிர்கள்',
  safetyTitle: 'விவசாயி பாதுகாப்பு & சேமிப்பு முன்னெச்சரிக்கைகள்',
  authenticityTitle: 'அசல் தயாரிப்பை சரிபார்ப்பது எப்படி',
  buySectionTitle: 'AgriSmart சரிபார்க்கப்பட்ட கடைகளில் வாங்கவும்',
  openStoreBtn: 'உரங்கள் கடையைத் திற',
  captureBtn: 'படம் பிடித்து ஸ்கேன் செய்',
  cancelBtn: 'ரத்து செய்',
  categories: { ...en.categories, FERTILIZER: 'உரம்', PESTICIDE: 'பூச்சிக்கொல்லி', SEED: 'விதை' }
};

const kn: ScannerStrings = {
  ...en,
  badge: 'ಸ್ಮಾರ್ಟ್ ರಸಗೊಬ್ಬರ ಮತ್ತು ಉತ್ಪನ್ನ ಪರಿಶೀಲನೆ',
  title: 'ಉತ್ಪನ್ನ ಸ್ಕ್ಯಾನರ್',
  subtitle: 'ಯಾವುದೇ ರಸಗೊಬ್ಬರ, ಕೀಟನಾಶಕ ಅಥವಾ ಬೀಜ ಪ್ಯಾಕೆಟ್ ಖರೀದಿಸುವ ಮೊದಲು ಅದರ ಲೇಬಲ್ ಅಥವಾ QR/ಬಾರ್‌ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ NPK ವಿವರ, ಎಕರೆ ಪ್ರಮಾಣ, ಬೆಳೆಗಳು, MRP ಮತ್ತು ಸುರಕ್ಷತಾ ಮಾಹಿತಿ ನೋಡಿ.',
  openCameraBtn: 'ಲೈವ್ ಕ್ಯಾಮೆರಾ ಸ್ಕ್ಯಾನರ್ ತೆರೆಯಿರಿ',
  uploadPhotoBtn: 'ಚೀಲದ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ / ತೆಗೆಯಿರಿ',
  changePhotoBtn: 'ಫೋಟೋ ಬದಲಿಸಿ',
  clearBtn: 'ತೆರವುಗೊಳಿಸಿ',
  queryLabel: 'ರಸಗೊಬ್ಬರ / ಉತ್ಪನ್ನದ ಹೆಸರು',
  barcodeLabel: 'ಬಾರ್‌ಕೋಡ್ / QR / ಬ್ಯಾಚ್ ಸಂಖ್ಯೆ',
  scanBtn: 'ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಉತ್ಪನ್ನದ ವಿವರ ನೋಡಿ',
  scanningBtn: 'ಉತ್ಪನ್ನ ಲೇಬಲ್ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
  quickCheckLabel: 'ಪ್ರಮುಖ ರಸಗೊಬ್ಬರಗಳನ್ನು ತಕ್ಷಣ ಪರಿಶೀಲಿಸಿ:',
  notAgroBadge: 'ಕೃಷಿ ಉತ್ಪನ್ನ ಲೇಬಲ್ ಪತ್ತೆಯಾಗಿಲ್ಲ',
  detectedPrefix: 'ಪತ್ತೆಯಾದದ್ದು',
  brandLabel: 'ಬ್ರ್ಯಾಂಡ್',
  npkTitle: 'NPK / ಪೋಷಕಾಂಶಗಳ ವಿವರ',
  mrpTitle: 'ಅಂದಾಜು MRP ಮತ್ತು ಲೇಬಲ್ ಮಾಹಿತಿ',
  dosageTitle: 'ಶಿಫಾರಸು ಮಾಡಿದ ಪ್ರಮಾಣ ಮತ್ತು ಬಳಕೆ',
  suitableCropsTitle: 'ಸೂಕ್ತ ಬೆಳೆಗಳು',
  safetyTitle: 'ರೈತ ಸುರಕ್ಷತೆ ಮತ್ತು ಸಂಗ್ರಹಣೆ ಎಚ್ಚರಿಕೆಗಳು',
  authenticityTitle: 'ಅಸಲಿ ಉತ್ಪನ್ನವನ್ನು ಹೇಗೆ ಗುರುತಿಸುವುದು',
  buySectionTitle: 'AgriSmart ಪರಿಶೀಲಿಸಿದ ಅಂಗಡಿಗಳಿಂದ ಖರೀದಿಸಿ',
  openStoreBtn: 'ರಸಗೊಬ್ಬರ ಮಳಿಗೆ ತೆರೆಯಿರಿ',
  captureBtn: 'ಫೋಟೋ ತೆಗೆದು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ',
  cancelBtn: 'ರದ್ದುಮಾಡಿ',
  categories: { ...en.categories, FERTILIZER: 'ರಸಗೊಬ್ಬರ', PESTICIDE: 'ಕೀಟನಾಶಕ', SEED: 'ಬೀಜ' }
};

const ml: ScannerStrings = {
  ...en,
  badge: 'സ്മാർട്ട് വളം & ഉൽപ്പന്ന പരിശോധന',
  title: 'ഉൽപ്പന്ന സ്കാനർ',
  subtitle: 'ഏതെങ്കിലും വളമോ കീടനാശിനിയോ വിത്തോ വാങ്ങുന്നതിന് മുമ്പ് പായ്ക്കറ്റ് ലേബൽ അല്ലെങ്കിൽ QR/ബാർകോഡ് സ്കാൻ ചെയ്ത് NPK അളവ്, പ്രയോഗ രീതി, വില, സുരക്ഷാ നിർദ്ദേശങ്ങൾ എന്നിവ കാണുക.',
  openCameraBtn: 'ലൈവ് ക്യാമറ സ്കാനർ തുറക്കുക',
  uploadPhotoBtn: 'പായ്ക്കറ്റ് ഫോട്ടോ അപ്‌ലോഡ് / എടുക്കുക',
  scanBtn: 'സ്കാൻ ചെയ്ത് ഉൽപ്പന്ന വിവരങ്ങൾ കാണുക',
  scanningBtn: 'ഉൽപ്പന്ന ലേബൽ പരിശോധിക്കുന്നു...',
  notAgroBadge: 'കാർഷിക ഉൽപ്പന്ന ലേബൽ കണ്ടെത്തിയില്ല',
  npkTitle: 'NPK / രാസഘടന',
  mrpTitle: 'അനുമാന വില (MRP) & ലേബൽ വിവരങ്ങൾ',
  dosageTitle: 'ശുപാർശ ചെയ്യുന്ന അളവ് & ഉപയോഗം',
  suitableCropsTitle: 'അനുയോജ്യമായ വിളകൾ',
  safetyTitle: 'സുരക്ഷാ & സംഭരണ നിർദ്ദേശങ്ങൾ',
  authenticityTitle: 'യഥാർത്ഥ ഉൽപ്പന്നം എങ്ങനെ തിരിച്ചറിയാം',
  captureBtn: 'ഫോട്ടോ എടുത്ത് സ്കാൻ ചെയ്യുക',
  cancelBtn: 'റദ്ദാക്കുക'
};

const mr: ScannerStrings = {
  ...en,
  badge: 'स्मार्ट खते व उत्पादन तपासणी',
  title: 'उत्पादन स्कॅनर',
  subtitle: 'कोणतेही खत, कीटकनाशक किंवा बियाणे खरेदी करण्यापूर्वी पिशवीचे लेबल किंवा QR/बारकोड स्कॅन करून NPK प्रमाण, एकरी मात्रा, पिके, MRP व सुरक्षितता माहिती पहा.',
  openCameraBtn: 'लाइव्ह कॅमेरा स्कॅनर उघडा',
  uploadPhotoBtn: 'पिशवीचा फोटो अपलोड / काढा',
  scanBtn: 'स्कॅन करा आणि उत्पादनाची माहिती पहा',
  scanningBtn: 'उत्पादन लेबल तपासत आहे...',
  notAgroBadge: 'कृषी उत्पादन लेबल आढळले नाही',
  npkTitle: 'NPK / मुख्य घटक',
  mrpTitle: 'अंदाजे MRP व लेबल माहिती',
  dosageTitle: 'शिफारस केलेली मात्रा व वापर',
  suitableCropsTitle: 'योग्य पिके',
  safetyTitle: 'शेतकरी सुरक्षा व साठवणूक सूचना',
  authenticityTitle: 'अस्सल उत्पादन कसे ओळखावे',
  captureBtn: 'फोटो काढा व स्कॅन करा',
  cancelBtn: 'रद्द करा'
};

const bn: ScannerStrings = {
  ...en,
  badge: 'স্মার্ট সার ও পণ্য যাচাইকরণ',
  title: 'পণ্য স্ক্যানার',
  subtitle: 'যেকোনো সার, কীটনাশক বা বীজ কেনার আগে প্যাকেটের লেবেল বা QR/বারকোড স্ক্যান করে NPK মাত্রা, একর প্রতি ব্যবহার, ফসল, MRP ও নিরাপত্তা তথ্য দেখুন।',
  openCameraBtn: 'লাইভ ক্যামেরা স্ক্যানার খুলুন',
  uploadPhotoBtn: 'বস্তার ছবি আপলোড / তুলুন',
  scanBtn: 'স্ক্যান করে পণ্যের বিবরণ দেখুন',
  scanningBtn: 'পণ্যের লেবেল পরীক্ষা করা হচ্ছে...',
  notAgroBadge: 'কৃষি পণ্যের লেবেল শনাক্ত হয়নি',
  npkTitle: 'NPK / সক্রিয় উপাদান',
  mrpTitle: 'আনুমানিক MRP ও লেবেল তথ্য',
  dosageTitle: 'প্রস্তাবিত মাত্রা ও প্রয়োগ পদ্ধতি',
  suitableCropsTitle: 'উপযুক্ত ফসল',
  safetyTitle: 'কৃষক নিরাপত্তা ও সংরক্ষণ সতর্কতা',
  authenticityTitle: 'আসল পণ্য চেনার উপায়',
  captureBtn: 'ছবি তুলে স্ক্যান করুন',
  cancelBtn: 'বাতিল করুন'
};

const gu: ScannerStrings = {
  ...en,
  badge: 'સ્માર્ટ ખાતર અને પ્રોડક્ટ ચકાસણી',
  title: 'પ્રોડક્ટ સ્કેનર',
  subtitle: 'કોઈપણ ખાતર, જંતુનાશક કે બિયારણ ખરીદતા પહેલા થેલીનું લેબલ અથવા QR/બારકોડ સ્કેન કરીને NPK પ્રમાણ, એકર દીઠ ડોઝ, પાક, MRP અને સુરક્ષા માહિતી જુઓ.',
  openCameraBtn: 'લાઈવ કેમેરા સ્કેનર ખોલો',
  uploadPhotoBtn: 'થેલીનો ફોટો અપલોડ / લો',
  scanBtn: 'સ્કેન કરી પ્રોડક્ટની વિગત જુઓ',
  scanningBtn: 'પ્રોડક્ટ લેબલ તપાસી રહ્યા છીએ...',
  notAgroBadge: 'કૃષિ પ્રોડક્ટ લેબલ મળ્યું નથી',
  npkTitle: 'NPK / સક્રિય તત્વો',
  mrpTitle: 'અંદાજિત MRP અને લેબલ માહિતી',
  dosageTitle: 'ભલામણ કરેલ ડોઝ અને ઉપયોગ',
  suitableCropsTitle: 'યોગ્ય પાકો',
  safetyTitle: 'ખેડૂત સુરક્ષા અને સંગ્રહ સાવચેતી',
  authenticityTitle: 'અસલી પ્રોડક્ટ કેવી રીતે ઓળખવી',
  captureBtn: 'ફોટો પાડી સ્કેન કરો',
  cancelBtn: 'રદ કરો'
};

const pa: ScannerStrings = {
  ...en,
  badge: 'ਸਮਾਰਟ ਖਾਦ ਅਤੇ ਉਤਪਾਦ ਜਾਂਚ',
  title: 'ਉਤਪਾਦ ਸਕੈਨਰ',
  subtitle: 'ਕੋਈ ਵੀ ਖਾਦ, ਕੀਟਨਾਸ਼ਕ ਜਾਂ ਬੀਜ ਖਰੀਦਣ ਤੋਂ ਪਹਿਲਾਂ ਬੋਰੀ ਦਾ ਲੇਬਲ ਜਾਂ QR/ਬਾਰਕੋਡ ਸਕੈਨ ਕਰਕੇ NPK ਮਾਤਰਾ, ਪ੍ਰਤੀ ਏਕੜ ਖੁਰਾਕ, ਫ਼ਸਲਾਂ, MRP ਅਤੇ ਸੁਰੱਖਿਆ ਜਾਣਕਾਰੀ ਦੇਖੋ।',
  openCameraBtn: 'ਲਾਈਵ ਕੈਮਰਾ ਸਕੈਨਰ ਖੋਲ੍ਹੋ',
  uploadPhotoBtn: 'ਬੋਰੀ ਦੀ ਫੋਟੋ ਅਪਲੋਡ / ਖਿੱਚੋ',
  scanBtn: 'ਸਕੈਨ ਕਰੋ ਅਤੇ ਉਤਪਾਦ ਵੇਰਵੇ ਦੇਖੋ',
  scanningBtn: 'ਉਤਪਾਦ ਲੇਬਲ ਦੀ ਜਾਂਚ ਹੋ ਰਹੀ ਹੈ...',
  notAgroBadge: 'ਖੇਤੀਬਾੜੀ ਉਤਪਾਦ ਲੇਬਲ ਨਹੀਂ ਮਿਲਿਆ',
  npkTitle: 'NPK / ਮੁੱਖ ਤੱਤ',
  mrpTitle: 'ਅੰਦਾਜ਼ਨ MRP ਅਤੇ ਲੇਬਲ ਜਾਣਕਾਰੀ',
  dosageTitle: 'ਸਿਫਾਰਸ਼ ਕੀਤੀ ਖੁਰਾਕ ਅਤੇ ਵਰਤੋਂ',
  suitableCropsTitle: 'ਢੁੱਕਵੀਆਂ ਫ਼ਸਲਾਂ',
  safetyTitle: 'ਕਿਸਾਨ ਸੁਰੱਖਿਆ ਅਤੇ ਸਟੋਰੇਜ ਸਾਵਧਾਨੀਆਂ',
  authenticityTitle: 'ਅਸਲੀ ਉਤਪਾਦ ਦੀ ਪਛਾਣ ਕਿਵੇਂ ਕਰੀਏ',
  captureBtn: 'ਫੋਟੋ ਖਿੱਚੋ ਅਤੇ ਸਕੈਨ ਕਰੋ',
  cancelBtn: 'ਰੱਦ ਕਰੋ'
};

const orLang: ScannerStrings = {
  ...en,
  badge: 'ସ୍ମାର୍ଟ ସାର ଏବଂ ଉତ୍ପାଦ ଯାଞ୍ଚ',
  title: 'ଉତ୍ପାଦ ସ୍କାନର୍',
  subtitle: 'କୌଣସି ସାର, କୀଟନାଶକ କିମ୍ବା ବିହନ କିଣିବା ପୂର୍ବରୁ ବସ୍ତାର ଲେବଲ୍ କିମ୍ବା QR/ବାରକୋଡ୍ ସ୍କାନ୍ କରି NPK ପରିମାଣ, ଏକର ପ୍ରତି ମାତ୍ରା, ଫସଲ, MRP ଏବଂ ସୁରକ୍ଷା ସୂଚନା ଦେଖନ୍ତୁ।',
  openCameraBtn: 'ଲାଇଭ୍ କ୍ୟାମେରା ସ୍କାନର୍ ଖୋଲନ୍ତୁ',
  uploadPhotoBtn: 'ବସ୍ତା ଫଟୋ ଅପଲୋଡ୍ / ଉଠାନ୍ତୁ',
  scanBtn: 'ସ୍କାନ୍ କରି ଉତ୍ପାଦ ବିବରଣୀ ଦେଖନ୍ତୁ',
  scanningBtn: 'ଉତ୍ପାଦ ଲେବଲ୍ ଯାଞ୍ଚ ହେଉଛି...',
  notAgroBadge: 'କୃଷି ଉତ୍ପାଦ ଲେବଲ୍ ଚିହ୍ନଟ ହୋଇନାହିଁ',
  npkTitle: 'NPK / ମୁଖ୍ୟ ଉପାଦାନ',
  mrpTitle: 'ଆନୁମାନିକ MRP ଏବଂ ଲେବଲ୍ ସୂଚନା',
  dosageTitle: 'ପରାମର୍ଶିତ ମାତ୍ରା ଏବଂ ବ୍ୟବହାର',
  suitableCropsTitle: 'ଉପଯୁକ୍ତ ଫସଲ',
  safetyTitle: 'ଚାଷୀ ସୁରକ୍ଷା ଏବଂ ସଂରକ୍ଷଣ ସତର୍କତା',
  authenticityTitle: 'ଅସଲି ଉତ୍ପାଦ କିପରି ଚିହ୍ନିବେ',
  captureBtn: 'ଫଟୋ ଉଠାଇ ସ୍କାନ୍ କରନ୍ତୁ',
  cancelBtn: 'ବାତିଲ୍ କରନ୍ତୁ'
};

const asLang: ScannerStrings = {
  ...en,
  badge: 'স্মাৰ্ট সাৰ আৰু সামগ্ৰী পৰীক্ষা',
  title: 'সামগ্ৰী স্কেনাৰ',
  subtitle: 'যিকোনো সাৰ, কীটনাশক বা বীজ কিনাৰ আগতে বেগৰ লেবেল বা QR/বাৰক’ড স্কেন কৰি NPK পৰিমাণ, একৰ প্ৰতি মাত্ৰা, উপযুক্ত শস্য, MRP আৰু সুৰক্ষা তথ্য চাওক।',
  openCameraBtn: 'লাইভ কেমেৰা স্কেনাৰ খোলক',
  uploadPhotoBtn: 'বেগৰ ফটো আপলোড / তোলক',
  scanBtn: 'স্কেন কৰি সামগ্ৰীৰ বিৱৰণ চাওক',
  scanningBtn: 'সামগ্ৰীৰ লেবেল পৰীক্ষা কৰা হৈছে...',
  notAgroBadge: 'কৃষি সামগ্ৰীৰ লেবেল চিনাক্ত হোৱা নাই',
  npkTitle: 'NPK / সক্ৰিয় উপাদান',
  mrpTitle: 'আনুমানিক MRP আৰু লেবেল তথ্য',
  dosageTitle: 'পৰামৰ্শিত মাত্ৰা আৰু প্ৰয়োগ',
  suitableCropsTitle: 'উপযোগী শস্য',
  safetyTitle: 'কৃষক সুৰক্ষা আৰু সংৰক্ষণ সাৱধানতা',
  authenticityTitle: 'আচল সামগ্ৰী কেনেকৈ চিনাক্ত কৰিব',
  captureBtn: 'ফটো তুলি স্কেন কৰক',
  cancelBtn: 'বাতিল কৰক'
};

const ur: ScannerStrings = {
  ...en,
  badge: 'اسمارٹ کھاد اور مصنوعات کی جانچ',
  title: 'پروڈکٹ اسکینر',
  subtitle: 'کوئی بھی کھاد، کیڑے مار دوا یا بیج خریدنے سے پہلے اس کے بیگ کا لیبل یا QR/بارکوڈ اسکین کریں اور NPK مقدار، فی ایکڑ خوراک، فصلیں، MRP اور حفاظتی ہدایات دیکھیں۔',
  openCameraBtn: 'لائیو کیمرہ اسکینر کھولیں',
  uploadPhotoBtn: 'بیگ کی تصویر اپ لوڈ / لیں',
  scanBtn: 'اسکین کریں اور تفصیلات دیکھیں',
  scanningBtn: 'مصنوعات کے لیبل کی جانچ ہو رہی ہے...',
  notAgroBadge: 'زرعی مصنوعات کا لیبل نہیں ملا',
  npkTitle: 'NPK / فعال اجزاء',
  mrpTitle: 'متوقع MRP اور لیبل کی تفصیلات',
  dosageTitle: 'تجویز کردہ خوراک اور استعمال',
  suitableCropsTitle: 'موزوں فصلیں',
  safetyTitle: 'کسان حفاظت اور اسٹوریج احتیاطیں',
  authenticityTitle: 'اصل مصنوعات کی تصدیق کیسے کریں',
  captureBtn: 'تصویر لیں اور اسکین کریں',
  cancelBtn: 'منسوخ کریں'
};

const SCANNER_UI_BY_LANG: Record<LanguageCode, ScannerStrings> = {
  en,
  te,
  hi,
  ta,
  kn,
  ml,
  mr,
  bn,
  gu,
  pa,
  or: orLang,
  as: asLang,
  ur
};

export const getScannerStrings = (lang: LanguageCode = 'en'): ScannerStrings => {
  return SCANNER_UI_BY_LANG[lang] || SCANNER_UI_BY_LANG.en;
};
