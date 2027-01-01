// AI Service Engine (Crop Recommendation, Disease Detection & Fertilizer/Product Scanner with Google Gemini AI)
const axios = require('axios');
const fs = require('fs');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { memoryStore } = require('../config/db');
const weatherController = require('./weatherController');
const mandiController = require('./mandiController');

const invokeInternalController = (fn, req) =>
  new Promise((resolve) => {
    const res = {
      statusCode: 200,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(payload) {
        resolve({ status: this.statusCode, data: payload });
      }
    };
    Promise.resolve()
      .then(() => fn(req, res))
      .catch(() => resolve({ status: 500, data: null }));
  });

const AI_LANGUAGE_NAMES = {
  en: 'English',
  te: 'Telugu (తెలుగు)',
  hi: 'Hindi (हिन्दी)',
  ta: 'Tamil (தமிழ்)',
  kn: 'Kannada (ಕನ್ನಡ)',
  ml: 'Malayalam (മലയാളം)',
  mr: 'Marathi (मराठी)',
  bn: 'Bengali (বাংলা)',
  gu: 'Gujarati (ગુજરાતી)',
  pa: 'Punjabi (ਪੰਜਾਬੀ)',
  or: 'Odia (ଓଡ଼ିଆ)',
  as: 'Assamese (অসমীয়া)',
  ur: 'Urdu (اردو)'
};

/**
 * Resolves candidate Gemini API keys for a dedicated analyzer env var first,
 * falling back to shared AI_API_KEY (supports comma-separated backup keys).
 */
const resolveAiApiKeys = (envVarName) => {
  const rawSources = [
    envVarName ? process.env[envVarName] : '',
    process.env.AI_API_KEY
  ];
  const keys = rawSources
    .flatMap((val) => String(val || '').split(','))
    .map((k) => k.trim())
    .filter((k) => k && !k.startsWith('your_'));
  return Array.from(new Set(keys));
};

// Multi-model Gemini caller with priority order, per-analyzer key support, and visual image analysis
async function callGeminiAi(prompt, imageBase64, mimeType = 'image/jpeg', options = {}) {
  const { timeoutMs = 15000, totalTimeoutMs = 18000, maxModels = 5, envKeyName = '' } = options || {};
  const apiKeys = resolveAiApiKeys(envKeyName);
  if (apiKeys.length === 0) return null;

  const deadline = Date.now() + totalTimeoutMs;
  const candidateModels = [
    'gemini-flash-lite-latest',
    'gemini-2.5-flash-lite',
    'gemini-flash-latest',
    'gemini-2.5-flash',
    'gemini-2.5-pro'
  ].slice(0, maxModels);

  const parts = [];

  // If image data is provided, attach as inline multimodal image part
  if (imageBase64 && typeof imageBase64 === 'string') {
    let cleanBase64 = imageBase64;
    let cleanMime = mimeType || 'image/jpeg';
    if (imageBase64.includes(';base64,')) {
      const match = imageBase64.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
      if (match) {
        cleanMime = match[1];
        cleanBase64 = match[2];
      } else {
        cleanBase64 = imageBase64.split(';base64,')[1];
      }
    }
    parts.push({
      inlineData: {
        mimeType: cleanMime,
        data: cleanBase64
      }
    });
  }

  parts.push({ text: prompt });

  for (const apiKey of apiKeys) {
    for (const model of candidateModels) {
      const remainingMs = deadline - Date.now();
      if (remainingMs < 800) return null;
      const effectiveTimeout = Math.min(timeoutMs, remainingMs);
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        const response = await axios.post(url, {
          contents: [{ parts }],
          generationConfig: {
            responseMimeType: 'application/json'
          }
        }, {
          headers: { 'Content-Type': 'application/json' },
          timeout: effectiveTimeout
        });

        const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const parsed = JSON.parse(text);
          return { data: parsed, modelUsed: model };
        }
      } catch (err) {
        const status = err.response?.status;
        console.warn(`[Gemini AI] ${envKeyName || 'AI_API_KEY'} model ${model} failed (${status || err.message}), trying next...`);
        if (status === 401 || status === 403 || status === 429) {
          break;
        }
      }
    }
  }

  return null;
}

// Rule-based agronomic expert knowledge database for fallback when AI is unreachable
const cropRecommendationRules = [
  {
    soilTypes: ['Black Soil', 'Clay Loam'],
    seasons: ['Kharif (Monsoon)', 'All'],
    recommendedCrops: [
      {
        name: 'Cotton',
        variety: 'Bt Cotton / Medium Staple',
        suitableSeason: 'Kharif',
        waterRequirement: 'Moderate (500 - 700 mm)',
        durationDays: 160,
        fertilizerAdvice: 'NPK 120:60:60 kg/ha with Neem Coated Urea in 3 splits',
        expectedYieldPerAcre: '12 - 15 Quintals',
        description: 'Ideal for deep black cotton soil with good drainage.'
      },
      {
        name: 'Paddy / Rice',
        variety: 'BPT 5204 (Samba Mahsuri)',
        suitableSeason: 'Kharif & Rabi',
        waterRequirement: 'High (1200 - 1500 mm)',
        durationDays: 135,
        fertilizerAdvice: 'NPK 100:50:50 kg/ha + Zinc Sulphate 25 kg/ha',
        expectedYieldPerAcre: '25 - 30 Quintals',
        description: 'Highly profitable in delta & canal irrigated clay soils.'
      }
    ]
  },
  {
    soilTypes: ['Red Sandy Loam', 'Alluvial Soil'],
    seasons: ['Rabi (Winter)', 'Kharif (Monsoon)', 'All'],
    recommendedCrops: [
      {
        name: 'Maize (Corn)',
        variety: 'Pioneer 3396 Hybrid',
        suitableSeason: 'Kharif & Rabi',
        waterRequirement: 'Moderate (400 - 500 mm)',
        durationDays: 110,
        fertilizerAdvice: 'NPK 120:60:40 kg/ha',
        expectedYieldPerAcre: '30 - 35 Quintals',
        description: 'Short duration crop with excellent market demand in starch & poultry feed.'
      },
      {
        name: 'Black Gram (Urad Dal)',
        variety: 'LBG-752',
        suitableSeason: 'Rabi',
        waterRequirement: 'Low (250 - 350 mm)',
        durationDays: 85,
        fertilizerAdvice: 'DAP 50 kg/acre + Rhizobium bio-fertilizer',
        expectedYieldPerAcre: '6 - 8 Quintals',
        description: 'Pulse crop that restores soil nitrogen following paddy harvest.'
      }
    ]
  }
];

const diseaseKnowledgeBase = [
  {
    keywords: ['blast', 'spot', 'yellow', 'paddy', 'rice'],
    diseaseName: 'Rice Blast (Pyricularia oryzae)',
    confidence: '94%',
    pathogenType: 'Fungal',
    crop: 'Paddy / Rice',
    symptoms: [
      'Spindle-shaped lesions on leaves with grey centers and dark reddish-brown margins',
      'Nodal rot leading to neck breakage in mature crop',
      'Reduced grain filling and unfilled panicles'
    ],
    prevention: [
      'Avoid excessive application of Nitrogen fertilizers; split applications evenly',
      'Spray Tricyclazole 75% WP @ 0.6g/L or Isoprothiolane 40% EC @ 1.5ml/L',
      'Ensure proper drainage in waterlogged fields'
    ],
    recommendedAction: 'Schedule an AgriSmart Agronomist Soil & Crop Inspection',
    chemicalTreatment: 'Tricyclazole 75% WP @ 0.6g/L or Kasugamycin 3% SL @ 2ml/L',
    organicTreatment: 'Spray Pseudomonas fluorescens @ 10g/L or 5% Neem Seed Kernel Extract (NSKE)'
  },
  {
    keywords: ['wilt', 'leaf curl', 'chilli', 'red chilli', 'curling', 'virus'],
    diseaseName: 'Chilli Leaf Curl Virus (Begomovirus / Whitefly Vector)',
    confidence: '96%',
    pathogenType: 'Virus',
    crop: 'Chilli',
    symptoms: [
      'Upward and downward curling of leaves with stunted bushy plant growth',
      'Thickening of veins and blistering of leaf surface',
      'Drastic reduction in flower setting and fruit size'
    ],
    prevention: [
      'Install yellow and blue sticky traps @ 10-15 traps/acre to trap whiteflies and thrips',
      'Spray Imidacloprid 17.8% SL @ 0.3ml/L or Diafenthiuron 50% WP @ 1.2g/L',
      'Apply cold-pressed neem oil 10,000 ppm @ 3-5ml/L as organic repellent'
    ],
    recommendedAction: 'Book AgriSmart Targeted Pest Control & Vector Elimination Service',
    chemicalTreatment: 'Imidacloprid 17.8% SL @ 0.3ml/L or Acetamiprid 20% SP @ 0.5g/L',
    organicTreatment: 'Neem oil (10,000 ppm) @ 3ml/L + Pongamia pinnata bio-extract @ 2ml/L'
  },
  {
    keywords: ['bollworm', 'hole', 'cotton', 'caterpillar'],
    diseaseName: 'Pink Bollworm Infestation (Pectinophora gossypiella)',
    confidence: '92%',
    pathogenType: 'Pest Vector',
    crop: 'Cotton',
    symptoms: [
      'Rosetted flowers with petals glued together',
      'Entry holes on green bolls sealed with frass',
      'Stained lint and damaged seeds inside bolls'
    ],
    prevention: [
      'Install Pheromone traps @ 5-8 traps/acre for real-time monitoring',
      'Release Trichogramma egg parasitoids @ 60,000/acre in three weekly intervals',
      'Spray Profenofos 50% EC @ 2ml/L or Emamectin Benzoate 5% SG @ 0.4g/L'
    ],
    recommendedAction: 'Request AgriSmart Drone Spraying or Pest Specialist Visit',
    chemicalTreatment: 'Emamectin Benzoate 5% SG @ 0.4g/L or Spinetoram 11.7% SC @ 1ml/L',
    organicTreatment: 'Beauveria bassiana liquid formulation @ 5ml/L during evening hours'
  },
  {
    keywords: ['tomato', 'yellow leaf', 'mosaic', 'curling', 'tylcv'],
    diseaseName: 'Tomato Yellow Leaf Curl Virus (TYLCV)',
    confidence: '97%',
    pathogenType: 'Virus',
    crop: 'Tomato',
    symptoms: [
      'Marked stunting and erect growth habit of infected tomato plants',
      'Leaves curled upward and cupped with interveinal yellowing (chlorosis)',
      'Drastic reduction in fruit setting; flowers drop prematurely'
    ],
    prevention: [
      'Erect fine nylon insect-proof netting (40-50 mesh) in nursery beds',
      'Use yellow sticky traps @ 15 traps/acre to suppress whitefly population',
      'Rogue out and bury virus-infected seedlings immediately'
    ],
    recommendedAction: 'Coordinate with AgriSmart Extension Agent for Integrated Pest & Vector Management',
    chemicalTreatment: 'Spiromesifen 22.9% SC @ 1.25ml/L or Thiamethoxam 25% WG @ 0.3g/L',
    organicTreatment: 'Verticillium lecanii @ 5g/L combined with 2% neem oil emulsion'
  }
];

// @desc    AI Crop Recommendation
// @route   POST /api/ai/crop-recommendation
// @access  Public
exports.recommendCrop = async (req, res) => {
  try {
    const { state, district, soilType, season, waterAvailability, landArea, previousCrop } = req.body;

    const hasCropKey = resolveAiApiKeys('AI_API_KEY_CROP_RECOMMENDATION').length > 0;

    let aiRecommendations = null;

    if (hasCropKey) {
      const prompt = `You are a senior agricultural scientist, agronomist, and soil expert for Indian and global farming.
A farmer has requested crop recommendations for their land with the following parameters:
- State: ${state || 'Andhra Pradesh'}
- District: ${district || 'Guntur'}
- Soil Type: ${soilType || 'Black Soil'}
- Season: ${season || 'Kharif'}
- Water Availability: ${waterAvailability || 'Moderate'}
- Land Area: ${landArea || 2} Acres
- Previous Crop: ${previousCrop || 'None'}

Recommend the top 2-3 most profitable, resilient, and high-yielding crops suited for these conditions.
Respond with JSON only matching this schema:
{
  "recommendedCrops": [
    {
      "name": "<Crop Name>",
      "variety": "<Certified seed variety>",
      "suitableSeason": "<Season>",
      "waterRequirement": "<Low / Moderate / High with mm>",
      "durationDays": 120,
      "fertilizerAdvice": "<NPK split dosage and micronutrient recommendations>",
      "expectedYieldPerAcre": "<e.g. 20-25 Quintals>",
      "description": "<Agronomic justification why this crop thrives in these soil & market conditions>"
    }
  ]
}`;

      const aiResult = await callGeminiAi(prompt, undefined, 'image/jpeg', {
        timeoutMs: 6500,
        totalTimeoutMs: 8500,
        maxModels: 2,
        envKeyName: 'AI_API_KEY_CROP_RECOMMENDATION'
      });
      if (aiResult && aiResult.data && Array.isArray(aiResult.data.recommendedCrops) && aiResult.data.recommendedCrops.length > 0) {
        aiRecommendations = {
          crops: aiResult.data.recommendedCrops,
          source: `GEMINI_AI_MODEL (${aiResult.modelUsed})`
        };
      }
    }

    if (!aiRecommendations) {
      let matches = cropRecommendationRules.find(r => 
        r.soilTypes.includes(soilType) || r.seasons.includes(season)
      );

      if (!matches) {
        matches = cropRecommendationRules[0];
      }

      aiRecommendations = {
        crops: matches.recommendedCrops,
        source: 'AGRISMART_AGRONOMY_ENGINE'
      };
    }

    return res.json({
      success: true,
      source: aiRecommendations.source,
      inputs: { state, district, soilType, season, waterAvailability, landArea, previousCrop },
      recommendations: aiRecommendations.crops,
      disclaimer: 'AI recommendations are provided as agronomic guidance. For exact field testing, request an AgriSmart Soil Testing Service.'
    });
  } catch (error) {
    console.error('Crop recommendation error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    AI Advanced Crop Disease, Severity & Pathology Detection
// @route   POST /api/ai/disease-detection
// @access  Private
exports.detectDisease = async (req, res) => {
  try {
    let {
      cropName,
      imageBase64,
      mimeType,
      notes,
      growthStage = '',
      district = '',
      state = '',
      language = 'en',
      previousScanContext = null
    } = req.body || {};

    if (req.file && fs.existsSync(req.file.path)) {
      try {
        imageBase64 = fs.readFileSync(req.file.path).toString('base64');
        mimeType = req.file.mimetype || 'image/jpeg';
      } catch (fileErr) {
        console.warn('Could not read uploaded leaf file buffer:', fileErr.message);
      }
    }

    const langCode = String(language || 'en').trim().toLowerCase();
    const targetLanguageName = AI_LANGUAGE_NAMES[langCode] || 'English';

    // Pull live district microclimate when available for weather-aware pathology & spread risk
    let liveWeather = null;
    if (district) {
      const wRes = await invokeInternalController(weatherController.getWeather, {
        query: { district, state }
      });
      if (wRes?.data?.success && wRes.data.weather) {
        liveWeather = wRes.data.weather;
      }
    }

    const weatherContext = liveWeather
      ? `District Microclimate (${district}): ${liveWeather.temp}°C, ${liveWeather.condition}, Humidity ${liveWeather.humidity}, Wind ${liveWeather.windSpeed}`
      : 'District Microclimate: Not provided';

    const hasPrevContext = previousScanContext && typeof previousScanContext === 'object' && previousScanContext.diseaseName;
    const progressionPromptBlock = hasPrevContext
      ? `\nCONTINUOUS CROP-HEALTH FOLLOW-UP CONTEXT:
- Plot Name: ${previousScanContext.plotName || 'Monitored Plot'}
- Previous Scan Diagnosis: ${previousScanContext.diseaseName}
- Previous Severity: ${previousScanContext.severityLevel || 'MODERATE'} (${Number(previousScanContext.severityScore ?? 50)}%)
- Days Elapsed Since Last Scan: ${Number(previousScanContext.daysSinceLastScan ?? 1)} day(s)
- Previous Treatment Advised: ${previousScanContext.previousTreatment || 'Not logged'}
- Evaluate whether symptoms show RECOVERY/IMPROVING, STABLE, or WORSENING/ESCALATING progression compared to ${Number(previousScanContext.severityScore ?? 50)}% severity, and include "progressionAssessment" in JSON.`
      : '';

    const hasDiseaseKey = resolveAiApiKeys('AI_API_KEY_DISEASE_DETECTION').length > 0;
    let aiDiagnosis = null;

    if (hasDiseaseKey) {
      const hasImage = Boolean(imageBase64 && typeof imageBase64 === 'string');

      const prompt = `You are a senior agricultural plant pathologist, entomologist, and precision crop diagnostics specialist.
Target Output Language: **${targetLanguageName}** (code: ${langCode})

CRITICAL MANDATORY INSTRUCTION - SUBJECT VERIFICATION:
${hasImage ? `1. FIRST, CAREFULLY EXAMINE THE ATTACHED IMAGE.
Determine whether the image actually depicts an agricultural crop, plant, leaf, crop foliage, stem, fruit, or farm vegetation.
If the image is NOT a plant, leaf, or agricultural crop (for example: it is a paper notebook, book, handwritten notes/index, document, human, animal, furniture, vehicle, electronics, room, screenshot, or other non-plant object):
You MUST set:
"isLeafOrPlant": false
"detectedObject": "<what is actually in the image, written in ${targetLanguageName}>"
"rejectionReason": "<Clear message written ONLY in ${targetLanguageName} explaining the photo is not a crop/leaf and asking for a clear photo of the affected leaf>"
"diseaseName": "NOT_A_PLANT_OR_LEAF"
DO NOT invent or guess a plant disease for non-plant objects under any circumstances!` : `(No image attached; diagnose from crop "${cropName || 'General'}", growth stage "${growthStage || 'Active'}", symptoms "${notes || 'General inspection'}", and microclimate).`}

2. ONLY IF "isLeafOrPlant" IS TRUE (or no image attached):
- Crop: ${cropName ? cropName : 'Determine from the leaf image if visible'}
- Growth Stage: ${growthStage || 'Not specified'}
- Observed Symptoms: ${notes || 'Examine image lesions/discoloration'}
- ${weatherContext}${progressionPromptBlock}
- Provide BOTH core pathology diagnosis AND advanced severity, spread risk under local weather, lookalike differential checks, nutrient deficiency check, and a step-by-step recovery timeline.
- STRICT LANGUAGE RULE: Write ALL text values strictly in **${targetLanguageName}** (keep enum codes severityLevel in {MILD, MODERATE, SEVERE, CRITICAL, HEALTHY} and spreadRisk in {LOW, MEDIUM, HIGH}, plus numbers/units like 96%, 0.6g/L, and JSON keys in English).

Respond in valid JSON only with this exact schema:
{
  "isLeafOrPlant": true,
  "detectedObject": "<Identified subject in ${targetLanguageName}>",
  "rejectionReason": null,
  "cropName": "<Crop name in ${targetLanguageName}>",
  "diseaseName": "<Specific Disease / Virus / Pest Name OR Healthy Plant in ${targetLanguageName}>",
  "confidence": "<e.g. 96%>",
  "pathogenType": "<Virus / Fungal / Bacterial / Pest Vector / Physiological / Nutrient Deficiency in ${targetLanguageName}>",
  "severityLevel": "MILD | MODERATE | SEVERE | CRITICAL | HEALTHY",
  "severityScore": 65,
  "spreadRisk": "LOW | MEDIUM | HIGH",
  "spreadReason": "<How local humidity/temperature affects spread speed in ${targetLanguageName}>",
  "symptoms": ["<Symptom 1 in ${targetLanguageName}>", "<Symptom 2>", "<Symptom 3>"],
  "differentialDiagnoses": ["<Lookalike disease/pest ruled out or monitored 1 in ${targetLanguageName}>", "<Lookalike 2>"],
  "nutritionDeficiencyCheck": "<Check for N/P/K/Zn/Mg/Fe deficiency lookalikes in ${targetLanguageName}>",
  "prevention": ["<Prevention step 1 in ${targetLanguageName}>", "<Step 2>", "<Step 3>"],
  "recommendedAction": "<Immediate guidance in ${targetLanguageName}>",
  "chemicalTreatment": "<Exact chemical pesticide/fungicide and dosage per liter in ${targetLanguageName}>",
  "organicTreatment": "<Organic / biological remedy in ${targetLanguageName}>",
  "recommendedProducts": [
    {
      "name": "<Specific Fertilizer / Fungicide / Pesticide / Bio-input Product Name in ${targetLanguageName}>",
      "category": "FERTILIZER | PESTICIDE | CROP_PROTECTION",
      "activeIngredient": "<Active nutrient or chemical concentration in ${targetLanguageName}>",
      "dosage": "<Exact field dosage in ${targetLanguageName}>",
      "purpose": "<How it helps recover from this disease in ${targetLanguageName}>"
    }
  ],
  "treatmentTimeline": [
    { "day": "<Day 1 in ${targetLanguageName}>", "action": "<Immediate isolation & treatment in ${targetLanguageName}>" },
    { "day": "<Day 3-5 in ${targetLanguageName}>", "action": "<Follow-up check / booster spray in ${targetLanguageName}>" },
    { "day": "<Day 10-14 in ${targetLanguageName}>", "action": "<New leaf recovery & nutrition check in ${targetLanguageName}>" }
  ],
  "progressionAssessment": ${hasPrevContext ? `{
    "trend": "IMPROVING | STABLE | WORSENING",
    "deltaScore": 0,
    "treatmentEffectiveness": "<Whether prior treatment is containing lesions or needs rotation in ${targetLanguageName}>",
    "assessmentSummary": "<Direct progression comparison vs previous ${Number(previousScanContext.severityScore ?? 50)}% scan in ${targetLanguageName}>",
    "nextCheckInDays": 3
  }` : 'null'}
}`;

      const aiResult = await callGeminiAi(prompt, imageBase64, mimeType, {
        timeoutMs: 6500,
        totalTimeoutMs: 8500,
        maxModels: 2,
        envKeyName: 'AI_API_KEY_DISEASE_DETECTION'
      });
      if (aiResult && aiResult.data) {
        if (aiResult.data.isLeafOrPlant === false || aiResult.data.diseaseName === 'NOT_A_PLANT_OR_LEAF') {
          return res.json({
            success: true,
            isLeafOrPlant: false,
            detectedObject: aiResult.data.detectedObject || 'Non-plant object',
            message: aiResult.data.rejectionReason || 'The uploaded photo was identified as non-plant material. Please upload a clear photo of an affected crop leaf or stem.',
            source: `GEMINI_AI_VISION (${aiResult.modelUsed})`
          });
        }

        if (aiResult.data.diseaseName) {
          aiDiagnosis = {
            ...aiResult.data,
            isLeafOrPlant: true,
            weatherContext: liveWeather,
            source: `GEMINI_AI_VISION (${aiResult.modelUsed})`
          };
        }
      }
    }

    // Fallback to agronomic knowledge base ONLY if no image was rejected and AI failed
    if (!aiDiagnosis) {
      if (imageBase64) {
        return res.json({
          success: false,
          isLeafOrPlant: false,
          message: 'Unable to verify leaf image at this moment. Please check your image or enter symptoms manually.'
        });
      }

      let result = diseaseKnowledgeBase.find(d =>
        (cropName && d.crop.toLowerCase().includes(cropName.toLowerCase())) ||
        (notes && d.keywords.some(k => notes.toLowerCase().includes(k)))
      );

      if (!result) {
        result = diseaseKnowledgeBase[0];
      }

      const humVal = parseInt(String(liveWeather?.humidity || '65'), 10) || 65;
      const computedSpreadRisk = humVal >= 75 ? 'HIGH' : humVal >= 55 ? 'MEDIUM' : 'LOW';

      aiDiagnosis = {
        isLeafOrPlant: true,
        detectedObject: 'Crop Foliage',
        cropName: result.crop,
        diseaseName: result.diseaseName,
        confidence: result.confidence,
        pathogenType: result.pathogenType || (result.diseaseName.toLowerCase().includes('virus') ? 'Virus' : 'Fungal'),
        severityLevel: 'MODERATE',
        severityScore: 58,
        spreadRisk: computedSpreadRisk,
        spreadReason: liveWeather
          ? `Live ${district} humidity (${liveWeather.humidity}) & ${liveWeather.temp}°C favor ${computedSpreadRisk.toLowerCase()} pathogen spread.`
          : 'Moderate field humidity favors gradual spread if left untreated.',
        differentialDiagnoses: [
          'Check underside of leaves for whiteflies, mites, or thrips feeding scars.',
          'Rule out early Nitrogen / Zinc deficiency if yellowing starts uniformly on older leaves.'
        ],
        nutritionDeficiencyCheck: 'Verify uniform leaf chlorosis vs patchy lesions; supplement foliar micronutrients if new flushes pale.',
        symptoms: result.symptoms,
        prevention: result.prevention,
        recommendedAction: result.recommendedAction,
        chemicalTreatment: result.chemicalTreatment || 'Apply recommended broad-spectrum fungicide / bactericide per agronomist dosage.',
        organicTreatment: result.organicTreatment || 'Spray 5ml/L cold-pressed neem oil (10,000 ppm) with mild soap emulsifier.',
        recommendedProducts: [
          {
            name: result.pathogenType === 'Virus' ? 'Imidacloprid 17.8% SL (Vector Control)' : 'Tricyclazole 75% WP Fungicide',
            category: 'PESTICIDE',
            activeIngredient: result.chemicalTreatment || 'Targeted crop protection formulation',
            dosage: result.pathogenType === 'Virus' ? '0.3 - 0.5 ml/Litre water' : '0.6 g/Litre water',
            purpose: 'Stops disease/vector spread across healthy surrounding crop foliage.'
          },
          {
            name: 'Cold-Pressed Neem Oil (10,000 ppm)',
            category: 'CROP_PROTECTION',
            activeIngredient: 'Azadirachtin 10,000 ppm Bio-Extract',
            dosage: '3 - 5 ml/Litre water',
            purpose: 'Organic broad-spectrum repellent and bio-shield safe for beneficial insects.'
          },
          {
            name: 'NPK 19-19-19 Water Soluble + Zinc Booster',
            category: 'FERTILIZER',
            activeIngredient: 'Balanced 19% N : 19% P₂O₅ : 19% K₂O + Chelated Zinc',
            dosage: '5 g/Litre foliar spray',
            purpose: 'Accelerates fresh leaf recovery and builds plant immunity after infection.'
          }
        ],
        treatmentTimeline: [
          { day: 'Day 1 (Immediate)', action: 'Remove heavily infected leaves and apply initial targeted spray during cool evening hours.' },
          { day: 'Day 4 - 5', action: 'Inspect fresh shoots for lesion arrest; install yellow/blue sticky traps if vectors persist.' },
          { day: 'Day 10 - 14', action: 'Re-assess canopy recovery and apply balanced foliar nutrition (19-19-19 + micronutrients).' }
        ],
        weatherContext: liveWeather,
        source: 'AGRISMART_DISEASE_ENGINE'
      };
    }

    if (hasPrevContext) {
      const prevScore = Number(previousScanContext.severityScore ?? 50);
      const currScore = Number(aiDiagnosis.severityScore ?? 50);
      const deltaScore = currScore - prevScore;
      const computedTrend = deltaScore <= -5 ? 'IMPROVING' : deltaScore >= 5 ? 'WORSENING' : 'STABLE';
      const existingProg = aiDiagnosis.progressionAssessment && typeof aiDiagnosis.progressionAssessment === 'object'
        ? aiDiagnosis.progressionAssessment
        : {};
      const nextDays = currScore >= 75 ? 2 : currScore >= 40 ? 3 : currScore > 12 ? 5 : 7;

      aiDiagnosis.progressionAssessment = {
        trend: existingProg.trend || computedTrend,
        deltaScore,
        treatmentEffectiveness:
          existingProg.treatmentEffectiveness ||
          (computedTrend === 'IMPROVING'
            ? 'Prior treatment appears to be reducing lesion severity. Continue follow-up protection and balanced foliar nutrition.'
            : computedTrend === 'WORSENING'
            ? 'Severity has increased since the previous check-in. Escalate to targeted active ingredient rotation and prune heavily infected leaves.'
            : 'Infection intensity is currently stable. Complete the scheduled spray cycle and re-scan in a few days.'),
        assessmentSummary:
          existingProg.assessmentSummary ||
          `Severity moved from ${prevScore}% (${previousScanContext.diseaseName}) to ${currScore}% (${aiDiagnosis.diseaseName}) over ${Number(previousScanContext.daysSinceLastScan ?? 1)} day(s).`,
        nextCheckInDays: Number(existingProg.nextCheckInDays || nextDays)
      };
    }

    const searchQueryParts = [
      aiDiagnosis.diseaseName,
      aiDiagnosis.chemicalTreatment,
      aiDiagnosis.organicTreatment,
      ...(Array.isArray(aiDiagnosis.recommendedProducts) ? aiDiagnosis.recommendedProducts.map((p) => p.name) : [])
    ]
      .filter(Boolean)
      .join(' ');

    let matchedCatalogProducts = await findMatchedCatalogProducts({
      productName: searchQueryParts,
      category: 'PESTICIDE',
      query: cropName || ''
    });

    if (!matchedCatalogProducts || matchedCatalogProducts.length === 0) {
      matchedCatalogProducts = await findMatchedCatalogProducts({
        category: 'FERTILIZER',
        query: ''
      });
    }

    return res.json({
      success: true,
      isLeafOrPlant: true,
      source: aiDiagnosis.source,
      crop: aiDiagnosis.cropName || cropName || 'General Crop',
      detectedObject: aiDiagnosis.detectedObject || 'Crop Leaf',
      diagnosis: aiDiagnosis,
      matchedCatalogProducts: matchedCatalogProducts || [],
      canRequestExpertHelp: true,
      expertHelpServiceType: 'AGRICULTURAL_TECHNICAL_ADVICE',
      disclaimer: 'AI disease & virus detection provides agronomic guidance. Confirm with AgriSmart service team for on-field precision treatment.'
    });
  } catch (error) {
    console.error('Disease detection error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Curated Indian Fertilizer, Micronutrient, Pesticide & Seed Knowledge Base
const fertilizerKnowledgeBase = [
  {
    keywords: ['urea', 'neem coated urea', '46%', '46-0-0', 'nitrogen', 'iffco urea', 'kribhco urea', 'nagarjuna'],
    productName: 'Neem Coated Urea (46% Nitrogen)',
    brand: 'IFFCO / KRIBHCO / NFCL / Coromandel',
    category: 'FERTILIZER',
    npkOrActiveIngredient: '46% Nitrogen (N:P:K = 46-0-0)',
    compositionDetails: 'Total Nitrogen (Amide form): 46.0% min | Neem oil coating: slow-release nitrification inhibitor | Moisture: 1.0% max | Biuret: 1.5% max.',
    description: 'India’s primary nitrogen fertilizer with neem-oil coating to slow leaching loss, improve nitrogen uptake efficiency, and boost vigorous green vegetative leaf growth.',
    suitableCrops: ['Paddy / Rice', 'Wheat', 'Maize', 'Cotton', 'Sugarcane', 'Vegetables'],
    recommendedDosage: '45 - 50 kg per acre split across 2–3 doses (basal + tillering + panicle initiation). Never dump entire dose at once.',
    bestApplicationStage: 'Active vegetative growth, tillering, and top-dressing after irrigation or light rain.',
    estimatedMarketPrice: '₹266.50 per 45 kg Govt-subsidized bag (MRP)',
    safetyAndPrecautions: [
      'Apply on moist soil, never onto standing flood water to prevent runoff loss.',
      'Store in dry, raised wooden pallets away from direct moisture (urea absorbs humidity fast).',
      'Excess urea causes lush soft leaves that attract stem borer & leaf blast.'
    ],
    compatibilityNotes: 'Do not store mixed with SSP or CAN for long periods. Compatible for tank-mix foliar spray (1–2%) with water-soluble micronutrients.',
    authenticityCheckTips: [
      'Check govt MRP ₹266.50 (45 kg bag) printed with FCO specification & Neem Coated mark.',
      'Verify uniform white prilled granules with subtle neem aroma — no lumpy chalk dust.'
    ]
  },
  {
    keywords: ['dap', '18-46-0', 'di-ammonium', 'diammonium', 'phosphate', 'gromor dap'],
    productName: 'DAP (Di-Ammonium Phosphate 18-46-0)',
    brand: 'IFFCO / Coromandel Gromor / PPL / GSFC',
    category: 'FERTILIZER',
    npkOrActiveIngredient: '18% Nitrogen (N) + 46% Phosphorus (P₂O₅)',
    compositionDetails: 'Total Nitrogen: 18.0% (Ammoniacal form) | Available Phosphorus (P₂O₅): 46.0% (Water soluble 39.5% min).',
    description: 'Concentrated granular basal fertilizer that builds deep root systems, strong early seedling establishment, tillering, and heavy flowering/pod setting.',
    suitableCrops: ['Paddy / Rice', 'Cotton', 'Chilli', 'Groundnut', 'Soybean', 'Wheat', 'Tomato'],
    recommendedDosage: '50 kg (1 bag) per acre at sowing/transplanting as basal soil placement near the root zone.',
    bestApplicationStage: 'Basal application at sowing or transplanting time (0–10 days).',
    estimatedMarketPrice: '₹1,350 per 50 kg bag (Govt subsidized MRP)',
    safetyAndPrecautions: [
      'Place 2–3 inches below/beside seeds; direct seed contact can scorch germinating sprouts.',
      'Do not apply DAP in standing water or very dry alkaline topsoil.'
    ],
    compatibilityNotes: 'Do NOT physically mix DAP with Zinc Sulphate directly before broadcasting (causes insoluble zinc phosphate); apply Zinc 5–7 days separately.',
    authenticityCheckTips: [
      'Authentic DAP granules are hard, dark brown/blackish grey, and do not crush easily between fingers.',
      'Verify official ₹1,350/50 kg MRP stamp, batch number, and manufacturer FCO license.'
    ]
  },
  {
    keywords: ['mop', 'potash', '0-0-60', 'muriate of potash', 'potassium'],
    productName: 'MOP (Muriate of Potash 0-0-60)',
    brand: 'IPL / Coromandel / ZACL / Chambal',
    category: 'FERTILIZER',
    npkOrActiveIngredient: '60% Potassium Oxide (K₂O = 0-0-60)',
    compositionDetails: 'Water-soluble Potassium (K₂O): 60.0% min | Moisture: 0.5% max | Potassium Chloride base.',
    description: 'Essential potash fertilizer for grain weight, fruit size, sweetness, colour, stalk strength, drought tolerance, and disease resistance.',
    suitableCrops: ['Paddy', 'Banana', 'Sugarcane', 'Cotton', 'Maize', 'Onion', 'Potato'],
    recommendedDosage: '25 - 40 kg per acre (split between basal dose and flowering/grain-filling stage).',
    bestApplicationStage: 'Basal dressing + flowering / panicle initiation / fruit bulking stage.',
    estimatedMarketPrice: '₹1,550 - ₹1,750 per 50 kg bag',
    safetyAndPrecautions: [
      'Avoid MOP in chloride-sensitive crops like Tobacco or high-salinity soils (use SOP 0-0-50 instead).',
      'Store sealed away from humidity to prevent caking.'
    ],
    compatibilityNotes: 'Compatible with Urea and DAP at the time of application; mix just before field spreading.',
    authenticityCheckTips: [
      'Genuine MOP crystals are pink/reddish or white crystalline powder that dissolves clearly in water.',
      'Check FCO registration number & manufacturer hologram on bag seam.'
    ]
  },
  {
    keywords: ['19-19-19', '19:19:19', 'water soluble', 'npk', '20-20-0', '10-26-26', '12-32-16', 'complex'],
    productName: 'NPK Balanced Complex / Water Soluble (19-19-19 / 20-20-0-13)',
    brand: 'IFFCO / Mahadhan / Coromandel / Yara',
    category: 'FERTILIZER',
    npkOrActiveIngredient: 'Balanced N-P-K (19-19-19 WSF or 20-20-0-13 Complex)',
    compositionDetails: 'Equal or customized balance of Nitrogen, Phosphorus & Potassium (+ Sulphur in 20-20-0-13) for vegetative to fruiting vigor.',
    description: 'All-in-one complete nutrition providing rapid uptake via drip fertigation, foliar spray (19-19-19 WSF), or soil basal application (complex granules).',
    suitableCrops: ['Chilli', 'Tomato', 'Cotton', 'Paddy', 'Vegetables', 'Horticulture', 'Banana'],
    recommendedDosage: 'Water-soluble 19-19-19: 5 g/Litre foliar spray or 3–5 kg/acre via drip fertigation. Granular 20-20-0-13: 50 kg/acre soil basal.',
    bestApplicationStage: 'Vegetative branching through early flowering (every 10–15 days for foliar/drip).',
    estimatedMarketPrice: '₹120 - ₹180 per 1 kg WSF pouch | ₹1,250 - ₹1,450 per 50 kg complex bag',
    safetyAndPrecautions: [
      'Spray foliar WSF only in early morning or cool evening hours to avoid leaf scorch.',
      'Do not exceed 0.5–1% foliar spray concentration.'
    ],
    compatibilityNotes: 'Compatible with most neutral fungicides/insecticides; jar-test before mixing with Calcium Nitrate.',
    authenticityCheckTips: [
      '19-19-19 WSF must dissolve 100% completely in a glass of clean water with zero muddy residue.',
      'Check sealed pouch/bag batch date and QR verification code.'
    ]
  },
  {
    keywords: ['nano urea', 'nano dap', 'iffco nano', 'liquid urea', 'liquid fertilizer'],
    productName: 'IFFCO Nano Urea / Nano DAP Liquid',
    brand: 'IFFCO',
    category: 'FERTILIZER',
    npkOrActiveIngredient: '4% Nano Nitrogen / Nano Nitrogen + Phosphorus (8% N + 16% P₂O₅)',
    compositionDetails: 'Nano-sized nutrient particles (20-50 nm) engineered for >80% foliar absorption directly through leaf stomata.',
    description: 'High-efficiency liquid nano fertilizer replacing 1 full 45 kg bag of conventional urea per 500 ml bottle, cutting soil pollution and transport cost.',
    suitableCrops: ['Paddy', 'Wheat', 'Maize', 'Cotton', 'Chilli', 'Vegetables', 'Pulses'],
    recommendedDosage: '2 - 4 ml per Litre of water (approx. 500 ml bottle diluted in 125–200 L water per acre) as foliar spray.',
    bestApplicationStage: 'Two sprays: 30–35 days after sowing (active tillering/branching) & 50–55 days (pre-flowering).',
    estimatedMarketPrice: '₹225 per 500 ml Nano Urea bottle | ₹600 per 500 ml Nano DAP bottle',
    safetyAndPrecautions: [
      'Shake bottle thoroughly before mixing in sprayer tank.',
      'Avoid spraying if rain is expected within 4–6 hours or during harsh midday sun.'
    ],
    compatibilityNotes: 'Safe to mix with water-soluble NPK and Sagrika seaweed extract; avoid harsh alkaline copper fungicides.',
    authenticityCheckTips: [
      'Scan the IFFCO QR hologram on the cap and confirm batch number on iffco.in.',
      'Standard bottle size is 500 ml with official IFFCO embossed seal.'
    ]
  },
  {
    keywords: ['ssp', 'single super phosphate', 'superphosphate', '16%'],
    productName: 'SSP (Single Super Phosphate 16% P₂O₅ + 11% S)',
    brand: 'Coromandel / Zuari / Rama Phosphates',
    category: 'FERTILIZER',
    npkOrActiveIngredient: '16% Phosphorus (P₂O₅) + 11% Sulphur (S) + 19% Calcium',
    compositionDetails: 'Water-soluble Phosphorus: 16% | Secondary Nutrients: 11% Sulphur & 19% Calcium for oilseed & pulse pod filling.',
    description: 'Cost-effective multi-nutrient phosphatic fertilizer ideal for oilseeds, pulses, and sulphur-deficient soils.',
    suitableCrops: ['Groundnut', 'Soybean', 'Mustard', 'Cotton', 'Onion', 'Garlic', 'Pulses'],
    recommendedDosage: '100 - 150 kg per acre incorporated into soil before final ploughing/sowing.',
    bestApplicationStage: 'Basal soil application prior to sowing.',
    estimatedMarketPrice: '₹450 - ₹550 per 50 kg bag',
    safetyAndPrecautions: [
      'Best mixed into root-zone soil during land preparation.',
      'Keep bags dry; damp SSP cakes quickly.'
    ],
    compatibilityNotes: 'Can be applied alongside MOP and organic compost; avoid prolonged pre-mixing with Urea.',
    authenticityCheckTips: [
      'Available in powder and granular forms; verify IS:294 FCO grade mark on bag.'
    ]
  },
  {
    keywords: ['zinc', 'zinc sulphate', 'znso4', 'micronutrient', 'boron'],
    productName: 'Zinc Sulphate Monohydrate (33% Zn) / Heptahydrate (21% Zn)',
    brand: 'Aries Agro / Coromandel / IFFCO',
    category: 'MICRONUTRIENT',
    npkOrActiveIngredient: '33% Zinc + 15% Sulphur (Monohydrate) OR 21% Zinc (Heptahydrate)',
    compositionDetails: 'Chelated or Sulphate Zinc micronutrient preventing Khaira disease in paddy and stunting/rosetting in maize & citrus.',
    description: 'Corrects zinc deficiency yellowing/bronzing in rice, maize, cotton, and citrus while activating auxin growth hormones.',
    suitableCrops: ['Paddy / Rice', 'Maize', 'Wheat', 'Citrus', 'Cotton', 'Chilli'],
    recommendedDosage: 'Soil: 5–10 kg/acre mixed with dry soil/sand. Foliar spray: 2 g/Litre (Chelated Zinc EDTA 12%: 0.5–1 g/L).',
    bestApplicationStage: 'Basal (separate from DAP by 7 days) or foliar spray 20–30 days after transplanting.',
    estimatedMarketPrice: '₹110 - ₹280 per kg depending on grade (Sulphate vs Chelated EDTA)',
    safetyAndPrecautions: [
      'NEVER mix Zinc Sulphate directly with DAP or high-phosphate fertilizers.',
      'Do not exceed foliar dosage above 2 g/L to prevent tip burn.'
    ],
    compatibilityNotes: 'Zinc + 0.5% Urea spray gives faster green-up in rice Khaira correction.',
    authenticityCheckTips: [
      'Check FCO micronutrient state registration code and clear crystal/powder texture.'
    ]
  },
  {
    keywords: ['imidacloprid', 'confidor', 'pesticide', 'insecticide', 'coragen', 'neem oil', 'fungicide', 'mancozeb', 'tricyclazole', 'herbicide', 'glyphosate'],
    productName: 'Agro Crop Protection Input (Pesticide / Fungicide / Neem Bio-Control)',
    brand: 'Bayer / Syngenta / UPL / Dhanuka / FMC',
    category: 'PESTICIDE',
    npkOrActiveIngredient: 'Systemic / Contact Crop Protection Formulation (Check Exact Bottle Label %)',
    compositionDetails: 'Active insecticide/fungicide/bio-pesticide formulation for targeted sucking pests, caterpillars, or fungal blights.',
    description: 'Targeted crop protection formulation. Always match exact active ingredient & target pest/disease before spraying.',
    suitableCrops: ['Chilli', 'Cotton', 'Paddy', 'Tomato', 'Okra', 'Mango'],
    recommendedDosage: 'Standard systemic sprays (e.g. Imidacloprid 17.8% SL): 0.3–0.5 ml/L | Neem oil 10,000 ppm: 3–5 ml/L | Fungicides (Tricyclazole/Mancozeb): 0.6–2.5 g/L. Follow bottle leaflet.',
    bestApplicationStage: 'Early pest/disease onset (ETL threshold) sprayed during calm morning or evening hours.',
    estimatedMarketPrice: '₹180 - ₹950 per 100 ml – 500 ml pack',
    safetyAndPrecautions: [
      'Wear gloves, face mask & full sleeves while mixing and spraying.',
      'Strictly observe Pre-Harvest Interval (PHI) before picking vegetables/fruits.',
      'Check toxicity triangle color on bottle (Green/Blue safer than Yellow/Red) & keep away from children/bees.'
    ],
    compatibilityNotes: 'Perform a small jar test before mixing two chemicals. Avoid spraying during flowering when bees are active.',
    authenticityCheckTips: [
      'Scan the CIB&RC QR code and check batch number & expiry date stamped cleanly on the cap/label.'
    ]
  }
];

const findMatchedCatalogProducts = async ({ productName = '', brand = '', category = '', query = '' }) => {
  const terms = [productName, brand, query]
    .join(' ')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3);

  let catalog = [];
  if (mongoose.connection.readyState === 1) {
    try {
      catalog = await Product.find({ approvedByAdmin: true }).limit(50).lean();
    } catch (e) {
      catalog = [];
    }
  }
  if (!catalog || catalog.length === 0) {
    catalog = memoryStore.products || [];
  }

  return catalog
    .filter((p) => {
      const hay = `${p.name || ''} ${p.brand || ''} ${p.category || ''} ${p.description || ''}`.toLowerCase();
      const termMatch = terms.some((t) => hay.includes(t));
      const catMatch = category && String(p.category || '').toUpperCase() === String(category).toUpperCase();
      return termMatch || (terms.length === 0 && catMatch);
    })
    .slice(0, 4);
};

const SCANNER_MESSAGES = {
  en: {
    missingInput: 'Please capture/upload a fertilizer or product photo, scan a barcode, or enter a product name.',
    photoRetry: 'Could not read the product label clearly right now. Please retake a well-lit photo or type the fertilizer name.',
    unrecognized: 'This barcode or product name could not be verified as a known fertilizer or agro-input. Please capture a clear photo of the bag/bottle front label.'
  },
  te: {
    missingInput: 'దయచేసి ఎరువు/ఉత్పత్తి ఫోటో తీయండి లేదా అప్‌లోడ్ చేయండి, బార్‌కోడ్ స్కాన్ చేయండి లేదా పేరు నమోదు చేయండి.',
    photoRetry: 'ప్రస్తుతం ఉత్పత్తి లేబుల్‌ను స్పష్టంగా చదవలేకపోయాము. మంచి వెలుతురులో ఫోటో తీయండి లేదా ఎరువు పేరు టైప్ చేయండి.',
    unrecognized: 'ఈ బార్‌కోడ్ లేదా పేరు తెలిసిన ఎరువు/వ్యవసాయ ఉత్పత్తిగా నిర్ధారించబడలేదు. దయచేసి బస్తా లేదా బాటిల్ ముందు లేబుల్ ఫోటో తీయండి.'
  },
  hi: {
    missingInput: 'कृपया खाद या उत्पाद की फोटो खींचें/अपलोड करें, बारकोड स्कैन करें, या उत्पाद का नाम दर्ज करें।',
    photoRetry: 'अभी उत्पाद लेबल स्पष्ट पढ़ा नहीं जा सका। कृपया अच्छी रोशनी में दोबारा फोटो लें या खाद का नाम टाइप करें।',
    unrecognized: 'यह बारकोड या उत्पाद नाम किसी ज्ञात खाद या कृषि उत्पाद से मेल नहीं खाता। कृपया पैकेट/बोतल के सामने के लेबल की स्पष्ट फोटो लें।'
  },
  ta: {
    missingInput: 'உரம் அல்லது தயாரிப்பு புகைப்படத்தை எடுக்கவும்/பதிவேற்றவும், பார்கோடை ஸ்கேன் செய்யவும் அல்லது பெயரை உள்ளிடவும்.',
    photoRetry: 'தயாரிப்பு லேபிளை தெளிவாக படிக்க முடியவில்லை. வெளிச்சத்தில் மீண்டும் புகைப்படம் எடுக்கவும் அல்லது பெயரை உள்ளிடவும்.',
    unrecognized: 'இந்த பார்கோடு அல்லது தயாரிப்பு பெயர் அறியப்பட்ட விவசாய உரமாக உறுதிப்படுத்தப்படவில்லை. தயவுசெய்து பையின் முன் லேபிளை புகைப்படம் எடுக்கவும்.'
  },
  kn: {
    missingInput: 'ದಯವಿಟ್ಟು ರಸಗೊಬ್ಬರ ಅಥವಾ ಉತ್ಪನ್ನದ ಫೋಟೋ ತೆಗೆಯಿರಿ/ಅಪ್‌ಲೋಡ್ ಮಾಡಿ, ಬಾರ್‌ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಅಥವಾ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.',
    photoRetry: 'ಪ್ರಸ್ತುತ ಉತ್ಪನ್ನ ಲೇಬಲ್ ಸ್ಪಷ್ಟವಾಗಿ ಓದಲಾಗಲಿಲ್ಲ. ಉತ್ತಮ ಬೆಳಕಿನಲ್ಲಿ ಮತ್ತೆ ಫೋಟೋ ತೆಗೆಯಿರಿ ಅಥವಾ ಹೆಸರನ್ನು ಟೈಪ್ ಮಾಡಿ.',
    unrecognized: 'ಈ ಬಾರ್‌ಕೋಡ್ ಅಥವಾ ಹೆಸರನ್ನು ತಿಳಿದ ರಸಗೊಬ್ಬರ/ಕೃಷಿ ಉತ್ಪನ್ನವಾಗಿ ದೃಢೀಕರಿಸಲಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಚೀಲದ ಮುಂಭಾಗದ ಲೇಬಲ್ ಫೋಟೋ ತೆಗೆಯಿರಿ.'
  },
  ml: {
    missingInput: 'ദയവായി വളം/ഉൽപ്പന്ന ഫോട്ടോ എടുക്കുക അല്ലെങ്കിൽ അപ്‌ലോഡ് ചെയ്യുക, ബാർകോഡ് സ്കാൻ ചെയ്യുക, അല്ലെങ്കിൽ പേര് നൽകുക.',
    photoRetry: 'ഉൽപ്പന്ന ലേബൽ വ്യക്തമായി വായിക്കാൻ കഴിഞ്ഞില്ല. നല്ല വെളിച്ചത്തിൽ വീണ്ടും ഫോട്ടോ എടുക്കുകയോ പേര് ടൈപ്പ് ചെയ്യുകയോ ചെയ്യുക.',
    unrecognized: 'ഈ ബാർകോഡ് അല്ലെങ്കിൽ പേര് അറിയപ്പെടുന്ന കാർഷിക വളമായി സ്ഥിരീകരിക്കാനായില്ല. ദയവായി പായ്ക്കറ്റിന്റെ മുൻവശത്തെ ലേബൽ ഫോട്ടോ എടുക്കുക.'
  },
  mr: {
    missingInput: 'कृपया खत किंवा उत्पादनाचा फोटो काढा/अपलोड करा, बारकोड स्कॅन करा किंवा नाव प्रविष्ट करा.',
    photoRetry: 'उत्पादन लेबल स्पष्ट वाचता आले नाही. कृपया चांगल्या प्रकाशात पुन्हा फोटो काढा किंवा खताचे नाव टाइप करा.',
    unrecognized: 'हा बारकोड किंवा नाव ज्ञात खत किंवा कृषी उत्पादन म्हणून पडताळता आले नाही. कृपया पिशवीच्या समोरील लेबलचा स्पष्ट फोटो काढा.'
  },
  bn: {
    missingInput: 'অনুগ্রহ করে সার বা পণ্যের ছবি তুলুন/আপলোড করুন, বারকোড স্ক্যান করুন অথবা পণ্যের নাম লিখুন।',
    photoRetry: 'এই মুহূর্তে পণ্যের লেবেলটি স্পষ্ট পড়া যায়নি। ভালো আলোতে আবার ছবি তুলুন বা নাম লিখুন।',
    unrecognized: 'এই বারকোড বা পণ্যের নাম কোনো পরিচিত সার বা কৃষি পণ্য হিসেবে যাচাই করা যায়নি। অনুগ্রহ করে প্যাকেটের সামনের লেবেলের স্পষ্ট ছবি তুলুন।'
  },
  gu: {
    missingInput: 'કૃપા કરીને ખાતર/પ્રોડક્ટનો ફોટો લો અથવા અપલોડ કરો, બારકોડ સ્કેન કરો અથવા નામ દાખલ કરો.',
    photoRetry: 'હાલમાં પ્રોડક્ટનું લેબલ સ્પષ્ટ વાંચી શકાયું નથી. કૃપા કરીને પૂરતા અજવાળામાં ફરી ફોટો લો અથવા નામ લખો.',
    unrecognized: 'આ બારકોડ અથવા નામ જાણીતા ખાતર કે કૃષિ ઉત્પાદન તરીકે ચકાસી શકાયું નથી. કૃપા કરીને થેલીના આગળના લેબલનો સ્પષ્ટ ફોટો લો.'
  },
  pa: {
    missingInput: 'ਕਿਰਪਾ ਕਰਕੇ ਖਾਦ ਜਾਂ ਉਤਪਾਦ ਦੀ ਫੋਟੋ ਖਿੱਚੋ/ਅੱਪਲੋਡ ਕਰੋ, ਬਾਰਕੋਡ ਸਕੈਨ ਕਰੋ ਜਾਂ ਨਾਮ ਦਰਜ ਕਰੋ।',
    photoRetry: 'ਇਸ ਵੇਲੇ ਉਤਪਾਦ ਲੇਬਲ ਸਾਫ਼ ਨਹੀਂ ਪੜ੍ਹਿਆ ਜਾ ਸਕਿਆ। ਕਿਰਪਾ ਕਰਕੇ ਚੰਗੀ ਰੋਸ਼ਨੀ ਵਿੱਚ ਦੁਬਾਰਾ ਫੋਟੋ ਖਿੱਚੋ ਜਾਂ ਨਾਮ ਲਿਖੋ।',
    unrecognized: 'ਇਹ ਬਾਰਕੋਡ ਜਾਂ ਨਾਮ ਕਿਸੇ ਜਾਣੀਆਂ-ਪਛਾਣੀਆਂ ਖਾਦਾਂ ਵਿੱਚੋਂ ਪੁਸ਼ਟ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਕਿਰਪਾ ਕਰਕੇ ਬੋਰੀ ਦੇ ਅਗਲੇ ਲੇਬਲ ਦੀ ਸਾਫ਼ ਫੋਟੋ ਖਿੱਚੋ।'
  },
  or: {
    missingInput: 'ଦୟାକରି ସାର କିମ୍ବା ଉତ୍ପାଦର ଫଟୋ ଉଠାନ୍ତୁ/ଅପଲୋଡ୍ କରନ୍ତୁ, ବାରକୋଡ୍ ସ୍କାନ୍ କରନ୍ତୁ କିମ୍ବା ନାମ ଲେଖନ୍ତୁ।',
    photoRetry: 'ବର୍ତ୍ତମାନ ଉତ୍ପାଦ ଲେବଲ୍ ସ୍ପଷ୍ଟ ପଢ଼ିହେଲା ନାହିଁ। ଭଲ ଆଲୋକରେ ପୁଣି ଫଟୋ ଉଠାନ୍ତୁ କିମ୍ବା ନାମ ଟାଇପ୍ କରନ୍ତୁ।',
    unrecognized: 'ଏହି ବାରକୋଡ୍ କିମ୍ବା ନାମ କୌଣସି ଜଣାଶୁଣା ସାର କିମ୍ବା କୃଷି ଉତ୍ପାଦ ଭାବେ ଯାଞ୍ଚ ହୋଇପାରିଲା ନାହିଁ। ଦୟାକରି ବସ୍ତାର ସାମ୍ନା ଲେବଲ୍ର ସ୍ପଷ୍ଟ ଫଟୋ ଉଠାନ୍ତୁ।'
  },
  as: {
    missingInput: 'অনুগ্ৰহ কৰি সাৰ বা সামগ্ৰীৰ ফটো তোলক/আপলোড কৰক, বাৰক’ড স্কেন কৰক বা নাম লিখক।',
    photoRetry: 'এই মুহূৰ্তত সামগ্ৰীৰ লেবেল স্পষ্টকৈ পঢ়িব পৰা নগ’ল। ভাল পোহৰত পুনৰ ফটো তোলক বা নাম লিখক।',
    unrecognized: 'এই বাৰক’ড বা নাম কোনো জনা সাৰ বা কৃষি সামগ্ৰী হিচাপে নিশ্চিত কৰিব পৰা নগ’ল। অনুগ্ৰহ কৰি বেগৰ সন্মুখৰ লেবেলৰ স্পষ্ট ফটো তোলক।'
  },
  ur: {
    missingInput: 'براہ کرم کھاد یا پروڈکٹ کی تصویر لیں/اپ لوڈ کریں، بارکوڈ اسکین کریں یا نام درج کریں۔',
    photoRetry: 'اس وقت پروڈکٹ کا لیبل واضح نہیں پڑھا جا سکا۔ براہ کرم اچھی روشنی میں دوبارہ تصویر لیں یا نام ٹائپ کریں۔',
    unrecognized: 'یہ بارکوڈ یا نام کسی معروف کھاد یا زرعی مصنوعات کے طور پر تصدیق نہیں ہو سکا۔ براہ کرم بیگ کے سامنے والے لیبل کی واضح تصویر لیں۔'
  }
};

// @desc    AI Fertilizer & Agro-Product Scanner (Label, Bag/Bottle Photo & Barcode)
// @route   POST /api/ai/scan-product
// @access  Private
exports.scanProduct = async (req, res) => {
  try {
    let { barcode = '', query = '', imageBase64 = null, mimeType = 'image/jpeg', language = 'en' } = req.body || {};

    if (req.file && fs.existsSync(req.file.path)) {
      try {
        imageBase64 = fs.readFileSync(req.file.path).toString('base64');
        mimeType = req.file.mimetype || 'image/jpeg';
      } catch (fileErr) {
        console.warn('Could not read uploaded product file:', fileErr.message);
      }
    }

    const cleanBarcode = String(barcode || '').trim();
    const cleanQuery = String(query || '').trim();
    const hasImage = Boolean(imageBase64 && typeof imageBase64 === 'string');
    const langCode = String(language || 'en').trim().toLowerCase();
    const targetLanguageName = AI_LANGUAGE_NAMES[langCode] || 'English';
    const localMsgs = SCANNER_MESSAGES[langCode] || SCANNER_MESSAGES.en;

    if (!hasImage && !cleanBarcode && !cleanQuery) {
      return res.status(400).json({
        success: false,
        message: localMsgs.missingInput
      });
    }

    const hasScannerKey = resolveAiApiKeys('AI_API_KEY_PRODUCT_SCANNER').length > 0;
    let scannedProduct = null;

    if (hasScannerKey) {
      const prompt = `You are an expert Indian agricultural scientist, fertilizer quality inspector, and crop-input advisor.
A farmer scanned/uploaded an agricultural product (fertilizer bag, pesticide bottle, micronutrient pack, or seed packet) before or while buying it.

Inputs provided:
- Image attached: ${hasImage ? 'YES' : 'NO'}
- Scanned Barcode / QR / Code: ${cleanBarcode || 'None'}
- Typed / Searched Product Name: ${cleanQuery || 'None'}
- Farmer Preferred Output Language: ${targetLanguageName} (code: ${langCode})

MANDATORY INSTRUCTIONS:
1. SUBJECT & AUTHENTICITY VERIFICATION (DO NOT INVENT DATA):
${hasImage ? `- Examine the image carefully. If it is clearly NOT an agricultural product, fertilizer, pesticide, seed packet, soil conditioner, or farm input (for example: selfie, animal, car, blank wall, notebook, random receipt, or fake/blank bag with no identifiable agro label):
Set "isAgroProduct": false, "detectedObject": "<what is actually in the photo in ${targetLanguageName}>", and "rejectionReason": "<Clear rejection message written ONLY in ${targetLanguageName} explaining it is not an agricultural product and asking to scan the front product label>"` : `- No photo is attached. If the barcode or product name is unknown, fake, random numbers (e.g. 9999999999), gibberish, or NOT a real agricultural fertilizer/pesticide/seed/farm input:
NEVER guess or invent a fertilizer! Set "isAgroProduct": false, "detectedObject": "<scanned code or query>", and "rejectionReason": "<Message written ONLY in ${targetLanguageName} explaining this barcode/name could not be verified as a real agricultural product and asking for a photo of the front label>"`}
2. ONLY IF it IS a real agricultural product:
- Read any visible brand, NPK ratio (e.g. 46% N, 18-46-0, 19-19-19), active ingredient, MRP, batch/FCO number, net weight, or barcode/QR from the packaging.
- STRICT LANGUAGE RULE: Write EVERY descriptive text field ("productName", "detectedObject", "brand", "npkOrActiveIngredient", "compositionDetails", "detectedBarcodeOrBatch", "description", "suitableCrops", "recommendedDosage", "bestApplicationStage", "estimatedMarketPrice", "safetyAndPrecautions", "compatibilityNotes", "authenticityCheckTips") ONLY in **${targetLanguageName}**! Do NOT include English explanations or English fallback phrases like "Not visible on label" when ${targetLanguageName} is not English — write that phrase in ${targetLanguageName} too! Keep only numeric formulas/units/currency (18-46-0, 46% N, ₹, kg, ml/L) and the JSON keys + "category" enum in English.

Respond with valid JSON ONLY matching this exact schema:
{
  "isAgroProduct": true,
  "detectedObject": "<Brief label in ${targetLanguageName}>",
  "rejectionReason": null,
  "productName": "<Full Product Name in ${targetLanguageName}>",
  "brand": "<Brand Name in ${targetLanguageName}>",
  "category": "<FERTILIZER | PESTICIDE | FUNGICIDE | HERBICIDE | MICRONUTRIENT | SEED | BIO_FERTILIZER>",
  "npkOrActiveIngredient": "<Exact NPK or Active Chemical Concentration in ${targetLanguageName}>",
  "compositionDetails": "<Detailed chemical/nutrient contents in ${targetLanguageName}>",
  "detectedBarcodeOrBatch": "<Barcode, FCO code, pack size, or printed MRP if visible, otherwise write 'Not visible on label' translated into ${targetLanguageName}>",
  "description": "<Clear 2-sentence explanation in ${targetLanguageName}>",
  "suitableCrops": ["<Crop 1 in ${targetLanguageName}>", "<Crop 2>", "<Crop 3>", "<Crop 4>"],
  "recommendedDosage": "<Exact dosage per acre / per litre of water in ${targetLanguageName}>",
  "bestApplicationStage": "<Growth stage & timing in ${targetLanguageName}>",
  "estimatedMarketPrice": "<Typical Indian MRP / Govt subsidized price range in ${targetLanguageName}>",
  "safetyAndPrecautions": ["<Precaution 1 in ${targetLanguageName}>", "<Precaution 2>", "<Precaution 3>"],
  "compatibilityNotes": "<Mixing compatibility notes in ${targetLanguageName}>",
  "authenticityCheckTips": ["<Authenticity tip 1 in ${targetLanguageName}>", "<Tip 2>"]
}`;

      const aiResult = await callGeminiAi(prompt, imageBase64, mimeType, {
        timeoutMs: 6500,
        totalTimeoutMs: 8500,
        maxModels: 2,
        envKeyName: 'AI_API_KEY_PRODUCT_SCANNER'
      });
      if (aiResult && aiResult.data) {
        if (aiResult.data.isAgroProduct === false) {
          return res.json({
            success: true,
            isAgroProduct: false,
            detectedObject: aiResult.data.detectedObject || cleanBarcode || cleanQuery || 'Non-agricultural item',
            message: aiResult.data.rejectionReason || localMsgs.unrecognized,
            source: `GEMINI_AI_VISION (${aiResult.modelUsed})`
          });
        }

        if (aiResult.data.productName) {
          scannedProduct = {
            ...aiResult.data,
            isAgroProduct: true,
            source: `GEMINI_AI_VISION (${aiResult.modelUsed})`
          };
        }
      }
    }

    // Fallback to built-in Indian fertilizer & agro-input knowledge base if Gemini failed/offline
    if (!scannedProduct) {
      if (hasImage && !cleanQuery && !cleanBarcode) {
        return res.json({
          success: false,
          isAgroProduct: false,
          message: localMsgs.photoRetry
        });
      }

      const searchHay = `${cleanQuery} ${cleanBarcode}`.toLowerCase();
      let kbMatch = null;
      let bestKeywordLen = 0;
      for (const item of fertilizerKnowledgeBase) {
        for (const kw of item.keywords) {
          if (searchHay.includes(kw) && kw.length > bestKeywordLen) {
            kbMatch = item;
            bestKeywordLen = kw.length;
          }
        }
      }

      if (!kbMatch) {
        return res.json({
          success: true,
          isAgroProduct: false,
          detectedObject: cleanBarcode || cleanQuery || '---',
          message: localMsgs.unrecognized,
          source: 'AGRISMART_PRODUCT_ENGINE'
        });
      }

      scannedProduct = {
        isAgroProduct: true,
        detectedObject: cleanQuery || cleanBarcode || kbMatch.productName,
        detectedBarcodeOrBatch: cleanBarcode || 'Not scanned',
        ...kbMatch,
        source: 'AGRISMART_PRODUCT_ENGINE'
      };
    }

    const matchedCatalogProducts = await findMatchedCatalogProducts({
      productName: scannedProduct.productName,
      brand: scannedProduct.brand,
      category: scannedProduct.category,
      query: cleanQuery
    });

    return res.json({
      success: true,
      isAgroProduct: true,
      source: scannedProduct.source,
      product: scannedProduct,
      matchedCatalogProducts,
      disclaimer: 'Product guidance is for reference. Always cross-check the physical bag/bottle FCO batch, expiry date, and printed MRP before purchasing.'
    });
  } catch (error) {
    console.error('Product scanner error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Predictive Analytics Engine (Weather-Aware Outbreak Risk, Yield & Mandi Price Forecast)
// @route   POST /api/ai/predictive-analytics
// @access  Private
exports.getPredictiveAnalytics = async (req, res) => {
  try {
    const {
      crop = 'Paddy / Rice',
      district = 'Guntur',
      state = 'Andhra Pradesh',
      growthStage = 'Vegetative / Tillering',
      soilMoisture = 'Adequate',
      landArea = 2,
      language = 'en'
    } = req.body || {};

    const cleanCrop = String(crop || 'Paddy / Rice').trim();
    const cleanDistrict = String(district || 'Guntur').trim();
    const cleanState = String(state || 'Andhra Pradesh').trim();
    const langCode = String(language || 'en').trim().toLowerCase();
    const targetLanguageName = AI_LANGUAGE_NAMES[langCode] || 'English';

    // 1. Fetch real live district weather & mandi telemetry in parallel
    const [weatherRes, mandiRes] = await Promise.all([
      invokeInternalController(weatherController.getWeather, {
        query: { district: cleanDistrict, state: cleanState }
      }),
      invokeInternalController(mandiController.getMandiPrices, {
        query: { state: cleanState, district: cleanDistrict, crop: cleanCrop.split('/')[0].trim() }
      })
    ]);

    const liveWeather = weatherRes?.data?.weather || null;
    const mandiRows = mandiRes?.data?.data || [];
    const primaryMandi = mandiRows[0] || null;

    const tempVal = Number(liveWeather?.temp ?? 30);
    const humidityVal = parseInt(String(liveWeather?.humidity || '68'), 10) || 68;
    const windVal = parseFloat(String(liveWeather?.windSpeed || '10')) || 10;
    const condStr = String(liveWeather?.condition || 'Partly Cloudy');
    const rainActive = /rain|drizzle|thunder|storm|shower/i.test(condStr);

    const hasPredictiveKey = resolveAiApiKeys('AI_API_KEY_PREDICTIVE_ANALYTICS').length > 0;
    let analytics = null;

    if (hasPredictiveKey) {
      const prompt = `You are an elite agricultural data scientist, plant epidemiologist, and Indian mandi price forecaster.
Generate a Predictive Analytics & Early Warning forecast using ONLY the farmer's real inputs and real telemetry below.
Target Output Language: **${targetLanguageName}** (code: ${langCode})

Farmer Context & Live Telemetry:
- Crop: ${cleanCrop}
- Location: ${cleanDistrict}, ${cleanState}
- Crop Growth Stage: ${growthStage}
- Field Soil Moisture: ${soilMoisture}
- Farm Area: ${landArea} Acres
- LIVE Weather Telemetry: ${liveWeather ? `${tempVal}°C, ${condStr}, Humidity ${humidityVal}%, Wind ${windVal} km/h, Rain/Clouds: ${liveWeather.rainProbability}` : 'Unavailable (use seasonal norms for district)'}
- LIVE APMC Mandi Data: ${primaryMandi ? `${primaryMandi.commodity} @ ${primaryMandi.market || cleanDistrict}: Modal ₹${primaryMandi.modalPrice}/qtl (Min ₹${primaryMandi.minPrice}, Max ₹${primaryMandi.maxPrice})` : 'No live APMC record returned today for exact crop filter'}

STRICT LANGUAGE RULE:
Write ALL human-readable sentences, names, reasons, windows, and advice ONLY in **${targetLanguageName}**! Keep enum tokens overallRiskLevel/riskLevel/weatherStressLevel in {LOW, MEDIUM, HIGH}, priceTrend in {RISING, STABLE, SOFTENING}, boolean canSprayNow, numbers/units (%, ₹, °C, km/h, ml/L), and JSON keys in English.

Respond with valid JSON ONLY matching this schema:
{
  "overallRiskScore": 62,
  "overallRiskLevel": "LOW | MEDIUM | HIGH",
  "weatherTelemetrySummary": "<Concise summary tying live temp/humidity/wind to crop stress in ${targetLanguageName}>",
  "diseaseOutbreakForecast": [
    {
      "name": "<Likely pest or disease for this crop & weather in ${targetLanguageName}>",
      "riskScore": 74,
      "riskLevel": "LOW | MEDIUM | HIGH",
      "peakWindow": "<e.g. Next 5 - 10 days in ${targetLanguageName}>",
      "triggerCondition": "<Why live humidity/temp triggers it in ${targetLanguageName}>",
      "preventiveAction": "<Actionable preventive spray/trap with dosage in ${targetLanguageName}>"
    }
  ],
  "yieldForecast": {
    "estimatedYieldPerAcre": "<Expected yield per acre in ${targetLanguageName}>",
    "yieldConfidence": "86%",
    "expectedHarvestWindow": "<Days/month window in ${targetLanguageName}>",
    "weatherStressLevel": "LOW | MEDIUM | HIGH",
    "summary": "<Agronomic yield outlook in ${targetLanguageName}>"
  },
  "marketPriceForecast": {
    "currentModalPrice": "${primaryMandi ? `₹${primaryMandi.modalPrice}/qtl` : 'N/A'}",
    "priceTrend": "RISING | STABLE | SOFTENING",
    "predicted7DayOutlook": "<7-14 day price range/outlook in ${targetLanguageName}>",
    "sellingAdvice": "<Practical hold vs sell guidance in ${targetLanguageName}>"
  },
  "sprayingAndIrrigationPlan": {
    "canSprayNow": ${windVal <= 18 && !rainActive},
    "sprayWindowReason": "<Wind/rain safety reason in ${targetLanguageName}>",
    "irrigationAdvice": "<Moisture & temperature-based irrigation plan in ${targetLanguageName}>",
    "next7DaysChecklist": ["<Checklist item 1 in ${targetLanguageName}>", "<Item 2>", "<Item 3>"]
  }
}`;

      const aiResult = await callGeminiAi(prompt, undefined, 'image/jpeg', {
        timeoutMs: 6500,
        totalTimeoutMs: 8500,
        maxModels: 2,
        envKeyName: 'AI_API_KEY_PREDICTIVE_ANALYTICS'
      });
      if (aiResult && aiResult.data && Array.isArray(aiResult.data.diseaseOutbreakForecast)) {
        analytics = {
          ...aiResult.data,
          source: `GEMINI_PREDICTIVE_AI (${aiResult.modelUsed})`
        };
      }
    }

    // Deterministic telemetry-driven predictive fallback (uses live weather & mandi telemetry)
    if (!analytics) {
      const highHum = humidityVal >= 75 || rainActive || /wet|waterlogged/i.test(soilMoisture);
      const hotDry = tempVal >= 34 && humidityVal <= 50;
      const riskScore = Math.min(95, Math.max(18, Math.round((humidityVal * 0.55) + (rainActive ? 22 : 0) + (tempVal > 35 ? 12 : 6))));
      const overallRiskLevel = riskScore >= 70 ? 'HIGH' : riskScore >= 45 ? 'MEDIUM' : 'LOW';

      analytics = {
        overallRiskScore: riskScore,
        overallRiskLevel,
        weatherTelemetrySummary: liveWeather
          ? `${cleanDistrict}: ${tempVal}°C (${condStr}), Humidity ${humidityVal}%, Wind ${windVal} km/h.`
          : `Regional baseline for ${cleanDistrict}, ${cleanState} (${growthStage}).`,
        diseaseOutbreakForecast: [
          {
            name: highHum ? `${cleanCrop} Fungal Blight / Leaf Blast Risk` : `${cleanCrop} Sucking Pest (Whitefly / Thrips) Risk`,
            riskScore,
            riskLevel: overallRiskLevel,
            peakWindow: 'Next 5 - 10 days',
            triggerCondition: highHum
              ? `Elevated humidity (${humidityVal}%) & ${soilMoisture.toLowerCase()} moisture accelerate fungal spore germination.`
              : `Warm ${tempVal}°C temperature & ${humidityVal}% humidity encourage vector multiplication.`,
            preventiveAction: highHum
              ? 'Ensure field drainage; spray preventive Pseudomonas @ 10g/L or Tricyclazole 75% WP @ 0.6g/L before symptoms spread.'
              : 'Install 12-15 yellow/blue sticky traps per acre and spray Neem Oil 10,000 ppm @ 3-5 ml/L.'
          },
          {
            name: hotDry ? 'Heat & Evapotranspiration Stress' : 'Root Rot / Nutrient Leaching Risk',
            riskScore: hotDry ? 64 : Math.max(25, riskScore - 18),
            riskLevel: hotDry ? 'MEDIUM' : 'LOW',
            peakWindow: 'Next 7 - 14 days',
            triggerCondition: hotDry
              ? `High daytime temperature (${tempVal}°C) increases moisture loss.`
              : `Moisture level (${soilMoisture}) requires balanced root-zone aeration.`,
            preventiveAction: hotDry
              ? 'Schedule light irrigation during early morning or evening and apply organic mulch.'
              : 'Split Nitrogen/Urea applications instead of a single heavy basal dump.'
          }
        ],
        yieldForecast: {
          estimatedYieldPerAcre: /paddy|rice/i.test(cleanCrop) ? '24 - 29 Quintals/Acre' : /cotton/i.test(cleanCrop) ? '11 - 14 Quintals/Acre' : '16 - 22 Quintals/Acre',
          yieldConfidence: liveWeather ? '84%' : '76%',
          expectedHarvestWindow: /seedling/i.test(growthStage) ? '75 - 110 days' : /flowering/i.test(growthStage) ? '35 - 55 days' : '45 - 75 days',
          weatherStressLevel: tempVal > 37 || rainActive ? 'HIGH' : tempVal > 33 ? 'MEDIUM' : 'LOW',
          summary: `Estimated across ${landArea} acre(s) in ${cleanDistrict} factoring current ${growthStage} health and weather stress.`
        },
        marketPriceForecast: {
          currentModalPrice: primaryMandi ? `₹${primaryMandi.modalPrice}/qtl (${primaryMandi.market || cleanDistrict})` : 'Check local APMC yard',
          priceTrend: primaryMandi && Number(primaryMandi.maxPrice) > Number(primaryMandi.modalPrice) * 1.08 ? 'RISING' : 'STABLE',
          predicted7DayOutlook: primaryMandi
            ? `Projected ₹${Math.round(primaryMandi.modalPrice * 0.98)} - ₹${Math.round(primaryMandi.modalPrice * 1.06)}/qtl over next 7-14 days.`
            : 'Expected steady demand in district mandis over the next 7-14 days.',
          sellingAdvice: primaryMandi
            ? 'Compare local APMC modal rate vs moisture/grading readiness before dispatch; dry produce cleanly for top-grade price.'
            : 'Track AgriSmart daily Mandi rates and schedule transport once moisture drops below safe storage threshold.'
        },
        sprayingAndIrrigationPlan: {
          canSprayNow: windVal <= 18 && !rainActive,
          sprayWindowReason: rainActive
            ? `Active rain/drizzle (${condStr}) will wash off sprays — wait for dry 6-hour window.`
            : windVal > 18
              ? `Wind speed (${windVal} km/h) is too high for spraying — spray in calm early morning (<15 km/h).`
              : `Wind (${windVal} km/h) & dry sky are suitable for spraying during early morning or evening.`,
          irrigationAdvice: /wet|waterlogged/i.test(soilMoisture) || rainActive
            ? 'Hold irrigation and clear field bunds to drain excess water.'
            : `Maintain light irrigation matching ${tempVal}°C evapotranspiration and ${growthStage} stage.`,
          next7DaysChecklist: [
            `Scout ${cleanCrop} leaf undersides every 2 days at morning.`,
            'Check district Mandi modal price trend before harvesting/booking transport.',
            'Keep balanced foliar nutrition ready if weather stress increases.'
          ]
        },
        source: 'AGRISMART_PREDICTIVE_ENGINE'
      };
    }

    return res.json({
      success: true,
      source: analytics.source,
      inputs: {
        crop: cleanCrop,
        district: cleanDistrict,
        state: cleanState,
        growthStage,
        soilMoisture,
        landArea
      },
      telemetry: {
        weather: liveWeather,
        mandiSample: primaryMandi
      },
      analytics,
      disclaimer: 'Predictive analytics combines live OpenWeather telemetry, APMC Mandi trends, and AI agronomy models for decision support.'
    });
  } catch (error) {
    console.error('Predictive analytics error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Conversational Multilingual AI Voice Assistant across all 13 Indian languages
// @route   POST /api/ai/voice-assistant
// @access  Private (Authenticated users)
exports.askVoiceAssistant = async (req, res) => {
  try {
    const {
      query = '',
      language = 'en',
      district = '',
      state = '',
      role = '',
      history = []
    } = req.body || {};

    const cleanQuery = String(query || '').trim();
    if (!cleanQuery) {
      return res.status(400).json({ success: false, message: 'Please speak or type a question.' });
    }

    const langCode = String(language || req.user?.preferredLanguage || 'en').trim().toLowerCase();
    const targetLanguageName = AI_LANGUAGE_NAMES[langCode] || 'English';
    const cleanDistrict = String(district || req.user?.district || 'Guntur').trim();
    const cleanState = String(state || req.user?.state || 'Andhra Pradesh').trim();
    const userRole = String(role || req.user?.role || 'FARMER').trim().toUpperCase();

    // Detect optional commodity keyword for targeted live Mandi lookup
    const cropHints = ['tomato', 'onion', 'potato', 'rice', 'paddy', 'cotton', 'chilli', 'maize', 'wheat', 'groundnut', 'turmeric', 'banana', 'fish', 'shrimp', 'prawn'];
    const lowerQ = cleanQuery.toLowerCase();
    const matchedCrop = cropHints.find((c) => lowerQ.includes(c)) || '';

    const withFastTimeout = (promise, ms = 1500) =>
      Promise.race([promise, new Promise((resolve) => setTimeout(() => resolve(null), ms))]).catch(() => null);

    const [weatherRes, mandiRes] = await Promise.all([
      withFastTimeout(
        invokeInternalController(weatherController.getWeather, {
          query: { district: cleanDistrict, state: cleanState }
        })
      ),
      withFastTimeout(
        invokeInternalController(mandiController.getMandiPrices, {
          query: { state: cleanState, district: cleanDistrict, ...(matchedCrop ? { crop: matchedCrop } : {}) }
        })
      )
    ]);

    const liveWeather = weatherRes?.data?.weather || null;
    const mandiRows = Array.isArray(mandiRes?.data?.data) ? mandiRes.data.data.slice(0, 4) : [];
    const mandiSnapshot = mandiRows.length > 0
      ? mandiRows.map((m) => `${m.commodity} (${m.market || cleanDistrict}): Modal ₹${m.modalPrice}/qtl`).join('; ')
      : 'No exact live APMC records returned for this filter';

    const recentHistory = Array.isArray(history)
      ? history
          .slice(-4)
          .map((h) => `${h.sender === 'user' ? 'User' : 'Assistant'}: ${String(h.text || '').slice(0, 180)}`)
          .join('\n')
      : '';

    const prompt = `You are AgriSmart AI Voice Assistant, a helpful, concise Indian agricultural advisor supporting all 13 Indian languages.
Target Output Language: **${targetLanguageName}** (code: ${langCode})

User Profile & Live Local Context:
- User Role: ${userRole}
- Location: ${cleanDistrict}, ${cleanState}
- Live Weather: ${liveWeather ? `${liveWeather.temp}°C, ${liveWeather.condition}, Humidity ${liveWeather.humidity}, Wind ${liveWeather.windSpeed}` : 'Unavailable'}
- Live APMC Mandi Rates: ${mandiSnapshot}
${recentHistory ? `\nRecent Conversation:\n${recentHistory}\n` : ''}
User's Spoken/Typed Question:
"${cleanQuery}"

CRITICAL RULES:
1. Write "reply", "spokenText", and all "quickReplies" STRICTLY in **${targetLanguageName}** native script ONLY, EVEN IF the user typed or spoke their question in English or Romanized text. Do NOT respond in English unless target language is English.
2. Keep "reply" practical, clear, and concise (2-5 short sentences or bullet points) so it is easy to read AND easy to listen to aloud.
3. CRITICAL FOR "spokenText": When target language is NOT English, write 100% of "spokenText" in pure ${targetLanguageName} script ONLY with ZERO English A-Z letters — transliterate brand names (like AgriSmart), district names, units (degrees Celsius, percent, kg, ml, quintal, rupees), and medicine names phonetically into ${targetLanguageName} script so Text-to-Speech never switches to English.
4. Set "suggestedRoute" ONLY to one of: "", "/mandi-prices", "/disease-detection", "/predictive-analytics", "/product-scanner", "/crop-recommendation", "/fertilizers", "/equipment", "/services", "/sell-crop", "/consumer-market", "/aquaculture", "/my-requests".

Respond with valid JSON ONLY:
{
  "reply": "<Helpful response in ${targetLanguageName}>",
  "spokenText": "<Plain speech version without markdown/emojis in ${targetLanguageName}>",
  "quickReplies": ["<Short follow-up 1 in ${targetLanguageName}>", "<Short follow-up 2 in ${targetLanguageName}>"],
  "suggestedRoute": "<Optional matching route or empty string>"
}`;

    let result = null;
    let modelUsed = 'AGRISMART_VOICE_FALLBACK';

    if (resolveAiApiKeys('AI_API_KEY_VOICE_ASSISTANT').length > 0) {
      const aiResp = await callGeminiAi(prompt, undefined, 'image/jpeg', {
        timeoutMs: 4800,
        totalTimeoutMs: 6500,
        maxModels: 2,
        envKeyName: 'AI_API_KEY_VOICE_ASSISTANT'
      });
      if (aiResp?.data?.reply) {
        result = aiResp.data;
        modelUsed = aiResp.modelUsed || 'gemini';
      }
    }

    if (!result) {
      const weatherLine = liveWeather
        ? `${cleanDistrict}: ${liveWeather.temp}°C, ${liveWeather.condition}, Humidity ${liveWeather.humidity}.`
        : `${cleanDistrict} weather telemetry is currently refreshing.`;
      const mandiLine = mandiRows[0]
        ? `${mandiRows[0].commodity}: ₹${mandiRows[0].modalPrice}/qtl (${mandiRows[0].market || cleanDistrict}).`
        : '';

      const fallbackReply = /weather|rain|temp|climate|వాతావరణం|వర్షం|मौसम|बारिश|வானிலை|மழை|ಹವಾಮಾನ|ಮಳೆ|കാലാവസ്ഥ|हवामान|আবহাওয়া|હવામાન|ਮੌਸਮ|ପାଣିପାଗ|বতৰ|موسم/i.test(cleanQuery)
        ? `Live Weather in ${weatherLine} Plan spraying during calm, dry hours.`
        : /mandi|price|rate|market|ధర|మండి|మార్కెట్|मंडी|भाव|दाम|விலை|மண்டி|ಬೆಲೆ|ಮಂಡಿ|വില|മണ്ടി|भाव|দাম|ભાવ|ਭਾਅ|ଦର|দাম|منڈی|قیمت/i.test(cleanQuery)
          ? (mandiLine ? `Live Mandi Price: ${mandiLine} Check Mandi Prices page for full district rates.` : `Open Mandi Prices in AgriSmart to check live APMC rates for ${cleanDistrict}.`)
          : `AgriSmart Assistant (${cleanDistrict}): ${weatherLine} ${mandiLine} You can ask about mandi prices, crop diseases, fertilizers, or equipment.`;

      result = {
        reply: fallbackReply,
        spokenText: fallbackReply,
        quickReplies: ['Mandi prices today', 'Weather and spray check', 'Crop advice'],
        suggestedRoute: /mandi|price|ధర|మండి|मंडी|भाव|விலை|ಬೆಲೆ/i.test(cleanQuery)
          ? '/mandi-prices'
          : /disease|leaf|pest|తెగులు|ఆకు|रोग|பூச்சி|ರೋಗ/i.test(cleanQuery)
            ? '/disease-detection'
            : ''
      };
    }

    let reply = String(result.reply || '').trim();
    let spokenText = String(result.spokenText || reply)
      .replace(/[*#_`~>•]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    let quickReplies = Array.isArray(result.quickReplies) ? result.quickReplies.slice(0, 3) : [];

    // Ensure non-English requests ALWAYS reply in the selected Indian script even on fallback or English LLM drift
    if (needsNativeScriptTranslation(reply, langCode)) {
      const [trReply, ...trQuick] = await Promise.all([
        translateMixedTextToTarget(reply, langCode),
        ...quickReplies.map((q) => translateTextViaGoogle(String(q || ''), langCode))
      ]);
      reply = trReply;
      spokenText = trReply.replace(/[*#_`~>•]/g, ' ').replace(/\s+/g, ' ').trim();
      quickReplies = trQuick;
    } else if (langCode !== 'en' && /[A-Za-z]{2,}/.test(spokenText)) {
      spokenText = (await translateMixedTextToTarget(spokenText, langCode))
        .replace(/[*#_`~>•]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    }

    return res.json({
      success: true,
      language: langCode,
      languageName: targetLanguageName,
      reply,
      spokenText,
      quickReplies,
      suggestedRoute: typeof result.suggestedRoute === 'string' ? result.suggestedRoute : '',
      modelUsed
    });
  } catch (error) {
    console.error('Voice assistant error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const needsNativeScriptTranslation = (text, langCode) => {
  const clean = String(text || '').trim();
  if (!clean || !langCode || langCode === 'en') return false;
  const latinCount = (clean.match(/[A-Za-z]/g) || []).length;
  const nonAsciiCount = (clean.match(/[^\x00-\x7F]/g) || []).length;
  return nonAsciiCount === 0 || latinCount > nonAsciiCount * 0.4;
};

const translateMixedTextToTarget = async (rawText, langCode) => {
  let text = String(rawText || '').trim();
  if (!text || langCode === 'en') return text;

  text = text
    .replace(/°\s*C\b/gi, ' degrees Celsius')
    .replace(/\bkm\/h\b/gi, ' km per hour')
    .replace(/\/qtl\b/gi, ' per quintal');

  if (needsNativeScriptTranslation(text, langCode)) {
    text = await translateTextViaGoogle(text, langCode);
  }

  const latinSpans = Array.from(new Set(text.match(/[A-Za-z]{2,}(?:[\s/-]+[A-Za-z]{2,})*/g) || [])).slice(0, 6);
  if (latinSpans.length > 0) {
    const translatedSpans = await Promise.all(
      latinSpans.map(async (span) => [span, await translateTextViaGoogle(span, langCode)])
    );
    for (const [orig, tr] of translatedSpans) {
      if (tr && tr !== orig) {
        text = text.split(orig).join(tr);
      }
    }
  }
  return text;
};

const mapScriptForTts = (text, langCode) => {
  if (langCode === 'or') {
    const odiaSpecial = {
      0x0B5C: 'ड़',
      0x0B5D: 'ढ़',
      0x0B5F: 'य',
      0x0B71: 'व'
    };
    let devanagari = '';
    for (const ch of text) {
      const cp = ch.codePointAt(0);
      if (odiaSpecial[cp]) {
        devanagari += odiaSpecial[cp];
      } else if (cp >= 0x0B00 && cp <= 0x0B7F) {
        devanagari += String.fromCodePoint(cp - 0x0B00 + 0x0900);
      } else {
        devanagari += ch;
      }
    }
    return { ttsLang: 'hi', ttsText: devanagari };
  }
  if (langCode === 'as') {
    return {
      ttsLang: 'bn',
      ttsText: text.replace(/\u09F0/g, 'র').replace(/\u09F1/g, 'ব')
    };
  }
  return { ttsLang: langCode, ttsText: text };
};

const translateTextViaGoogle = async (text, targetLang) => {
  const clean = String(text || '').trim();
  if (!clean || !targetLang || targetLang === 'en') return clean;
  const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

  try {
    const resp = await axios.get('https://translate.googleapis.com/translate_a/single', {
      params: { client: 'gtx', sl: 'auto', tl: targetLang, dt: 't', q: clean },
      headers: { 'User-Agent': ua },
      timeout: 4500
    });
    const parts = Array.isArray(resp.data?.[0]) ? resp.data[0] : null;
    if (parts) {
      const translated = parts.map((seg) => (Array.isArray(seg) ? seg[0] || '' : '')).join('').trim();
      if (translated && translated.toLowerCase() !== clean.toLowerCase()) return translated;
    }
  } catch {
    // Try secondary endpoint
  }

  try {
    const resp = await axios.get('https://clients5.google.com/translate_a/t', {
      params: { client: 'dict-chrome-ex', sl: 'auto', tl: targetLang, q: clean },
      headers: { 'User-Agent': ua },
      timeout: 4500
    });
    const translated = Array.isArray(resp.data?.[0])
      ? String(resp.data[0][0] || '').trim()
      : Array.isArray(resp.data)
        ? String(resp.data[0] || '').trim()
        : '';
    if (translated && translated.toLowerCase() !== clean.toLowerCase()) return translated;
  } catch {
    // Try tertiary endpoint
  }

  try {
    const resp = await axios.get('https://api.mymemory.translated.net/get', {
      params: { q: clean.slice(0, 480), langpair: `en|${targetLang}` },
      headers: { 'User-Agent': ua },
      timeout: 5000
    });
    const translated = String(resp.data?.responseData?.translatedText || '').trim();
    if (
      translated &&
      !/MYMEMORY WARNING/i.test(translated) &&
      translated.toLowerCase() !== clean.toLowerCase()
    ) {
      return translated;
    }
  } catch {
    // Return original if all fallbacks fail
  }

  return clean;
};

const splitTtsChunks = (text, maxLen = 175) => {
  const cleaned = String(text || '')
    .replace(/[*#_`~>•]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return [];

  const chunks = [];
  let remaining = cleaned;
  while (remaining.length > 0 && chunks.length < 6) {
    if (remaining.length <= maxLen) {
      chunks.push(remaining);
      break;
    }
    const slice = remaining.slice(0, maxLen);
    let cut = Math.max(slice.lastIndexOf('।'), slice.lastIndexOf('.'), slice.lastIndexOf('?'), slice.lastIndexOf('!'), slice.lastIndexOf(','));
    if (cut < 40) cut = slice.lastIndexOf(' ');
    if (cut < 20) cut = maxLen;
    chunks.push(remaining.slice(0, cut + 1).trim());
    remaining = remaining.slice(cut + 1).trim();
  }
  return chunks.filter(Boolean);
};

const TTS_SUPPORTED_CODES = new Set(['en', 'te', 'hi', 'ta', 'kn', 'ml', 'mr', 'bn', 'gu', 'pa', 'or', 'as', 'ur']);

// @desc    Multilingual Text-to-Speech audio stream for Voice Assistant
// @route   GET / POST /api/ai/tts
// @access  Public (Rate/length-bounded speech utility; no user/DB access)
exports.synthesizeSpeech = async (req, res) => {
  try {
    const rawText = req.body?.text ?? req.query?.text ?? '';
    const rawLang = req.body?.language ?? req.query?.language ?? req.query?.lang ?? 'en';
    const langCode = String(rawLang || 'en').trim().toLowerCase();
    if (!TTS_SUPPORTED_CODES.has(langCode)) {
      return res.status(422).json({
        success: false,
        unsupported: true,
        message: 'Server TTS audio is unavailable for this script; using browser speech.'
      });
    }

    const preparedInput = await translateMixedTextToTarget(String(rawText || '').slice(0, 800), langCode);
    const { ttsLang, ttsText } = mapScriptForTts(preparedInput, langCode);

    const chunks = splitTtsChunks(ttsText);
    if (chunks.length === 0) {
      return res.status(400).json({ success: false, message: 'Text is required for speech synthesis.' });
    }

    const audioBuffers = [];
    for (const chunk of chunks) {
      let chunkData = null;
      for (const clientName of ['tw-ob', 'gtx']) {
        try {
          const ttsResp = await axios.get('https://translate.google.com/translate_tts', {
            params: { ie: 'UTF-8', client: clientName, tl: ttsLang, q: chunk },
            headers: { 'User-Agent': 'Mozilla/5.0' },
            responseType: 'arraybuffer',
            timeout: 5000
          });
          if (ttsResp.data && ttsResp.data.byteLength > 0) {
            chunkData = Buffer.from(ttsResp.data);
            break;
          }
        } catch {
          // Try next TTS client
        }
      }
      if (chunkData) {
        audioBuffers.push(chunkData);
      }
    }

    if (audioBuffers.length === 0) {
      return res.status(502).json({ success: false, message: 'Could not generate speech audio.' });
    }

    const combined = Buffer.concat(audioBuffers);
    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': combined.length,
      'Cache-Control': 'no-store'
    });
    return res.send(combined);
  } catch (error) {
    console.warn('TTS synthesis fallback error:', error.message);
    return res.status(502).json({ success: false, message: 'Speech audio temporarily unavailable.' });
  }
};

exports.callGeminiAi = callGeminiAi;
exports.resolveAiApiKeys = resolveAiApiKeys;
