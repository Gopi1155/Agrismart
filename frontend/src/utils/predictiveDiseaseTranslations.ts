import { LanguageCode } from '../context/LanguageContext';

export interface PredictiveDiseaseStrings {
  badge: string;
  pageTitle: string;
  pageSubtitle: string;
  tabListAria: string;
  tabDisease: string;
  tabPredictive: string;
  cropLabel: string;
  cropPlaceholder: string;
  growthStageLabel: string;
  symptomsLabel: string;
  symptomsPlaceholder: string;
  openCameraBtn: string;
  uploadPhotoBtn: string;
  changePhotoBtn: string;
  photoHint: string;
  detectBtn: string;
  detectingBtn: string;
  missingDetectInput: string;
  notLeafBadge: string;
  notLeafTitle: string;
  detectedSubjectLabel: string;
  confidenceLabel: string;
  severityTitle: string;
  spreadRiskTitle: string;
  symptomsTitle: string;
  preventionTitle: string;
  chemicalTitle: string;
  organicTitle: string;
  differentialTitle: string;
  nutritionTitle: string;
  timelineTitle: string;
  actionTitle: string;
  checkPredictiveBtn: string;
  expertTitle: string;
  expertDesc: string;
  expertBtn: string;
  expertSubmitting: string;
  recProductsTitle: string;
  recProductsSubtitle: string;
  dosageLabel: string;
  requestAgriShopBtn: string;
  requestingAgriShopBtn: string;
  openFertilizersBtn: string;
  agriShopCatalogTitle: string;
  addToCartBtn: string;
  addedToCartBtn: string;
  // Predictive Analytics tab
  predIntroTitle: string;
  predIntroDesc: string;
  predDistrictLabel: string;
  predStateLabel: string;
  predMoistureLabel: string;
  predLandLabel: string;
  runPredBtn: string;
  runningPredBtn: string;
  liveTelemetryTitle: string;
  overallRiskTitle: string;
  outbreakTitle: string;
  peakWindowLabel: string;
  yieldTitle: string;
  harvestWindowLabel: string;
  stressLabel: string;
  mandiForecastTitle: string;
  currentModalLabel: string;
  sprayPlanTitle: string;
  safeSprayBadge: string;
  avoidSprayBadge: string;
  irrigationLabel: string;
  checklistTitle: string;
  // Camera dialog
  modalTitle: string;
  modalDesc: string;
  captureBtn: string;
  cancelBtn: string;
  closeCameraAria: string;
  cameraUnsupported: string;
  cameraBlocked: string;
  cameraStartFailed: string;
  frameNotReady: string;
  // Voice speech input
  voiceCropAria: string;
  voiceSymptomsAria: string;
  voiceStopAria: string;
  voiceListening: string;
  voiceUnsupported: string;
  voicePermissionDenied: string;
  voiceNoSpeech: string;
  voiceGenericError: string;
  riskLevels: Record<string, string>;
  severityLevels: Record<string, string>;
  trendLabels: Record<string, string>;
}

const en: PredictiveDiseaseStrings = {
  badge: 'AgriVision AI • Intelligent Crop Doctor & Health Monitor',
  pageTitle: 'AgriVision AI – Intelligent Crop Doctor & Predictive Analytics',
  pageSubtitle:
    'Upload or capture crop photos to detect diseases, estimate severity, get treatments, and continuously monitor recovery progression over time alongside live weather forecasts.',
  tabListAria: 'Crop Intelligence Modules',
  tabDisease: 'Advanced Disease Detection',
  tabPredictive: 'Predictive Analytics & Forecasts',
  cropLabel: 'Crop / Plant Name (Optional)',
  cropPlaceholder: 'Auto-Detect or select (e.g. Tomato, Chilli, Paddy)',
  growthStageLabel: 'Crop Growth Stage',
  symptomsLabel: 'Observed Leaf / Plant Symptoms (Optional)',
  symptomsPlaceholder: 'e.g. yellow spots, upward leaf curling, brown lesions, wilting',
  openCameraBtn: 'Live Leaf Camera',
  uploadPhotoBtn: 'Upload / Capture Leaf Photo',
  changePhotoBtn: 'Change Leaf Photo',
  photoHint: 'Supports JPG, PNG, WEBP camera shots up to 10MB',
  detectBtn: 'Run Advanced Disease & Severity Scan',
  detectingBtn: 'Analyzing Foliage & Weather Risk...',
  missingDetectInput: 'Please capture/upload a leaf photo or enter symptoms / crop name to diagnose.',
  notLeafBadge: 'Non-Plant Image Alert',
  notLeafTitle: 'Uploaded Image is Not a Crop Leaf or Plant',
  detectedSubjectLabel: 'Identified Subject',
  confidenceLabel: 'Confidence',
  severityTitle: 'Disease Severity Index',
  spreadRiskTitle: 'Microclimate Spread Risk',
  symptomsTitle: 'Key Identified Symptoms',
  preventionTitle: 'Prevention & Field Control',
  chemicalTitle: 'Recommended Chemical Treatment',
  organicTitle: 'Organic / Biological Remedy',
  differentialTitle: 'Differential Checks (Lookalike Pests & Diseases)',
  nutritionTitle: 'Nutrient Deficiency Cross-Check',
  timelineTitle: 'Day-by-Day Recovery Action Plan',
  actionTitle: 'Agronomist Recommendation',
  checkPredictiveBtn: 'Forecast 14-Day Risk & Price for this Crop',
  expertTitle: 'Need On-Field Agronomist Inspection?',
  expertDesc: 'For severe infestations or drone spraying, dispatch an AgriSmart verified agricultural service specialist to your field.',
  expertBtn: 'Dispatch AgriSmart Service Specialist',
  expertSubmitting: 'Submitting Request...',
  recProductsTitle: 'Recommended Treatment Products & Connected Agri-Shops',
  recProductsSubtitle: 'Order treatment fertilizers, fungicides & pesticides directly via verified AgriSmart Agri-Shops in your district.',
  dosageLabel: 'Dosage',
  requestAgriShopBtn: 'Request via Agri-Shop',
  requestingAgriShopBtn: 'Sending to Agri-Shop...',
  openFertilizersBtn: 'Open Fertilizers & Inputs Store',
  agriShopCatalogTitle: 'Available in Verified AgriSmart Agri-Shops',
  addToCartBtn: 'Add to Cart',
  addedToCartBtn: 'Added',
  predIntroTitle: 'Weather-Aware Outbreak, Yield & Mandi Forecast',
  predIntroDesc: 'Predicts upcoming 7-14 day pest/fungal outbreaks, yield outlook, safe spraying windows, and mandi price trends using live district telemetry.',
  predDistrictLabel: 'District / Station',
  predStateLabel: 'State',
  predMoistureLabel: 'Field Soil Moisture',
  predLandLabel: 'Land Area (Acres)',
  runPredBtn: 'Generate Live Predictive Forecast',
  runningPredBtn: 'Analyzing Live Weather, Mandi & Crop Risk...',
  liveTelemetryTitle: 'Live Weather & Field Telemetry',
  overallRiskTitle: 'Overall Outbreak Risk Score',
  outbreakTitle: '7-14 Day Pest & Disease Outbreak Forecast',
  peakWindowLabel: 'Peak Window',
  yieldTitle: 'Yield & Harvest Outlook',
  harvestWindowLabel: 'Expected Harvest',
  stressLabel: 'Weather Stress',
  mandiForecastTitle: 'Mandi Price & Selling Window',
  currentModalLabel: 'Live APMC Rate',
  sprayPlanTitle: 'Spraying Window & 7-Day Field Plan',
  safeSprayBadge: 'SAFE TO SPRAY',
  avoidSprayBadge: 'HOLD SPRAYING',
  irrigationLabel: 'Irrigation Guidance',
  checklistTitle: 'Next 7-Day Preventive Checklist',
  modalTitle: 'Capture Crop Leaf Photo',
  modalDesc: 'Hold the camera steady close to the affected leaf surface, then tap "Capture & Diagnose Leaf".',
  captureBtn: 'Capture & Diagnose Leaf',
  cancelBtn: 'Cancel',
  closeCameraAria: 'Close leaf camera modal',
  cameraUnsupported: 'Live camera streaming is not supported in this browser. Please use "Upload / Capture Leaf Photo".',
  cameraBlocked: 'Camera permission was blocked. Allow camera access or use "Upload / Capture Leaf Photo".',
  cameraStartFailed: 'Could not start live camera. Please use "Upload / Capture Leaf Photo".',
  frameNotReady: 'Camera frame is not ready yet. Please wait a second and try again.',
  voiceCropAria: 'Speak crop or leaf name',
  voiceSymptomsAria: 'Speak observed leaf or plant symptoms',
  voiceStopAria: 'Stop voice input',
  voiceListening: 'Listening... speak clearly in your selected language.',
  voiceUnsupported: 'Voice speech input is not supported in this browser. Please use Chrome or Edge, or type the details.',
  voicePermissionDenied: 'Microphone permission was denied. Please allow microphone access in your browser settings.',
  voiceNoSpeech: 'No speech detected. Please tap the microphone again and speak clearly.',
  voiceGenericError: 'Could not capture voice input. Please try again or type manually.',
  riskLevels: { LOW: 'LOW RISK', MEDIUM: 'MEDIUM RISK', HIGH: 'HIGH RISK' },
  severityLevels: { HEALTHY: 'HEALTHY', MILD: 'MILD', MODERATE: 'MODERATE', SEVERE: 'SEVERE', CRITICAL: 'CRITICAL' },
  trendLabels: { RISING: 'RISING', STABLE: 'STABLE', SOFTENING: 'SOFTENING' }
};

const te: PredictiveDiseaseStrings = {
  ...en,
  badge: 'AI ముందస్తు విశ్లేషణ & అధునాతన పంట వ్యాధి నిర్ధారణ',
  pageTitle: 'ముందస్తు విశ్లేషణ & అధునాతన తెగుళ్ల నిర్ధారణ',
  pageSubtitle: 'మీ జిల్లా లైవ్ వాతావరణం, మార్కెట్ ధరలు మరియు జెమిని AI విజన్ ద్వారా పంట తెగుళ్లను ముందుగానే అంచనా వేసి, వ్యాధి తీవ్రత & రోజువారీ నివారణ ప్రణాళికను పొందండి.',
  tabListAria: 'పంట విశ్లేషణ విభాగాలు',
  tabDisease: 'అధునాతన తెగుళ్ల నిర్ధారణ',
  tabPredictive: 'ముందస్తు విశ్లేషణ & అంచనాలు',
  cropLabel: 'పంట పేరు (ఐచ్ఛికం)',
  cropPlaceholder: 'ఉదా. టమాటా, మిరప, వరి, పత్తి',
  growthStageLabel: 'పంట పెరుగుదల దశ',
  symptomsLabel: 'గమనించిన ఆకు / మొక్క లక్షణాలు (ఐచ్ఛికం)',
  symptomsPlaceholder: 'ఉదా. పసుపు మచ్చలు, ఆకు ముడత, ఎండిపోవడం',
  openCameraBtn: 'లైవ్ ఆకు కెమెరా',
  uploadPhotoBtn: 'ఆకు ఫోటో అప్‌లోడ్ / తీయండి',
  changePhotoBtn: 'ఫోటో మార్చండి',
  detectBtn: 'వ్యాధి తీవ్రత & నిర్ధారణ పరీక్షించండి',
  detectingBtn: 'ఆకు మరియు వాతావరణ పరిస్థితిని విశ్లేషిస్తున్నాము...',
  missingDetectInput: 'దయచేసి పంట ఆకు ఫోటో అప్‌లోడ్ చేయండి లేదా లక్షణాలు / పంట పేరు నమోదు చేయండి.',
  notLeafBadge: 'పంట ఆకు కాదు హెచ్చరిక',
  notLeafTitle: 'అప్‌లోడ్ చేసిన ఫోటో పంట ఆకు లేదా మొక్క కాదు',
  detectedSubjectLabel: 'గుర్తించిన చిత్రం',
  confidenceLabel: 'ఖచ్చితత్వం',
  severityTitle: 'వ్యాధి తీవ్రత సూచిక',
  spreadRiskTitle: 'వాతావరణ వ్యాప్తి ప్రమాదం',
  symptomsTitle: 'గుర్తించిన ప్రధాన లక్షణాలు',
  preventionTitle: 'నివారణ & పొలం సంరక్షణ',
  chemicalTitle: 'సిఫార్సు చేసిన రసాయన మందు',
  organicTitle: 'సేంద్రీయ / జీవ నివారణ',
  differentialTitle: 'ఇతర పోలి ఉండే తెగుళ్ల తనిఖీ',
  nutritionTitle: 'పోషక లోపం తనిఖీ',
  timelineTitle: 'రోజువారీ చికిత్స & కోలుకునే ప్రణాళిక',
  actionTitle: 'వ్యవసాయ శాస్త్రవేత్త సూచన',
  checkPredictiveBtn: 'ఈ పంటకు 14 రోజుల ముందస్తు ప్రమాదం & ధర చూడండి',
  expertTitle: 'క్షేత్రస్థాయి నిపుణుల సహాయం కావాలా?',
  expertDesc: 'తీవ్రమైన తెగుళ్లు లేదా డ్రోన్ స్ప్రేయింగ్ కోసం AgriSmart నిపుణుడిని పొలానికి పిలవండి.',
  expertBtn: 'AgriSmart నిపుణుడిని పంపండి',
  expertSubmitting: 'అభ్యర్థన పంపుతున్నాము...',
  recProductsTitle: 'సిఫార్సు చేసిన మందులు, ఎరువులు & అగ్రి-షాప్ కనెక్షన్',
  recProductsSubtitle: 'మీ జిల్లాలోని AgriSmart ధృవీకరించబడిన అగ్రి-షాపుల ద్వారా వెంటనే ఎరువులు & తెగుళ్ల మందులను ఆర్డర్ చేయండి.',
  dosageLabel: 'మోతాదు',
  requestAgriShopBtn: 'అగ్రి-షాప్ ద్వారా అభ్యర్థించండి',
  requestingAgriShopBtn: 'అగ్రి-షాప్‌కు పంపుతున్నాము...',
  openFertilizersBtn: 'ఎరువులు & మందుల స్టోర్ తెరవండి',
  agriShopCatalogTitle: 'AgriSmart అగ్రి-షాపులలో అందుబాటులో ఉన్న ఉత్పత్తులు',
  addToCartBtn: 'కార్ట్‌లో వేయండి',
  addedToCartBtn: 'జతచేయబడింది',
  predIntroTitle: 'వాతావరణ ఆధారిత తెగుళ్ల అంచనా, దిగుబడి & మార్కెట్ ధరలు',
  predIntroDesc: 'మీ జిల్లా లైవ్ వాతావరణం ద్వారా రాబోయే 7-14 రోజుల తెగుళ్ల ప్రమాదం, స్ప్రేయింగ్ సమయం, దిగుబడి & మండి ధర అంచనాను చూపుతుంది.',
  predDistrictLabel: 'జిల్లా',
  predStateLabel: 'రాష్ట్రం',
  predMoistureLabel: 'నేల తేమ స్థితి',
  predLandLabel: 'పొలం విస్తీర్ణం (ఎకరాలు)',
  runPredBtn: 'లైవ్ ముందస్తు విశ్లేషణ చూడండి',
  runningPredBtn: 'వాతావరణం, మార్కెట్ & తెగుళ్ల ప్రమాదాన్ని లెక్కిస్తున్నాము...',
  liveTelemetryTitle: 'లైవ్ వాతావరణ & పొలం వివరాలు',
  overallRiskTitle: 'మొత్తం తెగుళ్ల ప్రమాద స్కోరు',
  outbreakTitle: '7-14 రోజుల తెగుళ్ల వ్యాప్తి అంచనా',
  peakWindowLabel: 'గరిష్ట సమయం',
  yieldTitle: 'దిగుబడి & కోత అంచనా',
  harvestWindowLabel: 'కోత సమయం',
  stressLabel: 'వాతావరణ ఒత్తిడి',
  mandiForecastTitle: 'మండి ధర & అమ్మకం సూచన',
  currentModalLabel: 'ప్రస్తుత APMC ధర',
  sprayPlanTitle: 'స్ప్రేయింగ్ సమయం & 7 రోజుల ప్రణాళిక',
  safeSprayBadge: 'స్ప్రే చేయవచ్చు',
  avoidSprayBadge: 'ఇప్పుడు స్ప్రే వద్దు',
  irrigationLabel: 'నీటిపారుదల సూచన',
  checklistTitle: 'వచ్చే 7 రోజుల ముందస్తు జాగ్రత్తలు',
  modalTitle: 'పంట ఆకు ఫోటో తీయండి',
  modalDesc: 'వ్యాధి సోకిన ఆకుపై కెమెరాను ఉంచి "క్యాప్చర్ & నిర్ధారణ" నొక్కండి.',
  captureBtn: 'క్యాప్చర్ & నిర్ధారణ చేయండి',
  cancelBtn: 'రద్దు చేయండి',
  voiceCropAria: 'పంట లేదా ఆకు పేరు మాట్లాడి నమోదు చేయండి',
  voiceSymptomsAria: 'గమనించిన ఆకు లేదా మొక్క లక్షణాలను మాట్లాడి నమోదు చేయండి',
  voiceStopAria: 'వాయిస్ ఇన్‌పుట్ ఆపండి',
  voiceListening: 'వింటున్నాము... దయచేసి మీ ఎంచుకున్న భాషలో స్పష్టంగా మాట్లాడండి.',
  voiceUnsupported: 'ఈ బ్రౌజర్‌లో వాయిస్ స్పీచ్ ఇన్‌పుట్ సపోర్ట్ లేదు. దయచేసి Chrome లేదా Edge ఉపయోగించండి లేదా టైప్ చేయండి.',
  voicePermissionDenied: 'మైక్రోఫోన్ అనుమతి నిరాకరించబడింది. దయచేసి బ్రౌజర్ సెట్టింగ్స్‌లో మైక్రోఫోన్ అనుమతించండి.',
  voiceNoSpeech: 'మాటలు వినిపించలేదు. మైక్రోఫోన్ బటన్ నొక్కి మళ్లీ స్పష్టంగా మాట్లాడండి.',
  voiceGenericError: 'వాయిస్ ఇన్‌పుట్ తీసుకోలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి లేదా టైప్ చేయండి.',
  riskLevels: { LOW: 'తక్కువ ప్రమాదం', MEDIUM: 'మధ్యస్థ ప్రమాదం', HIGH: 'అధిక ప్రమాదం' },
  severityLevels: { HEALTHY: 'ఆరోగ్యకరం', MILD: 'స్వల్పం', MODERATE: 'మధ్యస్థం', SEVERE: 'తీవ్రం', CRITICAL: 'అత్యవసరం' },
  trendLabels: { RISING: 'పెరుగుతోంది', STABLE: 'స్థిరం', SOFTENING: 'తగ్గుముఖం' }
};

const hi: PredictiveDiseaseStrings = {
  ...en,
  badge: 'AI पूर्वानुमान विश्लेषण एवं उन्नत रोग निदान',
  pageTitle: 'पूर्वानुमान विश्लेषण और उन्नत रोग पहचान',
  pageSubtitle: 'जिले के लाइव मौसम, मंडी रुझान और जेमिनी विज़न AI से फसल रोगों का पूर्वानुमान लगाएं और गंभीरता व दिन-प्रतिदिन उपचार योजना पाएं।',
  tabDisease: 'उन्नत रोग पहचान',
  tabPredictive: 'पूर्वानुमान विश्लेषण',
  cropLabel: 'फसल का नाम (वैकल्पिक)',
  growthStageLabel: 'फसल की अवस्था',
  symptomsLabel: 'देखे गए लक्षण (वैकल्पिक)',
  openCameraBtn: 'लाइव पत्ती कैमरा',
  uploadPhotoBtn: 'पत्ती की फोटो अपलोड / खींचें',
  changePhotoBtn: 'फोटो बदलें',
  detectBtn: 'उन्नत रोग एवं गंभीरता जांचें',
  detectingBtn: 'पत्ती व मौसम जोखिम की जांच हो रही है...',
  notLeafBadge: 'गैर-पौधा छवि चेतावनी',
  notLeafTitle: 'अपलोड की गई तस्वीर फसल की पत्ती नहीं है',
  severityTitle: 'रोग गंभीरता सूचकांक',
  spreadRiskTitle: 'मौसम आधारित फैलाव जोखिम',
  symptomsTitle: 'मुख्य लक्षण',
  preventionTitle: 'रोकथाम एवं खेत प्रबंधन',
  chemicalTitle: 'अनुशंसित रासायनिक उपचार',
  organicTitle: 'जैविक / प्राकृतिक उपचार',
  differentialTitle: 'समान दिखने वाले रोगों की जांच',
  nutritionTitle: 'पोषक तत्व कमी जांच',
  timelineTitle: 'दिन-प्रतिदिन सुधार कार्य योजना',
  checkPredictiveBtn: 'इस फसल का 14-दिन जोखिम व भाव देखें',
  expertBtn: 'AgriSmart विशेषज्ञ को बुलाएं',
  recProductsTitle: 'अनुशंसित उपचार उत्पाद एवं एग्री-शॉप कनेक्शन',
  recProductsSubtitle: 'अपने जिले के सत्यापित AgriSmart एग्री-शॉप से तुरंत खाद, कीटनाशक और फफूंदनाशी मंगाएं।',
  dosageLabel: 'खुराक',
  requestAgriShopBtn: 'एग्री-शॉप से मंगाएं',
  requestingAgriShopBtn: 'एग्री-शॉप को भेजा जा रहा है...',
  openFertilizersBtn: 'उर्वरक और कृषि स्टोर खोलें',
  agriShopCatalogTitle: 'AgriSmart एग्री-शॉप में उपलब्ध उत्पाद',
  addToCartBtn: 'कार्ट में जोड़ें',
  addedToCartBtn: 'जोड़ा गया',
  predIntroTitle: 'मौसम आधारित रोग पूर्वानुमान, उपज व मंडी भाव अनुमान',
  predDistrictLabel: 'जिला',
  predStateLabel: 'राज्य',
  predMoistureLabel: 'खेत की नमी',
  predLandLabel: 'भूमि क्षेत्र (एकड़)',
  runPredBtn: 'लाइव पूर्वानुमान रिपोर्ट बनाएं',
  runningPredBtn: 'लाइव मौसम, मंडी व रोग जोखिम की गणना हो रही है...',
  liveTelemetryTitle: 'लाइव मौसम एवं खेत टेलीमेट्री',
  overallRiskTitle: 'कुल प्रकोप जोखिम स्कोर',
  outbreakTitle: '7-14 दिन कीट एवं रोग पूर्वानुमान',
  yieldTitle: 'उपज एवं कटाई अनुमान',
  mandiForecastTitle: 'मंडी भाव व बिक्री समय',
  sprayPlanTitle: 'छिड़काव समय व 7-दिन कार्य योजना',
  safeSprayBadge: 'छिड़काव सुरक्षित',
  avoidSprayBadge: 'अभी छिड़काव टालें',
  captureBtn: 'फोटो लें और निदान करें',
  cancelBtn: 'रद्द करें',
  voiceCropAria: 'फसल या पत्ती का नाम बोलकर दर्ज करें',
  voiceSymptomsAria: 'देखे गए पत्ती या पौधे के लक्षण बोलकर दर्ज करें',
  voiceStopAria: 'वॉइस इनपुट रोकें',
  voiceListening: 'सुन रहे हैं... कृपया अपनी चुनी हुई भाषा में स्पष्ट बोलें।',
  voiceUnsupported: 'इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं है। कृपया Chrome या Edge का उपयोग करें या टाइप करें।',
  voicePermissionDenied: 'माइक्रोफ़ोन अनुमति अस्वीकार कर दी गई है। कृपया ब्राउज़र सेटिंग्स में माइक्रोफ़ोन की अनुमति दें।',
  voiceNoSpeech: 'कोई आवाज़ नहीं मिली। कृपया माइक दबाकर दोबारा स्पष्ट बोलें।',
  voiceGenericError: 'वॉइस इनपुट कैप्चर नहीं हो सका। कृपया पुनः प्रयास करें या टाइप करें।',
  riskLevels: { LOW: 'कम जोखिम', MEDIUM: 'मध्यम जोखिम', HIGH: 'उच्च जोखिम' },
  severityLevels: { HEALTHY: 'स्वस्थ', MILD: 'हल्का', MODERATE: 'मध्यम', SEVERE: 'गंभीर', CRITICAL: 'अति गंभीर' },
  trendLabels: { RISING: 'बढ़ रहा है', STABLE: 'स्थिर', SOFTENING: 'नरमी' }
};

const ta: PredictiveDiseaseStrings = {
  ...en,
  badge: 'AI முன்கணிப்பு பகுப்பாய்வு & மேம்பட்ட நோய் கண்டறிதல்',
  pageTitle: 'முன்கணிப்பு பகுப்பாய்வு & நோய் கண்டறிதல்',
  tabDisease: 'மேம்பட்ட நோய் கண்டறிதல்',
  tabPredictive: 'முன்கணிப்பு பகுப்பாய்வு',
  openCameraBtn: 'நேரடி இலை கேமரா',
  uploadPhotoBtn: 'இலை புகைப்படம் பதிவேற்றவும்',
  detectBtn: 'மேம்பட்ட நோய் மற்றும் தீவிரத்தை சோதி',
  runPredBtn: 'நேரடி முன்கணிப்பு அறிக்கையை உருவாக்கு',
  severityTitle: 'நோய் தீவிர அளவு',
  spreadRiskTitle: 'வானிலை பரவல் அபாயம்',
  timelineTitle: 'நாள் வாரியான மீட்பு திட்டம்',
  captureBtn: 'படம் பிடித்து கண்டறி',
  cancelBtn: 'ரத்து செய்',
  riskLevels: { LOW: 'குறைந்த அபாயம்', MEDIUM: 'நடுத்தர அபாயம்', HIGH: 'அதிக அபாயம்' }
};

const kn: PredictiveDiseaseStrings = {
  ...en,
  badge: 'AI ಮುನ್ನೋಟ ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ಸುಧಾರಿತ ರೋಗ ಪತ್ತೆ',
  pageTitle: 'ಮುನ್ನೋಟ ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ರೋಗ ಪತ್ತೆ',
  tabDisease: 'ಸುಧಾರಿತ ರೋಗ ಪತ್ತೆ',
  tabPredictive: 'ಮುನ್ನೋಟ ವಿಶ್ಲೇಷಣೆ',
  openCameraBtn: 'ಲೈವ್ ಎಲೆ ಕ್ಯಾಮೆರಾ',
  uploadPhotoBtn: 'ಎಲೆ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ / ತೆಗೆಯಿರಿ',
  detectBtn: 'ರೋಗ ಮತ್ತು ತೀವ್ರತೆ ಪರೀಕ್ಷಿಸಿ',
  runPredBtn: 'ಲೈವ್ ಮುನ್ನೋಟ ವರದಿ ಪಡೆಯಿರಿ',
  captureBtn: 'ಫೋಟೋ ತೆಗೆದು ಪತ್ತೆ ಹಚ್ಚಿ',
  cancelBtn: 'ರದ್ದುಮಾಡಿ',
  riskLevels: { LOW: 'ಕಡಿಮೆ ಅಪಾಯ', MEDIUM: 'ಮಧ್ಯಮ ಅಪಾಯ', HIGH: 'ಹೆಚ್ಚಿನ ಅಪಾಯ' }
};

const ml: PredictiveDiseaseStrings = {
  ...en,
  badge: 'AI പ്രവചന വിശകലനവും രോഗനിർണയവും',
  pageTitle: 'പ്രവചന വിശകലനം & വിപുലമായ രോഗനിർണയം',
  tabDisease: 'വിപുലമായ രോഗനിർണയം',
  tabPredictive: 'പ്രവചന വിശകലനം',
  openCameraBtn: 'ലൈവ് ഇല ക്യാമറ',
  uploadPhotoBtn: 'ഇല ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യുക',
  detectBtn: 'രോഗവും തീവ്രതയും പരിശോധിക്കുക',
  runPredBtn: 'തത്സമയ പ്രവചന റിപ്പോർട്ട് സൃഷ്ടിക്കുക',
  captureBtn: 'ഫോട്ടോ എടുത്ത് പരിശോധിക്കുക',
  cancelBtn: 'റദ്ദാക്കുക'
};

const mr: PredictiveDiseaseStrings = {
  ...en,
  badge: 'AI भविष्यवेधी विश्लेषण व प्रगत रोग निदान',
  pageTitle: 'भविष्यवेधी विश्लेषण आणि प्रगत रोग निदान',
  tabDisease: 'प्रगत रोग निदान',
  tabPredictive: 'भविष्यवेधी विश्लेषण',
  openCameraBtn: 'लाइव्ह पान कॅमेरा',
  uploadPhotoBtn: 'पानाचा फोटो अपलोड / काढा',
  detectBtn: 'रोग व तीव्रता तपासणी करा',
  runPredBtn: 'लाइव्ह अंदाज अहवाल तयार करा',
  captureBtn: 'फोटो काढा व निदान करा',
  cancelBtn: 'रद्द करा'
};

const bn: PredictiveDiseaseStrings = {
  ...en,
  badge: 'AI পূর্বাভাস বিশ্লেষণ ও উন্নত রোগ শনাক্তকরণ',
  pageTitle: 'পূর্বাভাস বিশ্লেষণ ও উন্নত রোগ শনাক্তকরণ',
  tabDisease: 'উন্নত রোগ শনাক্তকরণ',
  tabPredictive: 'পূর্বাভাস বিশ্লেষণ',
  openCameraBtn: 'লাইভ পাতা ক্যামেরা',
  uploadPhotoBtn: 'পাতার ছবি আপলোড / তুলুন',
  detectBtn: 'উন্নত রোগ ও তীব্রতা পরীক্ষা করুন',
  runPredBtn: 'লাইভ পূর্বাভাস রিপোর্ট তৈরি করুন',
  captureBtn: 'ছবি তুলে শনাক্ত করুন',
  cancelBtn: 'বাতিল করুন'
};

const gu: PredictiveDiseaseStrings = {
  ...en,
  badge: 'AI આગાહી વિશ્લેષણ અને અદ્યતન રોગ ઓળખ',
  pageTitle: 'આગાહી વિશ્લેષણ અને અદ્યતન રોગ ઓળખ',
  tabDisease: 'અદ્યતન રોગ ઓળખ',
  tabPredictive: 'આગાહી વિશ્લેષણ',
  openCameraBtn: 'લાઈવ પાન કેમેરા',
  uploadPhotoBtn: 'પાનનો ફોટો અપલોડ / લો',
  detectBtn: 'રોગ અને ગંભીરતા તપાસો',
  runPredBtn: 'લાઈવ આગાહી રિપોર્ટ બનાવો',
  captureBtn: 'ફોટો પાડી તપાસો',
  cancelBtn: 'રદ કરો'
};

const pa: PredictiveDiseaseStrings = {
  ...en,
  badge: 'AI ਭਵਿੱਖਬਾਣੀ ਵਿਸ਼ਲੇਸ਼ਣ ਅਤੇ ਉੱਨਤ ਬਿਮਾਰੀ ਪਛਾਣ',
  pageTitle: 'ਭਵਿੱਖਬਾਣੀ ਵਿਸ਼ਲੇਸ਼ਣ ਅਤੇ ਉੱਨਤ ਬਿਮਾਰੀ ਪਛਾਣ',
  tabDisease: 'ਉੱਨਤ ਬਿਮਾਰੀ ਪਛਾਣ',
  tabPredictive: 'ਭਵਿੱਖਬਾਣੀ ਵਿਸ਼ਲੇਸ਼ਣ',
  openCameraBtn: 'ਲਾਈਵ ਪੱਤਾ ਕੈਮਰਾ',
  uploadPhotoBtn: 'ਪੱਤੇ ਦੀ ਫੋਟੋ ਅੱਪਲੋਡ / ਖਿੱਚੋ',
  detectBtn: 'ਬਿਮਾਰੀ ਅਤੇ ਗੰਭੀਰਤਾ ਦੀ ਜਾਂਚ ਕਰੋ',
  runPredBtn: 'ਲਾਈਵ ਭਵਿੱਖਬਾਣੀ ਰਿਪੋਰਟ ਬਣਾਓ',
  captureBtn: 'ਫੋਟੋ ਖਿੱਚੋ ਅਤੇ ਜਾਂਚ ਕਰੋ',
  cancelBtn: 'ਰੱਦ ਕਰੋ'
};

const orLang: PredictiveDiseaseStrings = {
  ...en,
  badge: 'AI ପୂର୍ବାନୁମାନ ବିଶ୍ଳେଷଣ ଏବଂ ଉନ୍ନତ ରୋଗ ଚିହ୍ନଟ',
  pageTitle: 'ପୂର୍ବାନୁମାନ ବିଶ୍ଳେଷଣ ଏବଂ ଉନ୍ନତ ରୋଗ ଚିହ୍ନଟ',
  tabDisease: 'ଉନ୍ନତ ରୋଗ ଚିହ୍ନଟ',
  tabPredictive: 'ପୂର୍ବାନୁମାନ ବିଶ୍ଳେଷଣ',
  openCameraBtn: 'ଲାଇଭ୍ ପତ୍ର କ୍ୟାମେରା',
  uploadPhotoBtn: 'ପତ୍ର ଫଟୋ ଅପଲୋଡ୍ / ଉଠାନ୍ତୁ',
  detectBtn: 'ରୋଗ ଏବଂ ଗମ୍ଭୀରତା ଯାଞ୍ଚ କରନ୍ତୁ',
  runPredBtn: 'ଲାଇଭ୍ ପୂର୍ବାନୁମାନ ରିପୋର୍ଟ ପ୍ରସ୍ତୁତ କରନ୍ତୁ',
  captureBtn: 'ଫଟୋ ଉଠାଇ ପରୀକ୍ଷା କରନ୍ତୁ',
  cancelBtn: 'ବାତିଲ୍ କରନ୍ତୁ'
};

const asLang: PredictiveDiseaseStrings = {
  ...en,
  badge: 'AI ভৱিষ্যদ্বাণী বিশ্লেষণ আৰু উন্নত ৰোগ নিৰ্ণয়',
  pageTitle: 'ভৱিষ্যদ্বাণী বিশ্লেষণ আৰু উন্নত ৰোগ নিৰ্ণয়',
  tabDisease: 'উন্নত ৰোগ নিৰ্ণয়',
  tabPredictive: 'ভৱিষ্যদ্বাণী বিশ্লেষণ',
  openCameraBtn: 'লাইভ পাত কেমেৰা',
  uploadPhotoBtn: 'পাতৰ ফটো আপলোড / তোলক',
  detectBtn: 'ৰোগ আৰু তীব্ৰতা পৰীক্ষা কৰক',
  runPredBtn: 'লাইভ ভৱিষ্যদ্বাণী প্ৰতিবেদন চাওক',
  captureBtn: 'ফটো তুলি পৰীক্ষা কৰক',
  cancelBtn: 'বাতিল কৰক'
};

const ur: PredictiveDiseaseStrings = {
  ...en,
  badge: 'AI پیش گوئی تجزیہ اور جدید بیماری کی شناخت',
  pageTitle: 'پیش گوئی تجزیہ اور جدید بیماری کی شناخت',
  tabDisease: 'جدید بیماری کی شناخت',
  tabPredictive: 'پیش گوئی تجزیہ',
  openCameraBtn: 'لائیو پتہ کیمرہ',
  uploadPhotoBtn: 'پتے کی تصویر اپ لوڈ / لیں',
  detectBtn: 'بیماری اور شدت کی جانچ کریں',
  runPredBtn: 'لائیو پیش گوئی رپورٹ تیار کریں',
  captureBtn: 'تصویر لیں اور تشخیص کریں',
  cancelBtn: 'منسوخ کریں'
};

const BY_LANG: Record<LanguageCode, PredictiveDiseaseStrings> = {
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

export const getPredictiveDiseaseStrings = (lang: LanguageCode = 'en'): PredictiveDiseaseStrings => {
  return BY_LANG[lang] || BY_LANG.en;
};
