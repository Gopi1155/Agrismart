// Govt Schemes, Subsidies & Crop Insurance (PMFBY / PM-KISAN / PM-KUSUM / PMMSY) Advisor
const axios = require('axios');
const { callGeminiAi, resolveAiApiKeys } = require('./aiController');
const { getCachedValue, setCachedValue } = require('../utils/dbCache');

// 15-minute L1 memory + L2 MongoDB TTL cache for data.gov.in / myScheme / AI live responses
const LIVE_SCHEMES_TTL_MS = 15 * 60 * 1000;

const SCHEMES_CATALOG = [
  {
    id: 'pmfby-crop-insurance',
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    shortTag: 'Crop Insurance',
    scope: 'CENTRAL',
    targetRoles: ['FARMER'],
    category: 'INSURANCE',
    subsidySummary: 'Farmer pays only 2% (Kharif), 1.5% (Rabi), or 5% (Commercial/Horticulture); rest premium paid by Govt.',
    benefitEstimatePerAcre: 32000,
    deadlineWindow: 'Kharif cutoff: 31 July | Rabi cutoff: 31 December',
    portalUrl: 'https://pmfby.gov.in/',
    eligibilityRules: 'All farmers including sharecroppers and tenant farmers growing notified crops in notified areas.',
    requiredDocuments: [
      'Aadhaar Card (linked to mobile & bank)',
      'Land Record / Pattadar Passbook / Adangal or Tenant Agreement',
      'Bank Account Passbook (IFSC for claim DBT)',
      'Crop Sowing Certificate from VRO / Agriculture Officer'
    ],
    stepsToApply: [
      'Visit pmfby.gov.in or your nearest CSC / Bank branch before seasonal cutoff.',
      'Select Season (Kharif/Rabi), State, District, and Village Survey Number.',
      'Pay the subsidized farmer premium share (1.5%–5%) and download policy receipt.'
    ]
  },
  {
    id: 'pm-kisan-samman',
    name: 'PM-KISAN Samman Nidhi Yojana',
    shortTag: 'Direct Income Support',
    scope: 'CENTRAL',
    targetRoles: ['FARMER'],
    category: 'INCOME_SUPPORT',
    subsidySummary: '₹6,000 per year transferred directly into Aadhaar-seeded bank account in 3 installments of ₹2,000.',
    benefitEstimateAnnual: 6000,
    deadlineWindow: 'Open Year-Round (e-KYC mandatory before next installment)',
    portalUrl: 'https://pmkisan.gov.in/',
    eligibilityRules: 'Cultivable landholding farmer families across India with completed e-KYC and land seeding.',
    requiredDocuments: [
      'Aadhaar Card (with OTP e-KYC completed)',
      'Land Ownership Documents / Pattadar Passbook',
      'Aadhaar-seeded Bank Account Passbook'
    ],
    stepsToApply: [
      'Check beneficiary status & complete e-KYC on pmkisan.gov.in.',
      'Submit land seeding records to District Agriculture / Revenue Nodal desk if pending.'
    ]
  },
  {
    id: 'pm-kusum-solar',
    name: 'PM-KUSUM Solar Irrigation Pump Subsidy',
    shortTag: 'Solar Pump 60%+ Subsidy',
    scope: 'CENTRAL',
    targetRoles: ['FARMER', 'AQUACULTURE', 'AQUACULTURE_PROVIDER'],
    category: 'SOLAR_IRRIGATION',
    subsidySummary: '60% combined Central + State Govt subsidy (plus 30% bank loan option) for 2 HP – 10 HP solar water pumps.',
    benefitEstimateFixed: 150000,
    deadlineWindow: 'State Nodal Portal Batch Windows (Rolling Quarterly)',
    portalUrl: 'https://pmkusum.mnre.gov.in/',
    eligibilityRules: 'Individual farmers, FPOs, cooperatives, and aquaculture pond farmers needing off-grid or grid-connected pumps.',
    requiredDocuments: [
      'Aadhaar Card & Passport Photo',
      'Land Passbook / Lease Proof showing water source (borewell/pond)',
      'Cancelled Bank Cheque / Passbook copy'
    ],
    stepsToApply: [
      'Apply via your State Renewable Energy / Agriculture Dept portal linked under PM-KUSUM.',
      'Deposit the 10%–40% farmer contribution after field feasibility verification.'
    ]
  },
  {
    id: 'smam-drone-machinery',
    name: 'SMAM & Namo Drone Didi – Farm Machinery & Agri-Drone Subsidy',
    shortTag: '40%–80% Drone/Tractor Subsidy',
    scope: 'CENTRAL',
    targetRoles: ['FARMER', 'EQUIPMENT_PROVIDER', 'SERVICE_PROVIDER'],
    category: 'DRONE_MACHINERY',
    subsidySummary: '40%–50% subsidy for individual farmers (SC/ST/Women/Small Farmers 50%) and up to 80% for FPOs/CHCs on Drones, Tractors & Harvesters.',
    benefitEstimateFixed: 400000,
    deadlineWindow: 'Annual State Agriculture Mechanization Quota',
    portalUrl: 'https://agrimachinery.nic.in/',
    eligibilityRules: 'Farmers, Rural Entrepreneurs, FPOs, and Custom Hiring Centers (CHCs).',
    requiredDocuments: [
      'Aadhaar Card & Caste/Small-Farmer Certificate (if claiming 50%)',
      'Pattadar Passbook / Business Registration',
      'Bank Account & Quotation from Empaneled Manufacturer',
      'DGCA Remote Pilot Certificate (for Agri-Drone grant)'
    ],
    stepsToApply: [
      'Register on agrimachinery.nic.in (DBT in Agriculture portal) for your district.',
      'Upload land/category documents and choose approved machinery/drone vendor.'
    ]
  },
  {
    id: 'pdmc-micro-irrigation',
    name: 'Per Drop More Crop (PMKSY) – Drip & Sprinkler Subsidy',
    shortTag: 'Up to 55%–90% Drip Subsidy',
    scope: 'CENTRAL',
    targetRoles: ['FARMER'],
    category: 'SOLAR_IRRIGATION',
    subsidySummary: '45%–55% base subsidy (up to 90% in select states for small & marginal farmers) for drip & sprinkler kits.',
    benefitEstimatePerAcre: 28000,
    deadlineWindow: 'Open Through State Horticulture / Micro-Irrigation Mission',
    portalUrl: 'https://pmksy.gov.in/',
    eligibilityRules: 'Farmers cultivating horticulture, vegetables, chilli, cotton, sugarcane, or plantation crops with water source.',
    requiredDocuments: [
      'Aadhaar Card & Bank Passbook',
      'Land Ownership / Passbook Record',
      'Soil & Water Source Feasibility Check'
    ],
    stepsToApply: [
      'Apply through your State Horticulture / Micro-Irrigation office or online DBT portal.',
      'Get field survey approved before vendor installs drip lines.'
    ]
  },
  {
    id: 'pmmsy-aquaculture',
    name: 'Pradhan Mantri Matsya Sampada Yojana (PMMSY)',
    shortTag: '40%–60% Aqua & Pond Subsidy',
    scope: 'CENTRAL',
    targetRoles: ['AQUACULTURE', 'AQUACULTURE_PROVIDER'],
    category: 'AQUACULTURE',
    subsidySummary: '40% (General) to 60% (Women / SC / ST) capital subsidy on pond construction, aerators, RAS/Biofloc units, feed mills & insulated transport.',
    benefitEstimateFixed: 350000,
    deadlineWindow: 'District Fisheries Officer Annual Project Call',
    portalUrl: 'https://pmmsy.dof.gov.in/',
    eligibilityRules: 'Fish farmers, shrimp/prawn growers, aquaculture entrepreneurs, and fisheries cooperatives.',
    requiredDocuments: [
      'Aadhaar Card & Bank Account Details',
      'Pond Land Ownership or Registered Lease (min 7 years)',
      'Coastal Aquaculture Authority (CAA) / State Fisheries Registration',
      'Detailed Project Report (DPR) for unit/aerators/biofloc'
    ],
    stepsToApply: [
      'Submit DPR & CAA/Fisheries registration at District Fisheries Office or pmmsy.dof.gov.in.',
      'Receive District Level Committee (DLC) sanction before procurement.'
    ]
  },
  {
    id: 'kcc-credit-card',
    name: 'Kisan Credit Card (KCC) – 4% Subsidized Crop & Fisheries Loan',
    shortTag: '4% Interest Working Capital',
    scope: 'CENTRAL',
    targetRoles: ['FARMER', 'AQUACULTURE', 'AQUACULTURE_PROVIDER'],
    category: 'CREDIT',
    subsidySummary: 'Short-term crop/fisheries working capital up to ₹3 Lakh at effective 4% annual interest (with 3% prompt repayment subvention).',
    benefitEstimateFixed: 160000,
    deadlineWindow: 'Open Year-Round at All Public, Cooperative & RRB Banks',
    portalUrl: 'https://www.jansamarth.in/',
    eligibilityRules: 'Farmers, tenant cultivators, and fisheries/aquaculture farmers (up to ₹2 Lakh collateral-free under KCC Fisheries).',
    requiredDocuments: [
      'Aadhaar & PAN / Voter ID',
      'Land Record / Pond Lease Proof',
      '2 Passport Photographs'
    ],
    stepsToApply: [
      'Apply online via JanSamarth portal or submit 1-page KCC form at your local bank branch.',
      'Repay within 12 months to unlock the 3% Govt interest subvention (4% net rate).'
    ]
  },
  {
    id: 'state-ap-annadata-sukhibhava',
    name: 'Andhra Pradesh Annadata Sukhibhava & Free Crop Insurance Integration',
    shortTag: 'State Income & Input Support',
    scope: 'STATE',
    states: ['Andhra Pradesh'],
    targetRoles: ['FARMER'],
    category: 'INCOME_SUPPORT',
    subsidySummary: 'State investment assistance supplementing PM-KISAN plus e-Panta crop booking & district input relief.',
    benefitEstimateAnnual: 14000,
    deadlineWindow: 'Seasonal e-Crop (e-Panta) Registration Window',
    portalUrl: 'https://karshak.ap.gov.in/',
    eligibilityRules: 'Verified landholder & tenant farmers in Andhra Pradesh enrolled in village Rythu Seva Kendra (RSK) e-Crop.',
    requiredDocuments: [
      'Aadhaar Card & Webland / Pattadar Passbook',
      'e-Crop Registration at Rythu Seva Kendra (RSK)',
      'NPCI-mapped Bank Account'
    ],
    stepsToApply: [
      'Verify crop sowing details in e-Crop at your village Rythu Seva Kendra (RSK).',
      'Keep Aadhaar-NPCI bank mapping active.'
    ]
  },
  {
    id: 'state-ts-rythu-bharosa',
    name: 'Telangana Rythu Bharosa & Rythu Bima',
    shortTag: 'Per-Acre Investment Support',
    scope: 'STATE',
    states: ['Telangana'],
    targetRoles: ['FARMER'],
    category: 'INCOME_SUPPORT',
    subsidySummary: 'Per-acre seasonal investment assistance for Kharif & Rabi crops plus farmer life insurance coverage.',
    benefitEstimatePerAcre: 12000,
    deadlineWindow: 'Before Kharif (Vanakalam) & Rabi (Yasangi) Sowing Seasons',
    portalUrl: 'https://rythubandhu.telangana.gov.in/',
    eligibilityRules: 'Agricultural landholding farmers in Telangana with Pattadar Passbook & Aadhaar.',
    requiredDocuments: [
      'Digital Pattadar Passbook',
      'Aadhaar Card & Bank Passbook'
    ],
    stepsToApply: [
      'Submit Pattadar Passbook & bank details to local Agriculture Extension Officer (AEO).'
    ]
  }
];

const computeInsuranceEstimate = (cropName = 'Paddy', acres = 2) => {
  const c = String(cropName || '').toLowerCase();
  const area = Math.max(0.5, Number(acres) || 2);
  let season = 'Kharif (2.0% Farmer Share)';
  let ratePct = 2.0;
  let scaleOfFinancePerAcre = 32000;

  if (/(wheat|chana|gram|mustard|rabi)/.test(c)) {
    season = 'Rabi (1.5% Farmer Share)';
    ratePct = 1.5;
    scaleOfFinancePerAcre = 26000;
  } else if (/(chilli|tomato|onion|cotton|banana|mango|horticulture|vegetable|fruit|turmeric)/.test(c)) {
    season = 'Commercial / Horticulture (5.0% Farmer Share)';
    ratePct = 5.0;
    scaleOfFinancePerAcre = 48000;
  }

  const totalSumInsured = Math.round(scaleOfFinancePerAcre * area);
  const farmerPremium = Math.round((totalSumInsured * ratePct) / 100);
  const estimatedActuarialPremium = Math.round((totalSumInsured * 11) / 100);
  const govtSubsidyShare = Math.max(0, estimatedActuarialPremium - farmerPremium);

  return {
    cropName: cropName || 'Paddy / Rice',
    acres: area,
    season,
    farmerSharePct: ratePct,
    totalSumInsured,
    farmerPremium,
    govtSubsidyShare
  };
};

// Optional Live Feed #1: data.gov.in OGD Resource API (when GOVT_SCHEMES_DATA_GOV_RESOURCE_ID / GOVT_SCHEMES_API_URL is configured)
const fetchDataGovSchemes = async () => {
  const apiKey = (process.env.GOVT_SCHEMES_API_KEY || process.env.MANDI_API_KEY || '').trim();
  const rawUrl = (process.env.GOVT_SCHEMES_API_URL || '').trim();
  const resourceId = (process.env.GOVT_SCHEMES_DATA_GOV_RESOURCE_ID || '').trim();

  if (!apiKey || (!rawUrl && !resourceId)) return [];

  const targetUrl = rawUrl
    ? rawUrl
    : `https://api.data.gov.in/resource/${encodeURIComponent(resourceId)}?format=json&api-key=${encodeURIComponent(apiKey)}&limit=40`;

  // Never persist the raw API key inside the MongoDB cache key
  const safeSourceKey = rawUrl ? rawUrl.replace(/([?&]api-key=)[^&]+/i, '$1***') : resourceId;
  const cacheKey = `schemes::datagov::${safeSourceKey}`;
  const cached = await getCachedValue(cacheKey);
  if (cached && Array.isArray(cached.value)) {
    return cached.value;
  }

  try {
    const resp = await axios.get(targetUrl, {
      params: rawUrl ? { format: 'json', 'api-key': apiKey, limit: 40 } : undefined,
      timeout: 5500
    });
    const records = Array.isArray(resp.data?.records) ? resp.data.records : [];
    const mapped = records
      .map((rec, idx) => {
        const name =
          rec.scheme_name ||
          rec.name_of_scheme ||
          rec.scheme ||
          rec.title ||
          rec.programme_name ||
          '';
        if (!name || String(name).trim().length < 3) return null;
        const desc =
          rec.details ||
          rec.objective ||
          rec.description ||
          rec.salient_features ||
          rec.benefit ||
          rec.purpose ||
          `Official scheme record published by ${rec.ministry || rec.department || 'Ministry of Agriculture & Farmers Welfare'}.`;
        return {
          id: `datagov_${idx}_${String(name).toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 24)}`,
          name: String(name).trim(),
          shortTag: 'data.gov.in Official Record',
          scope: rec.state_ut && !/all india|central/i.test(String(rec.state_ut)) ? 'STATE' : 'CENTRAL',
          states: rec.state_ut ? [String(rec.state_ut).trim()] : undefined,
          targetRoles: ['FARMER'],
          category: /insur|pmfby|bima/i.test(name)
            ? 'INSURANCE'
            : /solar|irrig|drip|pump/i.test(name)
            ? 'SOLAR_IRRIGATION'
            : /mech|drone|tractor/i.test(name)
            ? 'DRONE_MACHINERY'
            : /fish|aqua|matsya/i.test(name)
            ? 'AQUACULTURE'
            : /credit|kcc|loan/i.test(name)
            ? 'CREDIT'
            : 'INCOME_SUPPORT',
          subsidySummary: String(desc).trim().slice(0, 320),
          estimatedBenefit: Number(String(rec.allocation || rec.amount || '0').replace(/[^\d.]/g, '')) || 25000,
          eligibilityScore: 92,
          deadlineWindow: rec.year || rec.period || 'Check State Agriculture Dept Notification',
          portalUrl: 'https://www.data.gov.in/',
          eligibilityRules: String(rec.eligibility || 'Farmers registered under respective state/central agriculture guidelines.'),
          requiredDocuments: [
            'Aadhaar Card (mobile-linked)',
            'Land Record / Pattadar Passbook',
            'Bank Passbook (DBT-enabled)'
          ],
          stepsToApply: [
            'Check guidelines with your Mandal Agriculture Officer / RSK or official DBT agriculture portal.'
          ],
          dataSourceTag: 'LIVE_DATA_GOV_IN'
        };
      })
      .filter(Boolean);

    await setCachedValue(cacheKey, mapped, LIVE_SCHEMES_TTL_MS, 'schemes');
    return mapped;
  } catch (err) {
    console.warn('⚠️ data.gov.in schemes fetch warning:', err.message);
    return [];
  }
};

// Optional Live Feed #2: myScheme / API Setu (when MYSCHEME_API_KEY + MYSCHEME_API_URL are configured)
const fetchMySchemeApi = async ({ state, query }) => {
  const apiKey = (process.env.MYSCHEME_API_KEY || '').trim();
  const apiUrl = (process.env.MYSCHEME_API_URL || '').trim();
  const clientId = (process.env.MYSCHEME_CLIENT_ID || '').trim();
  if (!apiKey || !apiUrl) return [];

  const cacheKey = `schemes::myscheme::${state}::${query}`;
  const cached = await getCachedValue(cacheKey);
  if (cached && Array.isArray(cached.value)) {
    return cached.value;
  }

  try {
    const resp = await axios.get(apiUrl, {
      params: { q: query || 'agriculture farmer', state },
      headers: {
        'x-api-key': apiKey,
        ...(clientId ? { 'x-client-id': clientId } : {}),
        Accept: 'application/json'
      },
      timeout: 5500
    });
    const rawItems = Array.isArray(resp.data?.data) ? resp.data.data : Array.isArray(resp.data?.schemes) ? resp.data.schemes : [];
    const mapped = rawItems.slice(0, 12).map((item, idx) => ({
      id: `myscheme_${item.slug || idx}`,
      name: item.schemeName || item.name || 'Government Agriculture Scheme',
      shortTag: 'myScheme Official API',
      scope: item.level === 'State' ? 'STATE' : 'CENTRAL',
      targetRoles: ['FARMER'],
      category: 'INCOME_SUPPORT',
      subsidySummary: item.briefDescription || item.benefits || 'Official government welfare benefit.',
      estimatedBenefit: 15000,
      eligibilityScore: 94,
      deadlineWindow: 'Check official myScheme portal window',
      portalUrl: item.schemeUrl || 'https://www.myscheme.gov.in/',
      eligibilityRules: item.eligibility || 'Refer to scheme guidelines on myScheme.',
      requiredDocuments: Array.isArray(item.documents) && item.documents.length > 0 ? item.documents : ['Aadhaar Card', 'Land Record', 'Bank Passbook'],
      stepsToApply: ['Apply online via myscheme.gov.in using Aadhaar authentication.'],
      dataSourceTag: 'LIVE_MYSCHEME_API'
    }));
    await setCachedValue(cacheKey, mapped, LIVE_SCHEMES_TTL_MS, 'schemes');
    return mapped;
  } catch (err) {
    console.warn('⚠️ myScheme API fetch warning:', err.message);
    return [];
  }
};

// Optional Live Feed #3: Gemini AI State/District Scheme Advisor (when AI_API_KEY_GOVT_SCHEMES or AI_API_KEY is configured)
const fetchGeminiLiveSchemes = async ({ role, state, district, acres, crop, category }) => {
  if (resolveAiApiKeys('AI_API_KEY_GOVT_SCHEMES').length === 0) return [];
  const cacheKey = `schemes::gemini::${role}::${state}::${district}::${crop}::${category}`;
  const cached = await getCachedValue(cacheKey);
  if (cached && Array.isArray(cached.value)) {
    return cached.value;
  }

  const prompt = `You are an Indian Ministry of Agriculture & State Agricultural Subsidy Advisor.
Find up to 3 genuine, currently active STATE or CENTRAL agricultural/aquaculture schemes or subsidies tailored specifically to this grower:
- Role: ${role}
- State: ${state}
- District: ${district}
- Area: ${acres} Acres
- Crop / Species: ${crop}
- Focus Category: ${category}

Avoid duplicating generic central schemes (PM-KISAN, PMFBY, PM-KUSUM, PMMSY, KCC) unless there is a specific ${state} state top-up or district mission detail.
Return strictly valid JSON:
{
  "schemes": [
    {
      "name": "<Official Scheme Name>",
      "shortTag": "<Short 2-4 word subsidy badge>",
      "scope": "STATE | CENTRAL",
      "category": "INSURANCE | INCOME_SUPPORT | SOLAR_IRRIGATION | DRONE_MACHINERY | AQUACULTURE | CREDIT",
      "subsidySummary": "<Clear subsidy percentage/benefit in ₹>",
      "estimatedBenefit": 20000,
      "deadlineWindow": "<Seasonal/rolling window>",
      "portalUrl": "<Official .gov.in or .nic.in portal URL>",
      "eligibilityRules": "<Exact eligibility criteria>",
      "requiredDocuments": ["<Doc 1>", "<Doc 2>", "<Doc 3>"],
      "stepsToApply": ["<Step 1>", "<Step 2>"]
    }
  ]
}`;

  try {
    const aiRes = await callGeminiAi(prompt, null, 'image/jpeg', {
      envKeyName: 'AI_API_KEY_GOVT_SCHEMES',
      timeoutMs: 6000,
      totalTimeoutMs: 7500,
      maxModels: 2
    });
    const list = Array.isArray(aiRes?.data?.schemes) ? aiRes.data.schemes : [];
    const mapped = list.map((s, idx) => ({
      id: `ai_${state.toLowerCase().replace(/[^a-z0-9]/g, '')}_${idx}`,
      name: s.name || `${state} Agricultural Subsidy`,
      shortTag: s.shortTag || `${state} Live Match`,
      scope: s.scope === 'CENTRAL' ? 'CENTRAL' : 'STATE',
      targetRoles: [role],
      category: s.category || 'INCOME_SUPPORT',
      subsidySummary: s.subsidySummary || 'State agriculture subsidy support.',
      estimatedBenefit: Number(s.estimatedBenefit) || 15000,
      eligibilityScore: 97,
      deadlineWindow: s.deadlineWindow || 'Seasonal State Portal Window',
      portalUrl: /^https?:\/\//i.test(String(s.portalUrl || '')) ? s.portalUrl : 'https://www.myscheme.gov.in/',
      eligibilityRules: s.eligibilityRules || `Farmers/growers registered in ${district}, ${state}.`,
      requiredDocuments: Array.isArray(s.requiredDocuments) && s.requiredDocuments.length > 0 ? s.requiredDocuments : ['Aadhaar Card', 'Land / Pond Record', 'Bank Passbook'],
      stepsToApply: Array.isArray(s.stepsToApply) && s.stepsToApply.length > 0 ? s.stepsToApply : ['Apply through your District Agriculture / Fisheries office.'],
      dataSourceTag: 'LIVE_GEMINI_SCHEMES_AI'
    }));
    await setCachedValue(cacheKey, mapped, LIVE_SCHEMES_TTL_MS, 'schemes');
    return mapped;
  } catch {
    return [];
  }
};

// @desc    Match eligible Govt Schemes, Subsidies & PMFBY Crop Insurance (Live API + Official Rules)
// @route   POST /api/schemes/match
// @access  Private
exports.matchGovtSchemes = async (req, res) => {
  try {
    const {
      role,
      state,
      district,
      landArea = 2,
      crop = 'Paddy / Rice',
      category = 'ALL',
      query = ''
    } = req.body || {};

    const cleanRole = String(role || req.user?.role || 'FARMER').toUpperCase();
    const effectiveRole = cleanRole === 'AQUACULTURE_PROVIDER' ? 'AQUACULTURE' : cleanRole;
    const cleanState = String(state || req.user?.state || 'Andhra Pradesh').trim();
    const cleanDistrict = String(district || req.user?.district || 'Guntur').trim();
    const acres = Math.max(0.5, Number(landArea) || Number(req.user?.landArea) || 2);
    const cleanCat = String(category || 'ALL').toUpperCase();
    const searchQ = String(query || '').trim().toLowerCase();

    // Query configured live APIs in parallel (returns [] quickly when unconfigured)
    const [dataGovSchemes, mySchemeItems, aiStateSchemes] = await Promise.all([
      fetchDataGovSchemes(),
      fetchMySchemeApi({ state: cleanState, query: searchQ }),
      fetchGeminiLiveSchemes({
        role: effectiveRole,
        state: cleanState,
        district: cleanDistrict,
        acres,
        crop,
        category: cleanCat
      })
    ]);

    const liveSourcesUsed = [];
    if (mySchemeItems.length > 0) liveSourcesUsed.push('LIVE_MYSCHEME_API');
    if (dataGovSchemes.length > 0) liveSourcesUsed.push('LIVE_DATA_GOV_IN');
    if (aiStateSchemes.length > 0) liveSourcesUsed.push('LIVE_GEMINI_SCHEMES_AI');

    const curatedMatched = SCHEMES_CATALOG.filter((s) => {
      if (s.scope === 'STATE' && Array.isArray(s.states)) {
        const stateMatch = s.states.some((st) => st.toLowerCase() === cleanState.toLowerCase());
        if (!stateMatch) return false;
      }
      if (effectiveRole === 'AQUACULTURE') {
        if (!s.targetRoles.includes('AQUACULTURE') && !s.targetRoles.includes('AQUACULTURE_PROVIDER')) {
          return false;
        }
      }
      return true;
    }).map((s) => {
      let estimatedBenefit = 0;
      if (s.benefitEstimatePerAcre) estimatedBenefit = Math.round(s.benefitEstimatePerAcre * acres);
      else if (s.benefitEstimateAnnual) estimatedBenefit = s.benefitEstimateAnnual;
      else if (s.benefitEstimateFixed) estimatedBenefit = s.benefitEstimateFixed;

      return {
        ...s,
        estimatedBenefit,
        eligibilityScore: s.scope === 'STATE' ? 98 : s.targetRoles.includes(effectiveRole) ? 95 : 85,
        dataSourceTag: 'OFFICIAL_RULES'
      };
    });

    const allCombined = [...mySchemeItems, ...aiStateSchemes, ...dataGovSchemes, ...curatedMatched];
    const seenNames = new Set();
    const matched = [];

    for (const s of allCombined) {
      const nameKey = String(s.name || '').toLowerCase().trim();
      if (!nameKey || seenNames.has(nameKey)) continue;
      seenNames.add(nameKey);

      if (cleanCat !== 'ALL' && s.category !== cleanCat) continue;
      if (searchQ) {
        const hay = `${s.name} ${s.shortTag} ${s.subsidySummary} ${s.category}`.toLowerCase();
        if (!hay.includes(searchQ)) continue;
      }
      matched.push(s);
    }

    matched.sort((a, b) => (b.eligibilityScore || 0) - (a.eligibilityScore || 0));

    const pmfbyEstimate = effectiveRole === 'AQUACULTURE' ? null : computeInsuranceEstimate(crop, acres);

    return res.json({
      success: true,
      source: liveSourcesUsed[0] || 'CURATED_OFFICIAL_RULES',
      liveSourcesUsed,
      profile: {
        role: effectiveRole,
        state: cleanState,
        district: cleanDistrict,
        landArea: acres,
        crop
      },
      pmfbyEstimate,
      count: matched.length,
      schemes: matched
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
