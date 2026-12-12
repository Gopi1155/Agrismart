const Location = require('../models/Location');

// Comprehensive All-India Location Database (States, Districts & Mandals)
const allIndiaLocations = {
  "Andhra Pradesh": [
    "Guntur", "Krishna", "West Godavari", "East Godavari", "Visakhapatnam", "Prakasam", 
    "Nellore", "Chittoor", "Anantapur", "Kurnool", "YSR Kadapa", "Srikakulam", "Vizianagaram", 
    "Bapatla", "Eluru", "Palnadu", "Nandyal", "Tirupati", "NTR", "Kakinada", "Konaseema", 
    "Anakapalli", "Alluri Sitharama Raju", "Parvathipuram Manyam", "Sri Sathya Sai", "Annamayya"
  ],
  "Telangana": [
    "Warangal", "Karimnagar", "Hyderabad", "Rangareddy", "Medchal-Malkajgiri", "Nalgonda", 
    "Khammam", "Nizamabad", "Mahbubnagar", "Sangareddy", "Siddipet", "Suryapet", 
    "Yadadri Bhuvanagiri", "Jagtial", "Kamareddy", "Mancherial", "Bhadradri Kothagudem", "Adilabad"
  ],
  "Punjab": [
    "Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda", "Firozpur", "Hoshiarpur", 
    "Gurdaspur", "Sangrur", "Moga", "Kapurthala", "Pathankot", "Fazilka", "Barnala", "Mansar"
  ],
  "Karnataka": [
    "Mandya", "Bengaluru Urban", "Bengaluru Rural", "Mysuru", "Belagavi", "Hubballi-Dharwad", 
    "Tumakuru", "Hassan", "Shivamogga", "Ballari", "Kalaburagi", "Udupi", "Dakshina Kannada", "Chikkamagaluru"
  ],
  "Tamil Nadu": [
    "Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Erode", "Tiruppur", 
    "Thanjavur", "Cuddalore", "Vellore", "Kanchipuram", "Dindigul", "Virudhunagar", "Kanyakumari", "Tirunelveli"
  ],
  "Maharashtra": [
    "Pune", "Nashik", "Nagpur", "Thane", "Chhatrapati Sambhajinagar (Aurangabad)", "Solapur", 
    "Kolhapur", "Ahmednagar", "Satara", "Sangli", "Jalgaon", "Amravati", "Nanded", "Latur", "Akola"
  ],
  "Gujarat": [
    "Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Jamnagar", "Junagadh", 
    "Anand", "Mehsana", "Kheda", "Banaskantha", "Bharuch", "Valsad", "Amreli"
  ],
  "Uttar Pradesh": [
    "Lucknow", "Kanpur", "Varanasi", "Agra", "Prayagraj", "Meerut", "Ghaziabad", 
    "Bareilly", "Aligarh", "Moradabad", "Gorakhpur", "Mathura", "Ayodhya", "Jhansi", "Muzaffarnagar"
  ],
  "Bihar": [
    "Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Purnia", "Darbhanga", "Rohtas", 
    "Saran", "Begusarai", "Samastipur", "Vaishali", "Nalanda"
  ],
  "West Bengal": [
    "Kolkata", "Howrah", "North 24 Parganas", "South 24 Parganas", "Hooghly", "Murshidabad", 
    "Nadia", "Paschim Medinipur", "Purba Medinipur", "Malda", "Darjeeling", "Jalpaiguri"
  ],
  "Rajasthan": [
    "Jaipur", "Jodhpur", "Kota", "Bikaner", "Ajmer", "Udaipur", "Bhilwara", 
    "Alwar", "Sikar", "Sri Ganganagar", "Hanumangarh", "Barmer"
  ],
  "Madhya Pradesh": [
    "Bhopal", "Indore", "Gwalior", "Jabalpur", "Ujjain", "Sagar", "Dewas", "Satna", "Ratlam", "Chhindwara"
  ],
  "Haryana": [
    "Karnal", "Ambala", "Hisar", "Rohtak", "Gurugram", "Faridabad", "Panipat", "Sonipat", "Yamunanagar", "Sirsa"
  ],
  "Kerala": [
    "Ernakulam", "Thiruvananthapuram", "Kozhikode", "Thrissur", "Palakkad", "Malappuram", "Kollam", "Alappuzha", "Kottayam", "Wayanad"
  ],
  "Odisha": [
    "Khordha (Bhubaneswar)", "Cuttack", "Ganjam", "Sambalpur", "Puri", "Balasore", "Sundargarh", "Bargarh", "Koraput"
  ],
  "Assam": [
    "Kamrup (Guwahati)", "Dibrugarh", "Jorhat", "Silchar", "Nagaon", "Tezpur", "Cachar"
  ],
  "Chhattisgarh": [
    "Raipur", "Bilaspur", "Durg", "Rajnandgaon", "Korba", "Jagdalpur"
  ],
  "Jharkhand": [
    "Ranchi", "Jamshedpur", "Dhanbad", "Bokaro", "Hazaribagh", "Deoghar"
  ],
  "Uttarakhand": [
    "Dehradun", "Haridwar", "Udham Singh Nagar", "Nainital", "Almora"
  ],
  "Himachal Pradesh": [
    "Shimla", "Kangra (Dharamshala)", "Mandi", "Solan", "Kullu", "Una"
  ]
};

// Hierarchy detailed structure for mandals & villages fallback
const locationHierarchy = {
  "Andhra Pradesh": {
    "Guntur": {
      "Tenali": ["Angalakuduru", "Nandivelugu", "Burripalem", "Pedavadlapudi"],
      "Mangalagiri": ["Atmakuru", "Kaza", "Kuragallu", "Nowlur", "Nidamarry"],
      "Amaravati": ["Dharanikota", "Endrai", "Karlapudi", "Lemalle"],
      "Chebrole": ["Vadamudi", "Pathareddypalem", "Gundavaram"]
    },
    "Krishna": {
      "Gudivada": ["Chilamathur", "Lingavaram", "Mallayapalem"],
      "Vijayawada Rural": ["Guntupalli", "Kondapalli", "Prasadampadu"],
      "Nuzvid": ["Borrangula", "Jangalapalle", "Mukkollupadu"]
    },
    "West Godavari": {
      "Eluru": ["Chatrai", "Denduluru", "Pedavegi"],
      "Bhimavaram": ["Chinamiram", "Rayalam", "Tundurru"]
    }
  },
  "Telangana": {
    "Warangal": {
      "Narsampet": ["Chennaraopet", "Duggondi", "Khanapur"],
      "Parkal": ["Atmakur", "Dharmaram", "Regonda"]
    },
    "Karimnagar": {
      "Huzurabad": ["Bornapalli", "Jammikunta", "Veenavanka"],
      "Choppadandi": ["Arnakonda", "Gumlapur", "Kothapalli"]
    }
  },
  "Punjab": {
    "Ludhiana": {
      "Jagraon": ["Galib Kalan", "Gurusar Kaonke", "Sherpur Kalan"],
      "Khanna": ["Bhadla", "Bija", "Issru"]
    },
    "Bhatinda": {
      "Rampura Phul": ["Bhai Rupa", "Chauke", "Pirkot"]
    }
  },
  "Karnataka": {
    "Mandya": {
      "Maddur": ["Channasandra", "Koppa", "Nidaghatta"]
    }
  }
};

exports.getStates = async (req, res) => {
  try {
    const states = Object.keys(allIndiaLocations);
    return res.json({ success: true, states });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getDistricts = async (req, res) => {
  try {
    const { state } = req.query;
    const targetState = state || 'Andhra Pradesh';
    const districts = allIndiaLocations[targetState] || (locationHierarchy[targetState] ? Object.keys(locationHierarchy[targetState]) : []);
    return res.json({ success: true, state: targetState, districts });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllIndiaLocations = async (req, res) => {
  try {
    return res.json({ success: true, data: allIndiaLocations });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMandals = async (req, res) => {
  try {
    const { state, district } = req.query;
    const targetState = state || 'Andhra Pradesh';
    const targetDistrict = district || 'Guntur';
    
    const mandals = (locationHierarchy[targetState] && locationHierarchy[targetState][targetDistrict])
      ? Object.keys(locationHierarchy[targetState][targetDistrict])
      : ['Headquarters', 'Central Mandal', 'North Mandal', 'South Mandal'];
    return res.json({ success: true, district: targetDistrict, mandals });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getVillages = async (req, res) => {
  try {
    const { state, district, mandal } = req.query;
    const targetState = state || 'Andhra Pradesh';
    const targetDistrict = district || 'Guntur';
    const targetMandal = mandal || 'Tenali';

    const villages = (locationHierarchy[targetState] && locationHierarchy[targetState][targetDistrict] && locationHierarchy[targetState][targetDistrict][targetMandal])
      ? locationHierarchy[targetState][targetDistrict][targetMandal]
      : ['Main Village', 'Gram Panchayat Center', 'South Village'];
    return res.json({ success: true, mandal: targetMandal, villages });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.allIndiaLocations = allIndiaLocations;
exports.locationHierarchy = locationHierarchy;
