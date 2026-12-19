import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useLoginPrompt } from '../context/LoginPromptContext';
import { getAuthHeaders } from '../utils/authFetch';
import SpeechMicButton from '../components/SpeechMicButton';
import GuestLockedNotice from '../components/GuestLockedNotice';
import { 
  getAllStates, 
  getDistrictsForState, 
  getLocalizedStateName, 
  getLocalizedDistrictName 
} from '../utils/indiaTerritories';
import { 
  Fish, 
  Droplets, 
  Package, 
  Truck, 
  Zap, 
  CheckCircle2, 
  AlertTriangle, 
  MapPin, 
  Search,
  Layers,
  Waves,
  ArrowLeft,
  ChevronRight,
  TrendingUp,
  LayoutDashboard,
  CloudSun,
  Calendar,
  RefreshCw
} from 'lucide-react';
import BackButton from '../components/BackButton';

// Helper to classify fish commodities into categories
const getFishCategory = (commodity: string): 'Carps' | 'Fish' | 'Shrimp' | 'Crabs' => {
  const c = (commodity || '').toLowerCase();
  if (/(shrimp|prawn|vannamei|tiger)/i.test(c)) return 'Shrimp';
  if (/(crab)/i.test(c)) return 'Crabs';
  if (/(carp|rohu|katla|catla|mrigal)/i.test(c)) return 'Carps';
  return 'Fish';
};

// Water Quality Lab Parameters
const WATER_LAB_TESTS = [
  { id: 'wq_do', title: 'Dissolved Oxygen (DO) Testing', optRange: '4.0 - 7.0 ppm', desc: 'Checks oxygen availability for shrimp & fish to prevent sudden early morning pond mortality.', price: '₹350 / pond' },
  { id: 'wq_ph', title: 'pH & Alkalinity Balance Test', optRange: '7.5 - 8.3 pH | 120-180 ppm Alk', desc: 'Prevents pH fluctuation stress and ensures proper shell molting for Vannamei shrimp.', price: '₹250 / pond' },
  { id: 'wq_salinity', title: 'Salinity & Hardness Analysis', optRange: '5 - 25 ppt (Species Specific)', desc: 'Measures pond water salinity and calcium/magnesium ion balance for optimal growth.', price: '₹300 / pond' },
  { id: 'wq_tan', title: 'Ammonia (TAN) & Nitrite (NO2) Test', optRange: '< 0.1 ppm TAN | < 0.2 ppm NO2', desc: 'Detects toxic bottom sludge gas accumulation to avoid gill damage and feed drop.', price: '₹400 / pond' },
];

// Feed Supply List
const FEEDS_CATALOG = [
  { id: 'feed_1', title: 'Vannamei Shrimp Starter Crumble Feed #1', brand: 'CP / Avanti Feeds', spec: 'Proteins: 38% | Fat: 5%', price: '₹2,650 / 25kg Bag', tag: 'Shrimp Nursery' },
  { id: 'feed_2', title: 'Vannamei Shrimp Grower Pellet Feed #3S', brand: 'National Premium Aqua Feeds', spec: 'Proteins: 35% | Water Stable 4 hrs', price: '₹2,480 / 25kg Bag', tag: 'Grower Stage' },
  { id: 'feed_3', title: 'Floating Fish Feeds (3mm Pellets)', brand: 'Kisan Aqua Feeds', spec: 'Proteins: 28% | Floating 100%', price: '₹1,620 / 40kg Bag', tag: 'Rohu & Katla' },
  { id: 'feed_4', title: 'Aquaculture Probiotics & Gut Mineral Premix', brand: 'AquaCare Labs', spec: 'Enriched with Bacillus Subtilis', price: '₹1,250 / 1kg Pack', tag: 'Pond Health' },
];

// Seed & Fingerlings List
const SEED_CATALOG = [
  { id: 'seed_1', title: 'SPF Vannamei Post-Larvae (PL-10 / PL-12)', hatchery: 'National Certified Aqua Hatcheries (Coastal & Inland)', spec: 'CAA & MPEDA Disease Free Certificate Included', price: '₹320 / 1,000 PL Seeds', survival: '95%+ Guaranteed' },
  { id: 'seed_2', title: 'Rohu & Katla High-Growth Fingerlings (3 inch)', hatchery: 'Certified National Freshwater Fish Seed Hatcheries', spec: 'Healthy Active Fingerlings', price: '₹2.80 / Seed', survival: '98%+ Survival' },
  { id: 'seed_3', title: 'Monosex Gift Tilapia Fingerlings (2 inch)', hatchery: 'All-India Apex Aqua Hatcheries', spec: '100% Male Reverted', price: '₹2.20 / Seed', survival: '96%+ Survival' },
];

// Disease Diagnostics List
const DISEASES_LIST = [
  { name: 'EHP (Enterocytozoon hepatopenaei)', target: 'Shrimp Ponds', symptom: 'Stunted growth, size variation, white gut, slow feed intake.', action: 'Order EHP PCR Lab Test & Gut Probiotic Treatment' },
  { name: 'WSSV (White Spot Syndrome Virus)', target: 'Shrimp Ponds', symptom: 'White spots on carapace, reddish body discoloration, lethargy.', action: 'Emergency Vet Doctor Inspection & Pond Isolation Protocol' },
  { name: 'Running Mortality Syndrome (RMS)', target: 'Vannamei Ponds', symptom: 'Continuous low-level mortality on feeding trays daily.', action: 'Water Quality Sanitation & Immunostimulant Supplement' },
  { name: 'Gill Rot & Aeromonas Bacterial Infection', target: 'Fish Tanks & Ponds', symptom: 'Black gills, skin hemorrhages, frayed fins in Rohu/Katla.', action: 'Sanitizer Application & Medicated Antibacterial Feed' },
];

// Aerator & Equipment List
const EQUIPMENT_LIST = [
  { id: 'eq_1', title: '2 HP 4-Impeller Heavy Duty Paddlewheel Aerator', brand: 'AquaTech India', spec: 'High Oxygen Transfer Rate (OTR)', price: '₹32,500 / Unit', type: 'Purchase' },
  { id: 'eq_2', title: '3 HP 8-Impeller Long-Arm Aerator Assembly', brand: 'CP Aqua Machinery', spec: 'Energy Efficient Copper Motor', price: '₹46,000 / Unit', type: 'Purchase' },
  { id: 'eq_3', title: 'Solar Powered Automatic Shrimp Feed Caster', brand: 'Smart Aqua Automation', spec: 'Distributes feed evenly up to 15 meters', price: '₹18,500 / Unit', type: 'Purchase' },
  { id: 'eq_4', title: 'Optical Dissolved Oxygen (DO) & Temperature Meter', brand: 'YSI Style Precision', spec: 'Waterproof Handheld Probe', price: '₹14,200 / Kit', type: 'Purchase' },
];

// Harvesting & Logistics
const HARVESTING_SERVICES = [
  { id: 'harv_1', title: 'Shrimp Pond Dragnet & Harvest Crew (Night/Day)', team: '20 Experienced Harvesting Workers', includes: 'Dragnets, Icing Buckets, Sorting Trays, Weighbridge Counters', rate: '₹4.50 / kg Harvested' },
  { id: 'harv_2', title: 'Fish Tank Netting & Partial Harvest Team', team: '15 Skilled Seine Net Harvesters', includes: 'Large Drag Nets, Live Oxygen Tanks', rate: '₹3.80 / kg Harvested' },
];

const TRANSPORTATION_SERVICES = [
  { id: 'trans_1', title: 'Insulated Ice-Box Refrigerated Truck (5-10 Tons)', vehicle: 'Eicher Insulated Aqua Freight', suitable: 'Harvested Shrimp & Iced Fish to Processing Plants', rate: '₹45 / km' },
  { id: 'trans_2', title: 'Live Oxygenated Tank Container Vehicle', vehicle: 'Custom Live Fish Transporter', suitable: 'Live Fish Transport to Hyderabad / Bangalore / Kolkata Markets', rate: '₹55 / km' },
];

type AquaServiceKey = 'PRICES' | 'WATER' | 'FEED' | 'SEED' | 'DISEASE' | 'EQUIPMENT' | 'HARVEST' | 'LOGISTICS';

const AquacultureDashboard: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { requireLogin } = useLoginPrompt();
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // State & District Selectors for Statewise and Districtwise real-time Mandi rates
  const allStates = getAllStates();
  const [selectedState, setSelectedState] = useState<string>(user?.state || 'Andhra Pradesh');
  const availableDistricts = getDistrictsForState(selectedState);
  const [selectedDistrict, setSelectedDistrict] = useState<string>(user?.district || 'West Godavari');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Real-Time Live Weather State (displayed on the right side of the dashboard header)
  const [weather, setWeather] = useState<any>(null);
  const [weatherLoading, setWeatherLoading] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem('agrismart_selected_role', 'AQUACULTURE');
    localStorage.setItem('agrismart_guest_role', 'AQUACULTURE');
  }, []);

  useEffect(() => {
    if (user?.state) setSelectedState(user.state);
    if (user?.district) setSelectedDistrict(user.district);
  }, [user?.state, user?.district]);

  // Update district when state changes
  useEffect(() => {
    const dists = getDistrictsForState(selectedState);
    if (selectedDistrict !== 'ALL' && dists.length > 0 && !dists.includes(selectedDistrict)) {
      setSelectedDistrict(dists[0]);
    }
  }, [selectedState]);

  // Fetch real-time live weather telemetry for the selected district
  const fetchWeatherTelemetry = async (dist: string) => {
    setWeatherLoading(true);
    try {
      const res = await fetch(`/api/weather?district=${encodeURIComponent(dist)}`, {
        headers: getAuthHeaders(false)
      });
      const data = await res.json();
      if (data.success && data.weather) {
        setWeather(data.weather);
      }
    } catch (e) {
      console.error('Aquaculture weather fetch error:', e);
    } finally {
      setWeatherLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchWeatherTelemetry(selectedDistrict);
    } else {
      setWeather(null);
    }
  }, [selectedDistrict, isAuthenticated, user]);

  // Get active service from URL query params (e.g., ?service=PRICES)
  const activeServiceKey = (searchParams.get('service') as AquaServiceKey) || null;

  const [districtSearch, setDistrictSearch] = useState('');
  const [marketCategoryFilter, setMarketCategoryFilter] = useState<'ALL' | 'Carps' | 'Fish' | 'Shrimp' | 'Crabs'>('ALL');
  
  // Real-time API Mandi data state
  const [mandiItems, setMandiItems] = useState<any[]>([]);
  const [mandiLoading, setMandiLoading] = useState<boolean>(false);

  // Fetch Statewise & Districtwise real-time day-to-day Mandi prices from API
  const fetchMandiPrices = async (state: string, district: string, date: string) => {
    setMandiLoading(true);
    try {
      const isAllState = !state || state === 'ALL';
      const isAllDist = !district || district === 'ALL';
      const stateParam = isAllState ? '' : `state=${encodeURIComponent(state)}`;
      const distParam = isAllDist ? '' : `&district=${encodeURIComponent(district)}`;
      const dateParam = date ? `&date=${date}` : '';
      const queryParts = [stateParam, distParam, dateParam, 'category=Additional'].filter(Boolean).join('&').replace(/&+/g, '&').replace(/^&/, '');
      const url = `/api/mandi?${queryParts}`;
      const res = await fetch(url, { headers: getAuthHeaders(false) });
      const data = await res.json();
      
      if (data.success && Array.isArray(data.data) && data.data.length > 0) {
        // Filter specifically for fish, carp, shrimp, prawn, crab
        const fishItems = data.data.filter((item: any) => 
          /(fish|carp|prawn|shrimp|crab|rohu|katla|catla|mrigal|tilapia|murrel|pangasius|basa)/i.test(item.commodity)
        );
        setMandiItems(fishItems);
      } else {
        setMandiItems([]);
      }
    } catch (e) {
      console.error('Mandi fetch error:', e);
      setMandiItems([]);
    } finally {
      setMandiLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setMandiItems([]);
      setMandiLoading(false);
      return;
    }
    fetchMandiPrices(selectedState, selectedDistrict, selectedDate);
  }, [selectedState, selectedDistrict, selectedDate, isAuthenticated, user]);

  // Booking Modal State
  const [selectedService, setSelectedService] = useState<{ title: string; category: string; price?: string } | null>(null);
  const [bookingDate, setBookingDate] = useState('');
  const [pondLocation, setPondLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // 8 Service Modules Definition (English default + Telugu localization)
  const SERVICES = [
    {
      id: 'PRICES' as AquaServiceKey,
      iconEmoji: '📈',
      icon: TrendingUp,
      title: language === 'te' ? '📈 మార్కెట్ ధరలు' : `📈 ${t('mandi_prices')}`,
      shortTitle: language === 'te' ? 'మార్కెట్ ధరలు' : t('mandi_prices'),
      badge: language === 'te' ? 'కార్ప్స్ & రొయ్యల మండి రేట్లు' : 'Fish & Carps Mandi Rates',
      desc: language === 'te'
        ? 'చేపలు, రొహు, కట్ల కార్ప్స్ & వనామి రొయ్యల ప్రత్యక్ష రాష్ట్ర మరియు జిల్లా వారీ 1kg & 100kg మండి ధరలు.'
        : 'Live state and district-wise 1kg & 100kg mandi prices for Rohu, Katla Carps, Fish & Vannamei Shrimp.',
      actionLabel: language === 'te' ? 'ధరలను చూడండి →' : 'View Mandi Rates →',
      iconBg: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40'
    },
    {
      id: 'WATER' as AquaServiceKey,
      iconEmoji: '🧪',
      icon: Droplets,
      title: language === 'te' ? '🧪 నీటి నాణ్యత ప్రయోగశాల పరీక్ష' : `🧪 ${t('water_testing')}`,
      shortTitle: language === 'te' ? 'నీటి నాణ్యత పరీక్ష' : t('water_testing'),
      badge: language === 'te' ? 'ల్యాబ్ టెస్టింగ్' : 'Lab Testing',
      desc: language === 'te'
        ? 'చెరువు నీటి ఆక్సిజన్ (DO), pH, లవణీయత (Salinity), అమోనియా (TAN), నైట్రైట్ ఆన్-సైట్ ల్యాబ్ టెస్టింగ్.'
        : 'On-site pond water lab testing for Dissolved Oxygen (DO), pH, Salinity, Ammonia (TAN) & Nitrite.',
      actionLabel: language === 'te' ? 'ల్యాబ్ పరీక్షను బుక్ చేయండి →' : 'Book Lab Test →',
      iconBg: 'bg-blue-500/20 text-blue-400 border-blue-500/40'
    },
    {
      id: 'FEED' as AquaServiceKey,
      iconEmoji: '🌾',
      icon: Package,
      title: language === 'te' ? '🌾 రొయ్యలు & చేపల మేత' : `🌾 ${t('aqua_feeds')}`,
      shortTitle: language === 'te' ? 'రొయ్యలు & చేపల మేత' : t('aqua_feeds'),
      badge: language === 'te' ? 'మేత సరఫరా' : 'Feeds & Probiotics',
      desc: language === 'te'
        ? 'CP, అవంతి, గోదావరి హై-న్యూట్రిషన్ రొయ్యల మేత, ఫ్లోటింగ్ ఫిష్ ఫీడ్స్ & ప్రోబయోటిక్స్ చెరువు వద్దకే డెలివరీ.'
        : 'High-nutrition Vannamei shrimp feeds, floating fish pellets & pond probiotics delivered to your pond.',
      actionLabel: language === 'te' ? 'మేత ఆర్డర్ చేయండి →' : 'Order Aqua Feeds →',
      iconBg: 'bg-amber-500/20 text-amber-400 border-amber-500/40'
    },
    {
      id: 'SEED' as AquaServiceKey,
      iconEmoji: '🐟',
      icon: Fish,
      title: language === 'te' ? '🐟 ధృవీకరించబడిన విత్తనాలు & పిల్లలు' : `🐟 ${t('aqua_seed')}`,
      shortTitle: language === 'te' ? 'సీడ్ & పిల్లలు' : t('aqua_seed'),
      badge: language === 'te' ? 'SPF హేచరీ సీడ్' : 'SPF Hatchery Seeds',
      desc: language === 'te'
        ? 'PCR వ్యాధి రహిత సర్టిఫైడ్ వనామి రొయ్య పిల్లలు (PL-10/12), రోహు, కట్ల & తిలాపియా అధిక నాణ్యత సీడ్స్.'
        : 'PCR disease-free certified Vannamei PL-10/12 shrimp post-larvae, Rohu, Katla & Tilapia fingerlings.',
      actionLabel: language === 'te' ? 'విత్తనాలను బుక్ చేయండి →' : 'Book Hatchery Seeds →',
      iconBg: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
    },
    {
      id: 'DISEASE' as AquaServiceKey,
      iconEmoji: '🦠',
      icon: AlertTriangle,
      title: language === 'te' ? '🦠 తెగుళ్ల గుర్తింపు' : `🦠 ${t('disease_detect')}`,
      shortTitle: language === 'te' ? 'తెగుళ్ల గుర్తింపు' : t('disease_detect'),
      badge: language === 'te' ? 'ఆక్వా వెట్ డాక్టర్' : 'Vet Diagnostics',
      desc: language === 'te'
        ? 'EHP, వైట్ స్పాట్ (WSSV), రన్నింగ్ మోర్టాలిటీ (RMS) వ్యాధుల నివారణ మరియు అత్యవసర ఆక్వా వెట్ డాక్టర్ విజిట్.'
        : 'Diagnosis & prevention for EHP, White Spot (WSSV), RMS and emergency aqua veterinary doctor visits.',
      actionLabel: language === 'te' ? 'డాక్టర్‌ను సంప్రదించండి →' : 'Consult Aqua Vet →',
      iconBg: 'bg-purple-500/20 text-purple-400 border-purple-500/40'
    },
    {
      id: 'EQUIPMENT' as AquaServiceKey,
      iconEmoji: '⚙️',
      icon: Layers,
      title: language === 'te' ? '⚙️ చెరువు ఏరియేటర్లు & పరికరాలు' : `⚙️ ${t('aerators')}`,
      shortTitle: language === 'te' ? 'ఏరియేటర్లు & పరికరాలు' : t('aerators'),
      badge: language === 'te' ? 'ఆక్వా మెషినరీ' : 'Machinery & Tools',
      desc: language === 'te'
        ? 'హెవీ-డ్యూటీ ప్యాడిల్ వీల్ ఏరియేటర్లు, సోలార్ ఆటో-ఫీడర్లు, డిజిటల్ DO మీటర్లు & డీజిల్ వాటర్ పంపులు.'
        : 'Heavy-duty paddle-wheel aerators, solar auto-feeders, digital DO meters & pond water pumps.',
      actionLabel: language === 'te' ? 'పరికరాలను చూడండి →' : 'View Equipment →',
      iconBg: 'bg-orange-500/20 text-orange-400 border-orange-500/40'
    },
    {
      id: 'HARVEST' as AquaServiceKey,
      iconEmoji: '🎣',
      icon: Waves,
      title: language === 'te' ? '🎣 పంట కోత బృందాలు & రవాణా' : `🎣 ${t('harvest_crews')}`,
      shortTitle: language === 'te' ? 'పంట కోత బృందాలు' : t('harvest_crews'),
      badge: language === 'te' ? 'హార్వెస్టింగ్ టీమ్స్' : 'Harvesting Crews',
      desc: language === 'te'
        ? '20 మంది నిపుణులైన పంట కోత కార్మికులు, వలలు, బరువు తూకం పరికరాలు & ఐసింగ్ బాక్సులతో రాత్రి/పగలు సేవలు.'
        : 'Day & night harvesting teams with dragnets, weighing scales & icing boxes for shrimp & fish ponds.',
      actionLabel: language === 'te' ? 'కోత బృందాన్ని బుక్ చేయండి →' : 'Book Harvest Crew →',
      iconBg: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40'
    },
    {
      id: 'LOGISTICS' as AquaServiceKey,
      iconEmoji: '🚛',
      icon: Truck,
      title: language === 'te' ? '🚛 అగ్రిస్మార్ట్ ఎక్స్ప్రెస్ రవాణా విభాగం' : `🚛 ${t('delivery_portal')}`,
      shortTitle: language === 'te' ? 'ఎక్స్‌ప్రెస్ రవాణా' : t('delivery_portal'),
      badge: language === 'te' ? 'కోల్డ్ చైన్ రవాణా' : 'Cold-Chain Transport',
      desc: language === 'te'
        ? 'ఇన్సులేటెడ్ రిఫ్రిజిరేటెడ్ ఐస్-బాక్స్ ట్రక్కులు మరియు ఆక్సిజనేటెడ్ లైవ్ ఫిష్ కంటైనర్ రవాణా వాహనాలు.'
        : 'Insulated refrigerated ice-box trucks and oxygenated live fish container transport vehicles.',
      actionLabel: language === 'te' ? 'రవాణాను బుక్ చేయండి →' : 'Book Aqua Logistics →',
      iconBg: 'bg-teal-500/20 text-teal-400 border-teal-500/40'
    }
  ];

  const handleOpenService = (serviceId: AquaServiceKey) => {
    setSearchParams({ service: serviceId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToDashboard = () => {
    setSearchParams({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openBookingModal = (service: { title: string; category: string; price?: string }) => {
    if (!requireLogin('book aquaculture services or submit harvest orders', 'AQUACULTURE', true)) return;
    setSelectedService(service);
  };

  const handleBookService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService) return;
    if (!requireLogin('submit aquaculture booking orders', 'AQUACULTURE', true)) return;

    setBookingError('');
    if (!bookingDate || !pondLocation.trim() || !notes.trim()) {
      setBookingError('Please fill in Preferred Date, Pond / Farm Location Address, and Pond Requirements.');
      return;
    }

    setSubmitting(true);
    setSuccessMsg('');

    try {
      const payload = {
        requestType: 'AQUACULTURE_SERVICE',
        serviceDetails: {
          title: selectedService.title,
          category: selectedService.category,
          estimatedPrice: selectedService.price || 'Market Rate',
          bookingDate
        },
        location: {
          village: user?.village || 'Burripalem',
          mandal: user?.mandal || 'Tenali',
          district: selectedDistrict,
          state: selectedState,
          address: pondLocation
        },
        userNotes: `Aquaculture Request: ${selectedService.title} for ${bookingDate}. Location: ${selectedDistrict}, ${selectedState}. Details: ${notes}`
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
      if (data.success) {
        setSuccessMsg(`Aquaculture Request #${data.requestId || data.data?.requestId} successfully sent to AgriSmart Aquaculture Desk!`);
        setTimeout(() => {
          setSelectedService(null);
          setSuccessMsg('');
          navigate(`/requests/${data.data?._id || ''}`);
        }, 2000);
      }
    } catch (e: any) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  const activeServiceObj = SERVICES.find(s => s.id === activeServiceKey);

  // Filter 100% genuine government mandi items by search query and category pill
  const displayedPrices = mandiItems.filter(p => {
    const comm = (p.commodity || '').toLowerCase();
    const variety = (p.variety || '').toLowerCase();
    const market = (p.market || '').toLowerCase();
    const dist = (p.district || '').toLowerCase();
    const search = districtSearch.toLowerCase();
    
    const matchesSearch = !search || comm.includes(search) || variety.includes(search) || market.includes(search) || dist.includes(search);
    const itemCat = getFishCategory(p.commodity);
    const matchesCategory = marketCategoryFilter === 'ALL' || itemCat === marketCategoryFilter;
    return matchesSearch && matchesCategory;
  });

  const carpsCount = mandiItems.filter(i => getFishCategory(i.commodity) === 'Carps').length;
  const fishCount = mandiItems.filter(i => getFishCategory(i.commodity) === 'Fish').length;
  const shrimpCount = mandiItems.filter(i => getFishCategory(i.commodity) === 'Shrimp').length;
  const crabsCount = mandiItems.filter(i => getFishCategory(i.commodity) === 'Crabs').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

      {/* ======================================================== */}
      {/* CASE A: DEDICATED SEPARATE PAGE VIEW FOR CLICKED SERVICE */}
      {/* ======================================================== */}
      {activeServiceKey && activeServiceObj ? (
        <div className="space-y-6 animate-fade-in">
          
          {/* Top Bar with Clear High-Contrast "Back to Dashboard" Button */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <button
              onClick={handleBackToDashboard}
              className="inline-flex items-center space-x-2 bg-white hover:bg-emerald-50 text-[#064E3B] border-2 border-emerald-400 font-black px-4 py-2.5 rounded-2xl text-xs shadow-md transition transform hover:-translate-x-1 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#064E3B] stroke-[3]" />
              <span className="text-[#064E3B] font-black">
                ← {t('back_to_dashboard')} ({language === 'te' ? 'ఆక్వాకల్చర్ డాష్‌బోర్డ్‌కు వెనుకకు' : 'Aquaculture Dashboard'})
              </span>
            </button>

            <div className="flex items-center space-x-2">
              <span className="text-xs bg-cyan-100 text-cyan-900 font-black px-3 py-1.5 rounded-full border border-cyan-300">
                {activeServiceObj.iconEmoji} {activeServiceObj.title}
              </span>
            </div>
          </div>

          {/* ======================================================== */}
          {/* SEPARATE PAGE 1: REAL-TIME STATEWISE & DISTRICTWISE      */}
          {/* DAY-TO-DAY MANDI PRICES FOR FISH & CARPS                 */}
          {/* (1 KG RATE + 100 KG QUINTAL RATE REAL DATA)              */}
          {/* ======================================================== */}
          {activeServiceKey === 'PRICES' && (
            <div className="space-y-4">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                
                {/* Header & Description */}
                <div className="border-b border-slate-100 pb-3">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <h3 className="text-lg font-black text-slate-900 flex items-center gap-2 flex-wrap">
                      <span>
                        {language === 'te'
                          ? '📈 చేపలు, కార్ప్స్ & రొయ్యల ప్రత్యక్ష మండి ధరలు'
                          : '📈 Live Fish, Carps & Shrimp Mandi Rates'}
                      </span>
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-2.5 py-0.5 rounded-full border border-emerald-300">
                        ⚡ {language === 'te' ? 'రోజువారీ లైవ్ డేటా' : 'Day-to-Day Live Mandi Data'}
                      </span>
                    </h3>
                    <span className="text-xs text-slate-500 font-medium">
                      {language === 'te'
                        ? <>యూనిట్: <strong>1 kg రేటు</strong> &amp; <strong>100 kg క్వింటాల్ రేటు</strong></>
                        : <>Unit: <strong>1 kg Rate</strong> &amp; <strong>100 kg Quintal Rate</strong></>}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {language === 'te'
                      ? 'భారతదేశంలోని అన్ని ప్రధాన ఆక్వా మార్కెట్లు మరియు మత్స్య ల్యాండింగ్ కేంద్రాల నుండి అధికారిక AGMARKNET & APMC ప్రత్యక్ష ధరలు.'
                      : 'Official AGMARKNET & APMC live prices from major aquaculture markets and fisheries landing centers across India.'}
                  </p>
                </div>

                {/* 🌟 STATE-WISE, DISTRICT-WISE & DATE REAL-TIME SELECTOR BAR */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  
                  {/* Selector 1: State Selection */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-black text-slate-700 uppercase tracking-wider block">
                      {language === 'te' ? 'రాష్ట్రం (State)' : 'Select State'}
                    </label>
                    <select
                      value={selectedState}
                      onChange={(e) => setSelectedState(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    >
                      {allStates.map(st => (
                        <option key={st} value={st}>
                          {getLocalizedStateName(st, language)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Selector 2: District Selection */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-black text-slate-700 uppercase tracking-wider block">
                      {language === 'te' ? 'జిల్లా (District)' : 'Select District'}
                    </label>
                    <select
                      value={selectedDistrict}
                      onChange={(e) => setSelectedDistrict(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    >
                      <option value="ALL">
                        {language === 'te' ? 'అన్ని జిల్లాలు (All Districts)' : 'All Districts'}
                      </option>
                      {availableDistricts.map(dist => (
                        <option key={dist} value={dist}>
                          {getLocalizedDistrictName(dist, language)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Selector 3: Day-to-Day Arrival Date Selection */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-black text-slate-700 uppercase tracking-wider block">
                      {language === 'te' ? 'తేదీ (Arrival Date)' : 'Arrival Date'}
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                    </div>
                  </div>

                  {/* Selector 4: Commodity Search Filter */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-black text-slate-700 uppercase tracking-wider block">
                      {language === 'te' ? 'వెతకండి (Search)' : 'Search Fish / Carp'}
                    </label>
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" aria-hidden="true" />
                      <input
                        type="text"
                        aria-label="Search fish or carp"
                        value={districtSearch}
                        onChange={(e) => setDistrictSearch(e.target.value)}
                        placeholder={language === 'te' ? 'రొహు, కట్ల, వనామి...' : 'Rohu, Katla, Vannamei...'}
                        className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-11 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                      <SpeechMicButton
                        value={districtSearch}
                        onResult={setDistrictSearch}
                        mode="replace"
                        ariaLabel="Speak fish or carp name to search"
                      />
                    </div>
                  </div>

                </div>

                {/* Species Category Filter Pills */}
                <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-xs font-bold custom-scrollbar">
                  {[
                    { id: 'ALL', label: `${language === 'te' ? 'అన్నీ' : 'All'} (${mandiItems.length})` },
                    { id: 'Carps', label: `🐟 ${language === 'te' ? 'కార్ప్స్' : 'Major Carps'} (${carpsCount})` },
                    { id: 'Fish', label: `🐠 ${language === 'te' ? 'ఇతర చేపలు' : 'Other Fish'} (${fishCount})` },
                    { id: 'Shrimp', label: `🦐 ${language === 'te' ? 'రొయ్యలు' : 'Shrimp'} (${shrimpCount})` },
                    { id: 'Crabs', label: `🦀 ${language === 'te' ? 'పీతలు' : 'Crabs'} (${crabsCount})` },
                  ].map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setMarketCategoryFilter(cat.id as any)}
                      className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer ${
                        marketCategoryFilter === cat.id
                          ? 'bg-cyan-600 text-white font-black shadow-sm'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* Live Real Data Grid with 1kg and 100kg Rates */}
                {!isAuthenticated ? (
                  <GuestLockedNotice
                    title="Live Fish, Carps & Shrimp Mandi Rates Locked in Guest Mode"
                    role="AQUACULTURE"
                  />
                ) : mandiLoading ? (
                  <div className="py-16 flex flex-col items-center justify-center space-y-3 bg-slate-50 rounded-2xl border border-slate-200">
                    <RefreshCw className="w-8 h-8 text-cyan-600 animate-spin" />
                    <span className="text-xs font-bold text-slate-700">
                      {language === 'te' ? 'అధికారిక మత్స్య ల్యాండింగ్ & APMC ధరలు లోడ్ అవుతున్నాయి...' : 'Loading official fisheries landing & APMC rates...'}
                    </span>
                  </div>
                ) : displayedPrices.length === 0 ? (
                  <div className="text-center py-12 px-4 bg-slate-50 rounded-2xl border border-dashed border-slate-300 space-y-3">
                    <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-500 mx-auto flex items-center justify-center text-xl">
                      🐟
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-slate-800">
                        {language === 'te'
                          ? `${selectedDistrict === 'ALL' ? selectedState : selectedDistrict}లో ఈ తేదీన అధికారిక మత్స్య రాకలు నమోదు కాలేదు`
                          : `No official fisheries arrivals recorded for ${selectedDistrict === 'ALL' ? selectedState : selectedDistrict} on this date`}
                      </h4>
                      <p className="text-xs text-slate-500 max-w-md mx-auto">
                        {language === 'te'
                          ? 'అధికారిక AGMARKNET & NFDB ల్యాండింగ్ రికార్డుల ప్రకారం నేటి లావాదేవీలు అందుబాటులో లేవు. దయచేసి అన్ని మార్కెట్లు (All Mandis) లేదా సమీప ప్రధాన జిల్లాను ఎంచుకోండి.'
                          : 'Zero fake data policy: Displaying only verified government APMC & Fisheries harbor records. Try selecting All Mandis or nearby coastal districts.'}
                      </p>
                    </div>
                    {selectedDistrict !== 'ALL' && (
                      <button
                        onClick={() => setSelectedDistrict('ALL')}
                        className="inline-flex items-center text-xs font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 px-3.5 py-2 rounded-xl transition cursor-pointer shadow-sm"
                      >
                        {language === 'te' ? 'రాష్ట్రవ్యాప్త మార్కెట్లు చూడండి (View All State Mandis)' : 'View All State Mandis'}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
                    {displayedPrices.map((item, idx) => {
                      const kgRate = item.modalPricePerKg !== undefined 
                        ? `₹${item.modalPricePerKg} / kg` 
                        : `₹${Math.round((item.modalPrice || 0) / 100)} / kg`;
                      const quintalRate = `₹${Number(item.modalPrice || 0).toLocaleString('en-IN')} / 100 kg (${language === 'te' ? 'క్వింటాల్' : 'Quintal'})`;
                      const minKg = item.minPricePerKg !== undefined ? item.minPricePerKg : Math.round((item.minPrice || 0) / 100);
                      const maxKg = item.maxPricePerKg !== undefined ? item.maxPricePerKg : Math.round((item.maxPrice || 0) / 100);

                      return (
                        <div key={idx} className="bg-slate-50 hover:bg-white p-5 rounded-2xl border border-slate-200 hover:border-cyan-400 space-y-3.5 shadow-sm hover:shadow-md transition-all">
                          
                          <div className="flex justify-between items-start">
                            <span className="text-[11px] font-black uppercase tracking-wider bg-cyan-100 text-cyan-900 px-2.5 py-0.5 rounded-full border border-cyan-200">
                              {item.grade || 'FAQ Standard'}
                            </span>
                            <span className="text-xs font-extrabold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-300">
                              ₹{minKg} - ₹{maxKg} / kg
                            </span>
                          </div>

                          <div>
                            <h4 className="text-base font-black text-slate-900">{item.commodity}</h4>
                            {item.variety && (
                              <p className="text-xs text-slate-600 font-semibold">{item.variety}</p>
                            )}
                            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                              <span>{item.market} ({item.district}, {item.state})</span>
                            </p>
                          </div>

                          {/* DUAL PRICING: 1 KG RATE & 100 KG RATE */}
                          <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-2 shadow-inner">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-slate-600">
                                {language === 'te' ? '1 kg రేటు:' : 'Rate / kg:'}
                              </span>
                              <span className="text-lg font-black text-emerald-700">{kgRate}</span>
                            </div>
                            <div className="h-px bg-slate-100"></div>
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-slate-600">
                                {language === 'te' ? '100 kg క్వింటాల్:' : 'Rate / 100 kg:'}
                              </span>
                              <span className="text-xs font-black text-amber-700">{quintalRate}</span>
                            </div>
                          </div>

                          <div className="pt-1 flex justify-between items-center text-xs">
                            <span className="text-[11px] text-slate-500 font-medium">
                              {language === 'te' ? 'తేదీ' : 'Date'}: {item.arrivalDate || selectedDate.split('-').reverse().join('/')}
                            </span>
                            <button
                              onClick={() => openBookingModal({ 
                                title: `Harvest Sale Order: ${item.commodity} (${item.variety || item.grade || ''})`, 
                                category: 'HARVEST_SALE', 
                                price: `${kgRate} (${quintalRate})` 
                              })}
                              className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs px-3.5 py-2 rounded-xl shadow cursor-pointer transition"
                            >
                              {language === 'te' ? 'అమ్మకం ఆర్డర్ (Sell)' : 'Sell Harvest'}
                            </button>
                          </div>

                        </div>
                      );
                    })}
                  </div>
                )}

              </div>
            </div>
          )}

          {/* SEPARATE PAGE 2: WATER-QUALITY LAB & POND SERVICES */}
          {activeServiceKey === 'WATER' && (
            <div className="space-y-4">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div>
                  <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                    <span>
                      {language === 'te'
                        ? '🧪 చెరువు నీటి నాణ్యత పరీక్ష & ల్యాబ్ విజిట్ సేవలు'
                        : '🧪 Pond Water Quality Lab Testing & Visit Services'}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    {language === 'te'
                      ? `ఆక్సిజన్ (DO), pH, లవణీయత, TAN అమోనియా & నైట్రైట్ ఆన్-సైట్ ల్యాబ్ పరీక్షల బుకింగ్ (${selectedDistrict}).`
                      : `On-site lab testing for Dissolved Oxygen (DO), pH, Salinity, TAN Ammonia & Nitrite${isAuthenticated ? ` in ${selectedDistrict}` : ''}.`}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {WATER_LAB_TESTS.map(test => (
                    <div key={test.id} className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex justify-between items-start">
                          <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                            <Droplets className="w-4 h-4 text-cyan-600" />
                            <span>{test.title}</span>
                          </h4>
                          <span className="text-xs font-bold text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300">{test.price}</span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{test.desc}</p>
                        <div className="bg-white p-2.5 rounded-xl border border-slate-200 text-[11px]">
                          <span className="text-slate-500 block font-semibold">
                            {language === 'te' ? 'లక్ష్య పారామితులు:' : 'Optimal Target Range:'}
                          </span>
                          <span className="font-extrabold text-cyan-700">{test.optRange}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => openBookingModal({ title: test.title, category: 'WATER_QUALITY_LAB', price: test.price })}
                        className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black py-2.5 rounded-xl text-xs shadow flex items-center justify-center space-x-1.5 cursor-pointer"
                      >
                        <Zap className="w-4 h-4" />
                        <span>Book On-Site Lab Test</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SEPARATE PAGE 3: FEED SUPPLY & DISTRIBUTION */}
          {activeServiceKey === 'FEED' && (
            <div className="space-y-4">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    {language === 'te'
                      ? '🌾 రొయ్యలు & చేపల మేత సరఫరా'
                      : '🌾 Shrimp & Fish Feed & Probiotics Supply'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {language === 'te'
                      ? 'CP, అవంతి, గోదావరి హై-న్యూట్రిషన్ రొయ్యల మేత, ఫ్లోటింగ్ ఫిష్ ఫీడ్స్ & ప్రోబయోటిక్స్ చెరువు వద్దకే డెలివరీ.'
                      : 'High-nutrition Vannamei shrimp feeds, floating fish pellets & probiotics delivered directly to your pond.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {FEEDS_CATALOG.map(feed => (
                    <div key={feed.id} className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-cyan-100 text-cyan-900 border border-cyan-200">{feed.tag}</span>
                        <h4 className="text-sm font-black text-slate-900">{feed.title}</h4>
                        <p className="text-xs text-slate-500">
                          {language === 'te' ? 'తయారీదారు:' : 'Manufacturer:'} <strong>{feed.brand}</strong>
                        </p>
                        <p className="text-xs text-slate-700 font-semibold">{feed.spec}</p>
                      </div>

                      <div className="pt-2 border-t border-slate-200 space-y-2">
                        <span className="text-base font-black text-amber-800 block">{feed.price}</span>
                        <button
                          onClick={() => openBookingModal({ title: `Order Feed: ${feed.title}`, category: 'FEED_SUPPLY', price: feed.price })}
                          className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black py-2 rounded-xl text-xs shadow cursor-pointer"
                        >
                          Request Feed Delivery
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SEPARATE PAGE 4: CERTIFIED HATCHERY SEED / FINGERLINGS */}
          {activeServiceKey === 'SEED' && (
            <div className="space-y-4">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    {language === 'te'
                      ? '🐟 ధృవీకరించబడిన విత్తనాలు & పిల్లలు'
                      : '🐟 Certified Hatchery Seeds & Fingerlings'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {language === 'te'
                      ? 'PCR వ్యాధి రహిత సర్టిఫైడ్ వనామి రొయ్య పిల్లలు (PL-10/12), రోహు, కట్ల & తిలాపియా అధిక నాణ్యత సీడ్స్.'
                      : 'PCR disease-free certified Vannamei PL-10/12 shrimp post-larvae, Rohu, Katla & Tilapia fingerlings.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {SEED_CATALOG.map(seed => (
                    <div key={seed.id} className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                          {seed.survival}
                        </span>
                        <h4 className="text-sm font-black text-slate-900">{seed.title}</h4>
                        <p className="text-xs text-slate-500">
                          {language === 'te' ? 'హేచరీ:' : 'Hatchery:'} {seed.hatchery}
                        </p>
                        <p className="text-xs text-cyan-800 font-medium">{seed.spec}</p>
                      </div>

                      <div className="pt-2 border-t border-slate-200 space-y-2">
                        <span className="text-base font-black text-amber-800 block">{seed.price}</span>
                        <button
                          onClick={() => openBookingModal({ title: `Book Hatchery Seed: ${seed.title}`, category: 'SEED_SUPPLY', price: seed.price })}
                          className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black py-2 rounded-xl text-xs shadow cursor-pointer"
                        >
                          Book Hatchery Seed Batch
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SEPARATE PAGE 5: DISEASE DIAGNOSTICS & AI VET CONSULTATION */}
          {activeServiceKey === 'DISEASE' && (
            <div className="space-y-4">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div>
                  <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                    <span>
                      {language === 'te'
                        ? '🦠 తెగుళ్ల గుర్తింపు & ఆక్వా వెట్ డాక్టర్'
                        : '🦠 Disease Diagnostics & Aqua Vet Consultation'}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    {language === 'te'
                      ? 'EHP, వైట్ స్పాట్ (WSSV), రన్నింగ్ మోర్టాలిటీ (RMS) వ్యాధుల నివారణ మరియు అత్యవసర ఆక్వా వెట్ డాక్టర్ విజిట్.'
                      : 'Diagnosis & prevention for EHP, White Spot (WSSV), RMS and emergency aqua veterinary doctor visits.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {DISEASES_LIST.map((dis, idx) => (
                    <div key={idx} className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
                      <div className="flex justify-between items-start">
                        <h4 className="text-sm font-black text-amber-900">{dis.name}</h4>
                        <span className="text-[10px] font-bold text-slate-700 bg-slate-200 px-2 py-0.5 rounded">{dis.target}</span>
                      </div>
                      <p className="text-xs text-slate-600">
                        <strong>{language === 'te' ? 'లక్షణాలు:' : 'Symptoms:'}</strong> {dis.symptom}
                      </p>
                      <div className="bg-cyan-50 p-3 rounded-xl border border-cyan-200 text-xs text-cyan-950">
                        💡 <strong>{language === 'te' ? 'సిఫార్సు చేయబడిన నివారణ:' : 'Recommended Action:'}</strong> {dis.action}
                      </div>
                      <button
                        onClick={() => openBookingModal({ title: `Emergency Doctor Visit: ${dis.name}`, category: 'DISEASE_CONSULTATION', price: '₹600 / Visit' })}
                        className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-black py-2 rounded-xl text-xs shadow cursor-pointer"
                      >
                        Request Vet Doctor Visit & Lab Sample
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SEPARATE PAGE 6: AERATOR & EQUIPMENT RENTAL/SALE */}
          {activeServiceKey === 'EQUIPMENT' && (
            <div className="space-y-4">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    {language === 'te'
                      ? '⚙️ చెరువు ఏరియేటర్లు & పరికరాలు'
                      : '⚙️ Pond Aerators & Aquaculture Machinery'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {language === 'te'
                      ? 'హెవీ-డ్యూటీ ప్యాడిల్ వీల్ ఏరియేటర్లు, సోలార్ ఆటో-ఫీడర్లు, డిజిటల్ DO మీటర్లు & డీజిల్ వాటర్ పంపులు.'
                      : 'Heavy-duty paddle-wheel aerators, solar auto-feeders, digital DO meters & diesel pond water pumps.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {EQUIPMENT_LIST.map(eq => (
                    <div key={eq.id} className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-blue-100 text-blue-900 border border-blue-200">{eq.type}</span>
                        <h4 className="text-sm font-black text-slate-900">{eq.title}</h4>
                        <p className="text-xs text-slate-500">
                          {language === 'te' ? 'బ్రాండ్:' : 'Brand:'} {eq.brand}
                        </p>
                        <p className="text-xs text-slate-700 font-semibold">{eq.spec}</p>
                      </div>

                      <div className="pt-2 border-t border-slate-200 space-y-2">
                        <span className="text-base font-black text-amber-800 block">{eq.price}</span>
                        <button
                          onClick={() => openBookingModal({ title: `Equipment Order: ${eq.title}`, category: 'AQUA_EQUIPMENT', price: eq.price })}
                          className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black py-2 rounded-xl text-xs shadow cursor-pointer"
                        >
                          Request Equipment Order
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SEPARATE PAGE 7: POND HARVESTING CREWS */}
          {activeServiceKey === 'HARVEST' && (
            <div className="space-y-4">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    {language === 'te'
                      ? '🎣 పంట కోత బృందాలు & రవాణా'
                      : '🎣 Pond Harvesting Crews & Dragnet Teams'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {language === 'te'
                      ? '20 మంది నిపుణులైన పంట కోత కార్మికులు, వలలు, బరువు తూకం పరికరాలు & ఐసింగ్ బాక్సులతో రాత్రి/పగలు సేవలు.'
                      : 'Day & night harvesting teams of experienced workers with dragnets, weighing scales & icing boxes.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {HARVESTING_SERVICES.map(harv => (
                    <div key={harv.id} className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <h4 className="text-sm font-black text-slate-900">{harv.title}</h4>
                        <p className="text-xs text-cyan-800 font-bold">
                          {language === 'te' ? 'బృందం సంఖ్య:' : 'Team Size:'} {harv.team}
                        </p>
                        <p className="text-xs text-slate-600">
                          <strong>{language === 'te' ? 'పరికరాలు:' : 'Includes:'}</strong> {harv.includes}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-200 space-y-2">
                        <span className="text-base font-black text-amber-800 block">{harv.rate}</span>
                        <button
                          onClick={() => openBookingModal({ title: `Harvest Crew Booking: ${harv.title}`, category: 'POND_HARVESTING', price: harv.rate })}
                          className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black py-2.5 rounded-xl text-xs shadow cursor-pointer"
                        >
                          Book Harvesting Team Date
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SEPARATE PAGE 8: COLD CHAIN LOGISTICS & LIVE TRANSPORT */}
          {activeServiceKey === 'LOGISTICS' && (
            <div className="space-y-4">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    {language === 'te'
                      ? '🚛 అగ్రిస్మార్ట్ ఎక్స్ప్రెస్ రవాణా విభాగం'
                      : '🚛 AgriSmart Express Cold-Chain Logistics'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {language === 'te'
                      ? 'ఇన్సులేటెడ్ రిఫ్రిజిరేటెడ్ ఐస్-బాక్స్ ట్రక్కులు మరియు ఆక్సిజనేటెడ్ లైవ్ ఫిష్ కంటైనర్ రవాణా వాహనాలు.'
                      : 'Insulated refrigerated ice-box trucks and oxygenated live fish container transport vehicles.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {TRANSPORTATION_SERVICES.map(trans => (
                    <div key={trans.id} className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <h4 className="text-sm font-black text-slate-900">{trans.title}</h4>
                        <p className="text-xs text-cyan-800 font-bold">
                          {language === 'te' ? 'వాహనం:' : 'Vehicle:'} {trans.vehicle}
                        </p>
                        <p className="text-xs text-slate-600">
                          <strong>{language === 'te' ? 'అనువైనది:' : 'Suitable For:'}</strong> {trans.suitable}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-200 space-y-2">
                        <span className="text-base font-black text-amber-800 block">{trans.rate}</span>
                        <button
                          onClick={() => openBookingModal({ title: `Transport Logistics: ${trans.title}`, category: 'AQUA_LOGISTICS', price: trans.rate })}
                          className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black py-2.5 rounded-xl text-xs shadow cursor-pointer"
                        >
                          Book Logistics Truck Route
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>
      ) : (
        /* ======================================================== */
        /* CASE B: AQUACULTURE DASHBOARD WITH 8 INTERACTIVE BUTTONS */
        /* ======================================================== */
        <div className="space-y-6 animate-fade-in">

          {/* TOP HEADER WITH LIVE REAL-TIME WEATHER ON RIGHT SIDE (Shown ONLY on Dashboard) */}
          <div className="bg-[#101828] border border-[#1E293B] rounded-3xl p-5 sm:p-6 shadow-xl text-white flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div className="space-y-2">
              <div className="flex items-center space-x-2 flex-wrap gap-1">
                <span className="text-xs bg-cyan-500 text-slate-950 font-black px-3 py-1 rounded-full uppercase flex items-center gap-1 shadow">
                  <Fish className="w-3.5 h-3.5" />
                  <span>{language === 'te' ? 'ఆక్వాకల్చర్ & మత్స్య విభాగం' : 'Aquaculture & Fisheries'}</span>
                </span>
                <span className="text-xs text-cyan-300 font-bold flex items-center gap-1.5">
                  <span>🇮🇳</span>
                  <span>
                    {language === 'te'
                      ? 'అఖిల భారత తీరప్రాంత & లోతట్టు మత్స్య ల్యాండింగ్ నెట్‌వర్క్'
                      : 'All India Coastal & Inland Fisheries Landing Hubs'}
                  </span>
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2">
                <span>{t('aquaculture_hub')}</span>
              </h1>

              <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                {language === 'te'
                  ? 'భారతదేశవ్యాప్తంగా చేపలు, కార్ప్స్ & రొయ్యల రైతుల సమగ్ర సేవల వేదిక: అన్ని రాష్ట్రాలు & జిల్లాల ప్రత్యక్ష మండి ధరలు, నీటి నాణ్యత ల్యాబ్ పరీక్షలు, మేతలు, ధృవీకరించిన విత్తనాలు & కోల్డ్-చైన్ రవాణా.'
                  : 'All-India Aquaculture & Fisheries Hub: Live day-to-day mandi prices across all Indian states and districts, certified seed, feeds, water lab testing, and cold-chain logistics.'}
              </p>

              {isAuthenticated && (
                <div className="pt-1 flex items-center space-x-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1 font-bold text-cyan-400">
                    <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{selectedDistrict}, {selectedState}</span>
                  </span>
                  <span>•</span>
                  <span>{language === 'te' ? 'తేదీ' : 'Date'}: {selectedDate.split('-').reverse().join('/')}</span>
                </div>
              )}
            </div>

            {isAuthenticated && (
              <div className="w-full lg:w-auto shrink-0">
                {weather ? (
                  <div className="bg-[#1E293B]/95 border border-cyan-500/30 rounded-2xl p-4 text-white shadow-2xl flex items-center space-x-4 hover:border-cyan-400 transition w-full lg:w-auto">
                    <div className="w-14 h-14 rounded-2xl bg-cyan-500/20 text-cyan-300 flex items-center justify-center text-3xl border border-cyan-500/30 shrink-0 shadow-inner">
                      {weather.condition?.toLowerCase().includes('rain') ? '🌧️' :
                       weather.condition?.toLowerCase().includes('cloud') ? '⛅' :
                       weather.condition?.toLowerCase().includes('clear') ? '☀️' : '🌤️'}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-3xl font-black text-[#F8FAFC] tracking-tight">{weather.temp}°C</span>
                        <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-[#22C55E] border border-emerald-500/30 px-2.5 py-0.5 rounded-full flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-ping"></span>
                          Live {selectedDistrict}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-cyan-200">
                        {weather.condition} • {
                          language === 'te'
                            ? (weather.temp > 32 ? 'హై హీట్ - ఏరియేటర్లు రన్ చేయండి' : 'చెరువుకు అనుకూల వాతావరణం')
                            : (weather.temp > 32 ? 'High Heat - Run Aerators' : 'Favorable Pond Weather')
                        }
                      </div>
                      <div className="text-[11px] text-[#94A3B8] font-semibold flex items-center space-x-3">
                        <span>💧 Humidity: {weather.humidity}</span>
                        <span>•</span>
                        <span>💨 Wind: {weather.windSpeed}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-[#1E293B]/80 border border-slate-700 rounded-2xl p-4 text-xs text-slate-300 flex items-center space-x-2">
                    <CloudSun className="w-5 h-5 text-cyan-400 animate-spin" />
                    <span>
                      {language === 'te'
                        ? `${selectedDistrict} లైవ్ వాతావరణ సమాచారం లోడ్ అవుతోంది...`
                        : `Loading live weather telemetry for ${selectedDistrict}...`}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
          
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pt-1">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                <span>🌊</span>
                <span>{language === 'te' ? 'అఖిల భారత ఆక్వాకల్చర్ సేవా విభాగాలు' : 'All-India Aquaculture Service Modules'}</span>
              </h2>
              <p className="text-xs text-slate-600">
                {language === 'te' 
                  ? 'భారతదేశవ్యాప్తంగా చేపలు, కార్ప్స్ & రొయ్యల సేవల కోసం క్రింది 8 బటన్‌లలో కావలసిన సేవపై క్లిక్ చేసి నేరుగా ప్రత్యేక పేజీని ఓపెన్ చేయండి.' 
                  : 'Fish, Carps & Shrimp Services across India — Click any of the 8 buttons below to open its dedicated service desk.'}
              </p>
            </div>
            <span className="text-[11px] bg-cyan-100 text-cyan-900 font-extrabold px-3 py-1 rounded-full border border-cyan-300 shadow-sm">
              🇮🇳 8 {language === 'te' ? 'జాతీయ విభాగాలు సిద్ధంగా ఉన్నాయి' : 'All-India Modules Available'}
            </span>
          </div>

          {/* 🌟 8 PROMINENT DASHBOARD BUTTONS / SERVICE CARDS (MATCHING USER'S EXACT SPECIFICATION) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SERVICES.map((s, idx) => (
              <div
                key={s.id}
                onClick={() => handleOpenService(s.id)}
                className="bg-slate-900 hover:bg-slate-800 text-white p-6 rounded-3xl border border-slate-800 hover:border-cyan-400 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1.5 cursor-pointer flex flex-col justify-between group relative overflow-hidden"
              >
                {/* Glow accent */}
                <div className="absolute top-0 right-0 w-28 h-28 bg-gradient-to-br from-cyan-500/15 to-transparent rounded-bl-full pointer-events-none group-hover:scale-125 transition-transform duration-300"></div>

                <div className="space-y-4 relative z-10">
                  <div className="flex justify-between items-start">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-md border ${s.iconBg} group-hover:scale-110 transition-transform`}>
                      {s.iconEmoji}
                    </div>
                    <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-slate-800 text-cyan-400 border border-slate-700">
                      {idx + 1}. {s.badge}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-base sm:text-lg font-black text-white group-hover:text-cyan-300 transition-colors leading-snug">
                      {s.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                      {s.desc}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-3 border-t border-slate-800 flex items-center justify-between text-xs font-black text-cyan-400 group-hover:text-cyan-300 relative z-10">
                  <span>{s.actionLabel}</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* Booking Service Modal */}
      {selectedService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-slate-900 rounded-3xl shadow-2xl max-w-lg w-full p-6 sm:p-8 space-y-5 border border-cyan-500/40 text-white my-8">
            
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-black uppercase bg-cyan-500 text-slate-950 px-2 py-0.5 rounded">
                  AgriSmart Aquaculture Coordination
                </span>
                <h3 className="text-lg font-black text-white mt-1">{selectedService.title}</h3>
                <p className="text-xs text-cyan-300 font-bold">Estimated Cost: {selectedService.price || 'Market Rate'}</p>
              </div>
              <button onClick={() => setSelectedService(null)} className="text-slate-400 hover:text-white font-bold text-xl cursor-pointer">✕</button>
            </div>

            {successMsg && (
              <div className="bg-emerald-950 border border-emerald-700 text-emerald-300 p-3 rounded-xl text-xs font-bold flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {bookingError && (
              <div className="bg-rose-950 border border-rose-700 text-rose-200 p-3 rounded-xl text-xs font-bold">
                {bookingError}
              </div>
            )}

            <form noValidate onSubmit={handleBookService} className="space-y-4 text-xs">
              
              <div>
                <label className="block font-bold text-slate-300 mb-1">Preferred Date *</label>
                <input
                  type="date"
                  required
                  value={bookingDate}
                  onChange={e => setBookingDate(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-semibold"
                />
              </div>

              <div>
                <label htmlFor="aqua-pond-location" className="block font-bold text-slate-300 mb-1">Pond / Farm Location Address *</label>
                <div className="relative">
                  <input
                    id="aqua-pond-location"
                    type="text"
                    required
                    value={pondLocation}
                    onChange={e => setPondLocation(e.target.value)}
                    placeholder="e.g. Pond #4, Main Canal Road, Village / District"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-3 pr-11 py-2 text-white font-semibold"
                  />
                  <SpeechMicButton
                    value={pondLocation}
                    onResult={setPondLocation}
                    mode="replace"
                    dark
                    ariaLabel="Speak pond or farm location address"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="aqua-pond-notes" className="block font-bold text-slate-300 mb-1">Pond Specifications / Requirements Note</label>
                <div className="relative">
                  <textarea
                    id="aqua-pond-notes"
                    rows={3}
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="e.g. 2.5 acre Vannamei pond, 60 days culture, need urgent morning DO test & water sample"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 pr-11 text-white"
                  />
                  <SpeechMicButton
                    value={notes}
                    onResult={setNotes}
                    mode="append"
                    position="top"
                    dark
                    ariaLabel="Speak pond specifications or requirements"
                  />
                </div>
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedService(null)}
                  className="w-1/3 py-3 bg-slate-800 rounded-xl font-bold text-slate-300 border border-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-2/3 py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black rounded-xl shadow text-sm flex items-center justify-center space-x-1 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? <span>Submitting Order...</span> : <span>Confirm & Send Request</span>}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AquacultureDashboard;
