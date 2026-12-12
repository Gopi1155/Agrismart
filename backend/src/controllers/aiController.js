// AI Service Engine (Crop Recommendation & Disease / Virus Detection with Google Gemini AI Integration)
const axios = require('axios');
const fs = require('fs');

// Multi-model Gemini caller with priority order and visual image analysis support
async function callGeminiAi(prompt, imageBase64, mimeType = 'image/jpeg') {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) return null;

  const candidateModels = [
    'gemini-2.5-flash',
    'gemini-flash-latest',
    'gemini-flash-lite-latest',
    'gemini-2.5-pro',
    'gemini-2.5-flash-lite'
  ];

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

  for (const model of candidateModels) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const response = await axios.post(url, {
        contents: [{ parts }],
        generationConfig: {
          responseMimeType: 'application/json'
        }
      }, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 15000
      });

      const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        const parsed = JSON.parse(text);
        return { data: parsed, modelUsed: model };
      }
    } catch (err) {
      console.warn(`[Gemini AI] Model ${model} failed (${err.response?.status || err.message}), trying next model...`);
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

    const apiKey = process.env.AI_API_KEY;

    let aiRecommendations = null;

    if (apiKey) {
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

      const aiResult = await callGeminiAi(prompt);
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

// @desc    AI Crop Disease & Virus Detection
// @route   POST /api/ai/disease-detection
// @access  Public
exports.detectDisease = async (req, res) => {
  try {
    let { cropName, imageBase64, mimeType, notes } = req.body || {};

    if (req.file && fs.existsSync(req.file.path)) {
      try {
        imageBase64 = fs.readFileSync(req.file.path).toString('base64');
        mimeType = req.file.mimetype || 'image/jpeg';
      } catch (fileErr) {
        console.warn('Could not read uploaded leaf file buffer:', fileErr.message);
      }
    }

    const apiKey = process.env.AI_API_KEY;

    let aiDiagnosis = null;

    if (apiKey) {
      const hasImage = Boolean(imageBase64 && typeof imageBase64 === 'string');

      const prompt = `You are an expert plant pathologist, botanist, agronomist, and crop disease & virus specialist for Indian and global agriculture.

CRITICAL MANDATORY INSTRUCTION - SUBJECT VERIFICATION:
${hasImage ? `1. FIRST, CAREFULLY EXAMINE THE ATTACHED IMAGE.
Determine whether the image actually depicts an agricultural crop, plant, leaf, crop foliage, stem, fruit, or farm vegetation.
If the image is NOT a plant, leaf, or agricultural crop (for example: it is a paper notebook, book, handwritten notes/index, document, human, animal, furniture, vehicle, electronics, room, screenshot, or other non-plant object):
You MUST set:
"isLeafOrPlant": false
"detectedObject": "<Accurately name what the image depicts, e.g. 'Paper notebook with handwritten notes', 'Document / Index page', 'Human', 'Vehicle', etc.>"
"rejectionReason": "The uploaded photo is not a plant or crop leaf. Please upload a clear photo of an affected plant leaf or crop for disease diagnosis."
"diseaseName": "NOT_A_PLANT_OR_LEAF"
DO NOT invent or guess a plant disease for non-plant objects under any circumstances!` : `(No image attached; diagnose based on described symptoms).`}

2. ONLY IF "isLeafOrPlant" IS TRUE (or no image attached):
- Identify the crop name: ${cropName ? cropName : 'Determine from the leaf image if visible'}
- Diagnose the disease, virus, pest vector, bacterial blight, fungal infection, nutrient deficiency, or confirm if the plant is healthy.
- Provide key identified symptoms, prevention steps, chemical treatments (with exact dosages/L), and organic remedies.

Respond in valid JSON only with this schema:
{
  "isLeafOrPlant": true,
  "detectedObject": "<Identified subject, e.g. 'Chilli Plant Leaf' or 'Notebook with handwritten text'>",
  "rejectionReason": "<Explanation if isLeafOrPlant is false, otherwise null>",
  "cropName": "<Detected or provided crop name>",
  "diseaseName": "<Specific Disease / Virus / Pest Name OR 'Healthy Plant' OR 'NOT_A_PLANT_OR_LEAF'>",
  "confidence": "<e.g. 96%>",
  "pathogenType": "<Virus / Fungal / Bacterial / Pest Vector / Physiological / Not Applicable>",
  "symptoms": ["<Identified symptom 1>", "<Symptom 2>", "<Symptom 3>"],
  "prevention": ["<Prevention step 1>", "<Step 2>", "<Step 3>"],
  "recommendedAction": "<Guidance for the farmer>",
  "chemicalTreatment": "<Recommended chemical pesticide/fungicide/insecticide and dosage per liter>",
  "organicTreatment": "<Organic / biological remedy, e.g. neem oil, trichoderma>"
}`;

      const aiResult = await callGeminiAi(prompt, imageBase64, mimeType);
      if (aiResult && aiResult.data) {
        // If the uploaded image was rejected as not a leaf/plant
        if (aiResult.data.isLeafOrPlant === false || aiResult.data.diseaseName === 'NOT_A_PLANT_OR_LEAF') {
          return res.json({
            success: true,
            isLeafOrPlant: false,
            detectedObject: aiResult.data.detectedObject || 'Non-plant object (Paper / Document)',
            message: aiResult.data.rejectionReason || 'The uploaded photo was identified as non-plant material. Please upload a clear photo of an affected crop leaf or stem.',
            source: `GEMINI_AI_VISION (${aiResult.modelUsed})`
          });
        }

        if (aiResult.data.diseaseName) {
          aiDiagnosis = {
            ...aiResult.data,
            isLeafOrPlant: true,
            source: `GEMINI_AI_VISION (${aiResult.modelUsed})`
          };
        }
      }
    }

    // Fallback to agronomic knowledge base ONLY if no image was rejected and AI failed
    if (!aiDiagnosis) {
      if (imageBase64) {
        // If an image was uploaded but Gemini was unreachable or couldn't parse it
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
        result = diseaseKnowledgeBase[0]; // default
      }

      aiDiagnosis = {
        isLeafOrPlant: true,
        detectedObject: 'Crop Foliage',
        cropName: result.crop,
        diseaseName: result.diseaseName,
        confidence: result.confidence,
        pathogenType: result.pathogenType || (result.diseaseName.toLowerCase().includes('virus') ? 'Virus' : 'Fungal'),
        symptoms: result.symptoms,
        prevention: result.prevention,
        recommendedAction: result.recommendedAction,
        chemicalTreatment: result.chemicalTreatment || 'Apply recommended broad-spectrum fungicide / bactericide per agronomist dosage.',
        organicTreatment: result.organicTreatment || 'Spray 5ml/L cold-pressed neem oil (10,000 ppm) with mild soap emulsifier.',
        source: 'AGRISMART_DISEASE_ENGINE'
      };
    }

    return res.json({
      success: true,
      isLeafOrPlant: true,
      source: aiDiagnosis.source,
      crop: aiDiagnosis.cropName || cropName || 'General Crop',
      detectedObject: aiDiagnosis.detectedObject || 'Crop Leaf',
      diagnosis: aiDiagnosis,
      canRequestExpertHelp: true,
      expertHelpServiceType: 'AGRICULTURAL_TECHNICAL_ADVICE',
      disclaimer: 'AI disease & virus detection provides agronomic guidance. Confirm with AgriSmart service team for on-field precision treatment.'
    });
  } catch (error) {
    console.error('Disease detection error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
