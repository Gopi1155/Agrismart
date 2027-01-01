// Govt Schemes, Subsidies & Crop Insurance (PMFBY / PM-KISAN / PM-KUSUM / PMMSY) Advisor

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

// @desc    Match eligible Govt Schemes, Subsidies & PMFBY Crop Insurance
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

    const matched = SCHEMES_CATALOG.filter((s) => {
      if (s.scope === 'STATE' && Array.isArray(s.states)) {
        const stateMatch = s.states.some((st) => st.toLowerCase() === cleanState.toLowerCase());
        if (!stateMatch) return false;
      }
      if (effectiveRole === 'AQUACULTURE') {
        if (!s.targetRoles.includes('AQUACULTURE') && !s.targetRoles.includes('AQUACULTURE_PROVIDER')) {
          return false;
        }
      }
      if (cleanCat !== 'ALL' && s.category !== cleanCat) return false;
      if (searchQ) {
        const hay = `${s.name} ${s.shortTag} ${s.subsidySummary} ${s.category}`.toLowerCase();
        if (!hay.includes(searchQ)) return false;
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
        eligibilityScore: s.scope === 'STATE' ? 98 : s.targetRoles.includes(effectiveRole) ? 95 : 85
      };
    });

    matched.sort((a, b) => b.eligibilityScore - a.eligibilityScore);

    const pmfbyEstimate = effectiveRole === 'AQUACULTURE' ? null : computeInsuranceEstimate(crop, acres);

    return res.json({
      success: true,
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
