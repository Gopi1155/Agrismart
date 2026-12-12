/**
 * All-India Comprehensive APMC Mandi Crop Catalog
 * Total commodities: 370
 * Categories:
 *  1. Vegetables (72) - 1kg rate & 100kg rate dual pricing
 *  2. Fruits (58) - 1kg rate & 100kg rate dual pricing
 *  3. Cereals / Grains & Millets (30) - Standard Mandi Quintal rate
 *  4. Pulses & Dals (32) - Standard Mandi Quintal rate
 *  5. Spices & Condiments (60) - Standard Mandi Quintal rate
 *  6. Oilseeds (27) - Standard Mandi Quintal rate
 *  7. Commercial Crops (50) - Standard Mandi Quintal rate
 *  8. Additional Agricultural Products (41) - Flowers, Dairy/Livestock & Fodder
 */

const ALL_INDIA_CROP_CATALOG = [
  {
    "commodity": "Tomato",
    "aliases": [
      "tomato",
      "tamatar",
      "thakkali",
      "tamata",
      "tamato",
      "tomatoes"
    ],
    "variety": "Hybrid / Local Desi",
    "grade": "FAQ",
    "minBase": 1600,
    "maxBase": 2800,
    "modalBase": 2200,
    "category": "Vegetables"
  },
  {
    "commodity": "Potato",
    "aliases": [
      "potato",
      "aloo",
      "alu",
      "bangaladumpa",
      "urulaikizhangu",
      "batata"
    ],
    "variety": "Jyoti / Kufri Pukhraj",
    "grade": "FAQ",
    "minBase": 1500,
    "maxBase": 2400,
    "modalBase": 1950,
    "category": "Vegetables"
  },
  {
    "commodity": "Onion",
    "aliases": [
      "onion",
      "pyaz",
      "kanda",
      "ulli",
      "ullipayalu",
      "vengayam",
      "eerulli"
    ],
    "variety": "Nashik Red / Bellary Medium",
    "grade": "FAQ",
    "minBase": 2100,
    "maxBase": 3500,
    "modalBase": 2800,
    "category": "Vegetables"
  },
  {
    "commodity": "Brinjal (Eggplant)",
    "aliases": [
      "brinjal",
      "baingan",
      "eggplant",
      "vankaya",
      "kathirikai",
      "aubergine"
    ],
    "variety": "Round Purple / Green Long",
    "grade": "FAQ",
    "minBase": 1800,
    "maxBase": 3100,
    "modalBase": 2450,
    "category": "Vegetables"
  },
  {
    "commodity": "Green Chilli",
    "aliases": [
      "green chilli",
      "hari mirch",
      "pachi mirapa",
      "pachai milagai",
      "hasiru menasinakayi"
    ],
    "variety": "G-4 / Jwala Fresh",
    "grade": "FAQ",
    "minBase": 3200,
    "maxBase": 5400,
    "modalBase": 4300,
    "category": "Vegetables"
  },
  {
    "commodity": "Red Chilli (Fresh)",
    "aliases": [
      "red chilli fresh",
      "lal mirch fresh",
      "erra mirapakaya fresh"
    ],
    "variety": "Sanam / Teja Fresh Pods",
    "grade": "FAQ",
    "minBase": 4500,
    "maxBase": 7200,
    "modalBase": 5800,
    "category": "Vegetables"
  },
  {
    "commodity": "Capsicum",
    "aliases": [
      "capsicum",
      "shimla mirch",
      "bell pepper",
      "boda mirapa",
      "kuda milagai"
    ],
    "variety": "Green Blocky / California Wonder",
    "grade": "Grade-A",
    "minBase": 3400,
    "maxBase": 5600,
    "modalBase": 4500,
    "category": "Vegetables"
  },
  {
    "commodity": "Cabbage",
    "aliases": [
      "cabbage",
      "patta gobhi",
      "bandagobi",
      "muttaikose",
      "kosu"
    ],
    "variety": "Golden Acre / Green Round",
    "grade": "FAQ",
    "minBase": 1100,
    "maxBase": 1900,
    "modalBase": 1500,
    "category": "Vegetables"
  },
  {
    "commodity": "Cauliflower",
    "aliases": [
      "cauliflower",
      "phool gobhi",
      "gobi phool",
      "kallukose",
      "hookosu"
    ],
    "variety": "Snowball / Pusa Deepali",
    "grade": "FAQ",
    "minBase": 1500,
    "maxBase": 2600,
    "modalBase": 2050,
    "category": "Vegetables"
  },
  {
    "commodity": "Broccoli",
    "aliases": [
      "broccoli",
      "hari gobhi",
      "green cauliflower"
    ],
    "variety": "Calabrese Green Sprouting",
    "grade": "Grade-A",
    "minBase": 4500,
    "maxBase": 8500,
    "modalBase": 6500,
    "category": "Vegetables"
  },
  {
    "commodity": "Carrot",
    "aliases": [
      "carrot",
      "gajar",
      "gajjara",
      "carrots",
      "red carrot"
    ],
    "variety": "Orange / Red Desi",
    "grade": "FAQ",
    "minBase": 2200,
    "maxBase": 3600,
    "modalBase": 2900,
    "category": "Vegetables"
  },
  {
    "commodity": "Beetroot",
    "aliases": [
      "beetroot",
      "chukandar",
      "beet",
      "beetrut"
    ],
    "variety": "Crimson Globe Round",
    "grade": "FAQ",
    "minBase": 2100,
    "maxBase": 3300,
    "modalBase": 2700,
    "category": "Vegetables"
  },
  {
    "commodity": "Radish",
    "aliases": [
      "radish",
      "mooli",
      "mullangi",
      "mulla",
      "white radish"
    ],
    "variety": "Pusa Chetki / White Long",
    "grade": "FAQ",
    "minBase": 1300,
    "maxBase": 2200,
    "modalBase": 1750,
    "category": "Vegetables"
  },
  {
    "commodity": "Turnip",
    "aliases": [
      "turnip",
      "shalgam",
      "salgam",
      "shalgum"
    ],
    "variety": "Purple Top White Globe",
    "grade": "FAQ",
    "minBase": 1600,
    "maxBase": 2600,
    "modalBase": 2100,
    "category": "Vegetables"
  },
  {
    "commodity": "Sweet Potato",
    "aliases": [
      "sweet potato",
      "shakarkand",
      "chilakada dumpa",
      "sakkaraivalli kizhangu",
      "genasu"
    ],
    "variety": "Red Skin White Flesh",
    "grade": "FAQ",
    "minBase": 2200,
    "maxBase": 3400,
    "modalBase": 2800,
    "category": "Vegetables"
  },
  {
    "commodity": "Yam",
    "aliases": [
      "yam",
      "jimikand",
      "suran",
      "kanda",
      "chena"
    ],
    "variety": "Desi Big Corms",
    "grade": "FAQ",
    "minBase": 2600,
    "maxBase": 4100,
    "modalBase": 3350,
    "category": "Vegetables"
  },
  {
    "commodity": "Tapioca (Cassava)",
    "aliases": [
      "tapioca",
      "cassava",
      "maravalli kizhangu",
      "kappa",
      "karrapendalam"
    ],
    "variety": "MVD-1 / Fresh Tuber",
    "grade": "FAQ",
    "minBase": 1600,
    "maxBase": 2600,
    "modalBase": 2100,
    "category": "Vegetables"
  },
  {
    "commodity": "Elephant Foot Yam",
    "aliases": [
      "elephant foot yam",
      "suran",
      "jimikand",
      "kanda gadda",
      "senaikizhangu",
      "suvarna gadde"
    ],
    "variety": "Gajendra / Large Desi",
    "grade": "FAQ",
    "minBase": 2400,
    "maxBase": 3800,
    "modalBase": 3100,
    "category": "Vegetables"
  },
  {
    "commodity": "Pumpkin",
    "aliases": [
      "pumpkin",
      "kaddu",
      "gummadikaya",
      "parangikai",
      "kumbalakai",
      "bhopla"
    ],
    "variety": "Arka Chandan / Yellow Desi",
    "grade": "FAQ",
    "minBase": 1100,
    "maxBase": 1900,
    "modalBase": 1500,
    "category": "Vegetables"
  },
  {
    "commodity": "Bottle Gourd",
    "aliases": [
      "bottle gourd",
      "lauki",
      "sorakaya",
      "suraikkai",
      "sorekayi",
      "doodhi"
    ],
    "variety": "Pusa Summer Prolific Long",
    "grade": "FAQ",
    "minBase": 1200,
    "maxBase": 2100,
    "modalBase": 1650,
    "category": "Vegetables"
  },
  {
    "commodity": "Bitter Gourd",
    "aliases": [
      "bitter gourd",
      "karela",
      "kakarkaya",
      "pavakkai",
      "hagalakayi",
      "karle"
    ],
    "variety": "Pusa Do Mausami / Desi Green",
    "grade": "FAQ",
    "minBase": 2600,
    "maxBase": 4200,
    "modalBase": 3400,
    "category": "Vegetables"
  },
  {
    "commodity": "Ridge Gourd",
    "aliases": [
      "ridge gourd",
      "turai",
      "beerakaya",
      "peerkangai",
      "heerikayi",
      "dodka"
    ],
    "variety": "Pusa Nasdar / Ribbed Long",
    "grade": "FAQ",
    "minBase": 2200,
    "maxBase": 3600,
    "modalBase": 2900,
    "category": "Vegetables"
  },
  {
    "commodity": "Sponge Gourd",
    "aliases": [
      "sponge gourd",
      "gilki",
      "net beerakaya",
      "chikni turai",
      "dhundhul"
    ],
    "variety": "Smooth Cylindrical Green",
    "grade": "FAQ",
    "minBase": 2000,
    "maxBase": 3200,
    "modalBase": 2600,
    "category": "Vegetables"
  },
  {
    "commodity": "Snake Gourd",
    "aliases": [
      "snake gourd",
      "chichinda",
      "potlakaya",
      "pudalangai",
      "padavalakayi"
    ],
    "variety": "Co-1 Long White Striped",
    "grade": "FAQ",
    "minBase": 1700,
    "maxBase": 2800,
    "modalBase": 2250,
    "category": "Vegetables"
  },
  {
    "commodity": "Ash Gourd",
    "aliases": [
      "ash gourd",
      "petha",
      "boodida gummadikaya",
      "neer poosanikai",
      "boodukumbala"
    ],
    "variety": "Round Pale Green Waxed",
    "grade": "FAQ",
    "minBase": 1000,
    "maxBase": 1800,
    "modalBase": 1400,
    "category": "Vegetables"
  },
  {
    "commodity": "Pointed Gourd",
    "aliases": [
      "pointed gourd",
      "parwal",
      "patol",
      "potals",
      "potala"
    ],
    "variety": "Swarna Rekha / Green Striped",
    "grade": "FAQ",
    "minBase": 3000,
    "maxBase": 4800,
    "modalBase": 3900,
    "category": "Vegetables"
  },
  {
    "commodity": "Ivy Gourd",
    "aliases": [
      "ivy gourd",
      "kundru",
      "dondakaya",
      "kovakkai",
      "thondekayi",
      "tindora"
    ],
    "variety": "Sulabha / Desi Small Green",
    "grade": "FAQ",
    "minBase": 2200,
    "maxBase": 3600,
    "modalBase": 2900,
    "category": "Vegetables"
  },
  {
    "commodity": "Round Gourd",
    "aliases": [
      "round gourd",
      "tinda",
      "dilpasand",
      "dhemse",
      "apple gourd"
    ],
    "variety": "Bikaneri Green Desi",
    "grade": "FAQ",
    "minBase": 2200,
    "maxBase": 3600,
    "modalBase": 2850,
    "category": "Vegetables"
  },
  {
    "commodity": "Cucumber",
    "aliases": [
      "cucumber",
      "kheera",
      "dosakaya",
      "vellarikkai",
      "southekayi",
      "kakdi"
    ],
    "variety": "Green Salad / Desi",
    "grade": "FAQ",
    "minBase": 1400,
    "maxBase": 2300,
    "modalBase": 1850,
    "category": "Vegetables"
  },
  {
    "commodity": "Zucchini",
    "aliases": [
      "zucchini",
      "courgette",
      "green zucchini"
    ],
    "variety": "Green Bush Salad",
    "grade": "Grade-A",
    "minBase": 4500,
    "maxBase": 8000,
    "modalBase": 6200,
    "category": "Vegetables"
  },
  {
    "commodity": "Drumstick",
    "aliases": [
      "drumstick",
      "sahjan",
      "munagakaya",
      "murungakkai",
      "nuggekayi",
      "shevaga",
      "moringa"
    ],
    "variety": "PKM-1 / Long Green Tender",
    "grade": "FAQ",
    "minBase": 3200,
    "maxBase": 5800,
    "modalBase": 4500,
    "category": "Vegetables"
  },
  {
    "commodity": "Drumstick Leaves",
    "aliases": [
      "drumstick leaves",
      "munagaku",
      "murungai keerai",
      "moringa leaves"
    ],
    "variety": "Fresh Tender Foliage",
    "grade": "FAQ",
    "minBase": 2000,
    "maxBase": 3500,
    "modalBase": 2750,
    "category": "Vegetables"
  },
  {
    "commodity": "Okra (Lady's Finger)",
    "aliases": [
      "okra",
      "ladyfinger",
      "lady finger",
      "ladies finger",
      "bhindi",
      "bhendi",
      "bendakaya"
    ],
    "variety": "Arka Anamika / Parbhani Kranti",
    "grade": "FAQ",
    "minBase": 2450,
    "maxBase": 3800,
    "modalBase": 3150,
    "category": "Vegetables"
  },
  {
    "commodity": "French Beans",
    "aliases": [
      "french beans",
      "beans",
      "pharasbi",
      "string beans"
    ],
    "variety": "Green Bush Pods",
    "grade": "FAQ",
    "minBase": 3200,
    "maxBase": 5200,
    "modalBase": 4200,
    "category": "Vegetables"
  },
  {
    "commodity": "Cluster Beans",
    "aliases": [
      "cluster beans",
      "guar",
      "guwar",
      "goruchikkudu",
      "kothavarangai",
      "gorikayi",
      "gawar"
    ],
    "variety": "Pusa Navbahar Pods",
    "grade": "FAQ",
    "minBase": 3100,
    "maxBase": 4800,
    "modalBase": 3950,
    "category": "Vegetables"
  },
  {
    "commodity": "Broad Beans",
    "aliases": [
      "broad beans",
      "sem",
      "sem ki phali",
      "chikkudu",
      "avarakkai",
      "valor"
    ],
    "variety": "Green Flat Pods",
    "grade": "FAQ",
    "minBase": 2600,
    "maxBase": 4100,
    "modalBase": 3350,
    "category": "Vegetables"
  },
  {
    "commodity": "Cowpea Pods",
    "aliases": [
      "cowpea pods",
      "lobia phali",
      "alasandalu pods",
      "karamani",
      "yardlong bean"
    ],
    "variety": "Pusa Komal Long",
    "grade": "FAQ",
    "minBase": 2500,
    "maxBase": 4000,
    "modalBase": 3200,
    "category": "Vegetables"
  },
  {
    "commodity": "Green Peas",
    "aliases": [
      "green peas",
      "matar",
      "hari matar",
      "pachi batani",
      "pattani",
      "batani"
    ],
    "variety": "Arkel / Fresh Pods",
    "grade": "FAQ",
    "minBase": 3500,
    "maxBase": 5800,
    "modalBase": 4600,
    "category": "Vegetables"
  },
  {
    "commodity": "Sweet Corn",
    "aliases": [
      "sweet corn",
      "sweetcorn",
      "makka bhutta",
      "mitha bhutta",
      "makka jonna"
    ],
    "variety": "Sugar-75 Fresh Cobs",
    "grade": "Grade-A",
    "minBase": 1800,
    "maxBase": 2900,
    "modalBase": 2350,
    "category": "Vegetables"
  },
  {
    "commodity": "Baby Corn",
    "aliases": [
      "baby corn",
      "babycorn",
      "young corn"
    ],
    "variety": "G-5414 De-husked Ears",
    "grade": "Grade-A",
    "minBase": 5000,
    "maxBase": 8500,
    "modalBase": 6800,
    "category": "Vegetables"
  },
  {
    "commodity": "Knol-Khol",
    "aliases": [
      "knol khol",
      "knolkhol",
      "kohlrabi",
      "ganth gobhi",
      "noolkol"
    ],
    "variety": "White Vienna",
    "grade": "FAQ",
    "minBase": 1800,
    "maxBase": 3000,
    "modalBase": 2400,
    "category": "Vegetables"
  },
  {
    "commodity": "Chow Chow (Chayote)",
    "aliases": [
      "chow chow",
      "chayote",
      "bangalore brinjal",
      "seemebadane"
    ],
    "variety": "Pale Green Pear-Shaped",
    "grade": "FAQ",
    "minBase": 1800,
    "maxBase": 2900,
    "modalBase": 2350,
    "category": "Vegetables"
  },
  {
    "commodity": "Raw Banana",
    "aliases": [
      "raw banana",
      "aratikaya",
      "vazhaikkai",
      "kacha kela",
      "balekayi"
    ],
    "variety": "Monthan / Nendran Green",
    "grade": "FAQ",
    "minBase": 1400,
    "maxBase": 2300,
    "modalBase": 1850,
    "category": "Vegetables"
  },
  {
    "commodity": "Raw Papaya",
    "aliases": [
      "raw papaya",
      "kacha papita",
      "pacha pappali",
      "omakkaya"
    ],
    "variety": "Taiwan 786 Green",
    "grade": "FAQ",
    "minBase": 1200,
    "maxBase": 2000,
    "modalBase": 1600,
    "category": "Vegetables"
  },
  {
    "commodity": "Raw Jackfruit",
    "aliases": [
      "raw jackfruit",
      "kathal",
      "panasa kaya",
      "pachai pala"
    ],
    "variety": "Tender Green Culinary",
    "grade": "FAQ",
    "minBase": 1800,
    "maxBase": 3200,
    "modalBase": 2500,
    "category": "Vegetables"
  },
  {
    "commodity": "Lotus Stem",
    "aliases": [
      "lotus stem",
      "kamal kakdi",
      "nadru",
      "thamara kizhangu"
    ],
    "variety": "Fresh Cleaned Rhizomes",
    "grade": "Grade-A",
    "minBase": 4500,
    "maxBase": 8000,
    "modalBase": 6200,
    "category": "Vegetables"
  },
  {
    "commodity": "Mushroom",
    "aliases": [
      "mushroom",
      "button mushroom",
      "khumbi",
      "kalan",
      "anabe"
    ],
    "variety": "White Button / Oyster Pack",
    "grade": "Grade-A",
    "minBase": 8000,
    "maxBase": 14000,
    "modalBase": 11000,
    "category": "Vegetables"
  },
  {
    "commodity": "Asparagus",
    "aliases": [
      "asparagus",
      "shatavari spears",
      "green asparagus"
    ],
    "variety": "Mary Washington Tender Spears",
    "grade": "Grade-A",
    "minBase": 15000,
    "maxBase": 28000,
    "modalBase": 21000,
    "category": "Vegetables"
  },
  {
    "commodity": "Celery",
    "aliases": [
      "celery",
      "ajmud stalks",
      "celery stalks"
    ],
    "variety": "Tall Utah Crisp Green",
    "grade": "Grade-A",
    "minBase": 3500,
    "maxBase": 6500,
    "modalBase": 5000,
    "category": "Vegetables"
  },
  {
    "commodity": "Leek",
    "aliases": [
      "leek",
      "leeks",
      "hara pyaz broad"
    ],
    "variety": "American Flag Large",
    "grade": "FAQ",
    "minBase": 3500,
    "maxBase": 6000,
    "modalBase": 4700,
    "category": "Vegetables"
  },
  {
    "commodity": "Spring Onion",
    "aliases": [
      "spring onion",
      "hara pyaz",
      "scallions",
      "ulli kadalu",
      "vengaya thal"
    ],
    "variety": "White Lisbon Bunch",
    "grade": "FAQ",
    "minBase": 1800,
    "maxBase": 3000,
    "modalBase": 2400,
    "category": "Vegetables"
  },
  {
    "commodity": "Garlic",
    "aliases": [
      "garlic",
      "lahsun",
      "vellulli",
      "poondu",
      "bellulli",
      "lasun",
      "veluthulli"
    ],
    "variety": "Yamuna Safed / Desi White",
    "grade": "FAQ",
    "minBase": 7500,
    "maxBase": 14500,
    "modalBase": 11000,
    "category": "Vegetables"
  },
  {
    "commodity": "Ginger",
    "aliases": [
      "ginger",
      "adrak",
      "allam",
      "inji",
      "shunti",
      "ale",
      "ada"
    ],
    "variety": "Rio de Janeiro / Maran Fresh",
    "grade": "FAQ",
    "minBase": 4500,
    "maxBase": 8200,
    "modalBase": 6200,
    "category": "Vegetables"
  },
  {
    "commodity": "Turmeric Root",
    "aliases": [
      "turmeric root",
      "kachi haldi",
      "pasupu kommulu fresh",
      "pacha manjal"
    ],
    "variety": "Salem / Nizamabad Fresh Rhizomes",
    "grade": "FAQ",
    "minBase": 3800,
    "maxBase": 6200,
    "modalBase": 4900,
    "category": "Vegetables"
  },
  {
    "commodity": "Shallots",
    "aliases": [
      "shallots",
      "small onion",
      "sambar onion",
      "chinna vengayam",
      "gundlu ulli"
    ],
    "variety": "Coimbatore / Bellary Rose Small",
    "grade": "FAQ",
    "minBase": 3500,
    "maxBase": 6000,
    "modalBase": 4800,
    "category": "Vegetables"
  },
  {
    "commodity": "Lettuce",
    "aliases": [
      "lettuce",
      "iceberg lettuce",
      "salad patta",
      "romaine"
    ],
    "variety": "Great Lakes / Iceberg Crisp",
    "grade": "Grade-A",
    "minBase": 3000,
    "maxBase": 5500,
    "modalBase": 4200,
    "category": "Vegetables"
  },
  {
    "commodity": "Spinach",
    "aliases": [
      "spinach",
      "palak",
      "palakura",
      "pasalai keerai",
      "palak soppu",
      "palong saag"
    ],
    "variety": "All Green Leafy",
    "grade": "FAQ",
    "minBase": 1200,
    "maxBase": 2200,
    "modalBase": 1700,
    "category": "Vegetables"
  },
  {
    "commodity": "Amaranthus",
    "aliases": [
      "amaranthus",
      "thotakura",
      "chaulai",
      "dantu",
      "mulaikeerai"
    ],
    "variety": "Co-2 Green / Red Tender",
    "grade": "FAQ",
    "minBase": 1200,
    "maxBase": 2000,
    "modalBase": 1600,
    "category": "Vegetables"
  },
  {
    "commodity": "Fenugreek Leaves",
    "aliases": [
      "fenugreek leaves",
      "methi saag",
      "menthi kura",
      "vendhaya keerai"
    ],
    "variety": "Pusa Early Bunching",
    "grade": "FAQ",
    "minBase": 1400,
    "maxBase": 2500,
    "modalBase": 1950,
    "category": "Vegetables"
  },
  {
    "commodity": "Coriander Leaves",
    "aliases": [
      "coriander leaves",
      "dhaniya patta",
      "kothimeera",
      "kothamalli",
      "kothambari"
    ],
    "variety": "Fresh Aroma Bundles",
    "grade": "FAQ",
    "minBase": 1800,
    "maxBase": 3400,
    "modalBase": 2600,
    "category": "Vegetables"
  },
  {
    "commodity": "Mint Leaves",
    "aliases": [
      "mint leaves",
      "pudina",
      "pudhina",
      "mint"
    ],
    "variety": "Spearmint Fresh Bunch",
    "grade": "FAQ",
    "minBase": 1800,
    "maxBase": 3200,
    "modalBase": 2500,
    "category": "Vegetables"
  },
  {
    "commodity": "Curry Leaves",
    "aliases": [
      "curry leaves",
      "kadi patta",
      "karivepaku",
      "karuveppilai",
      "karibevu"
    ],
    "variety": "Suwasini Dark Green",
    "grade": "FAQ",
    "minBase": 2200,
    "maxBase": 4000,
    "modalBase": 3100,
    "category": "Vegetables"
  },
  {
    "commodity": "Gongura",
    "aliases": [
      "gongura",
      "roselle leaves",
      "kenaf leaves",
      "pulicha keerai",
      "ambadi"
    ],
    "variety": "Red Stem / Green Desi Sour",
    "grade": "FAQ",
    "minBase": 1400,
    "maxBase": 2500,
    "modalBase": 1900,
    "category": "Vegetables"
  },
  {
    "commodity": "Sorrel Leaves",
    "aliases": [
      "sorrel leaves",
      "chukka kura",
      "khatta palak",
      "chukkakura"
    ],
    "variety": "Broad Green Sour Leaf",
    "grade": "FAQ",
    "minBase": 1400,
    "maxBase": 2400,
    "modalBase": 1850,
    "category": "Vegetables"
  },
  {
    "commodity": "Dill Leaves",
    "aliases": [
      "dill leaves",
      "shepu",
      "soya saag",
      "sabbakki soppu"
    ],
    "variety": "Aromatic Desi Feather",
    "grade": "FAQ",
    "minBase": 1500,
    "maxBase": 2600,
    "modalBase": 2050,
    "category": "Vegetables"
  },
  {
    "commodity": "Mustard Leaves",
    "aliases": [
      "mustard leaves",
      "sarson ka saag",
      "avalu aaku",
      "kadugu keerai"
    ],
    "variety": "Broad Pusa Bold Leaf",
    "grade": "FAQ",
    "minBase": 1100,
    "maxBase": 1900,
    "modalBase": 1500,
    "category": "Vegetables"
  },
  {
    "commodity": "Colocasia Leaves",
    "aliases": [
      "colocasia leaves",
      "arbi ke patte",
      "chama aaku",
      "patra"
    ],
    "variety": "Large Heart Shaped Green",
    "grade": "FAQ",
    "minBase": 1800,
    "maxBase": 3200,
    "modalBase": 2500,
    "category": "Vegetables"
  },
  {
    "commodity": "Basella (Malabar Spinach)",
    "aliases": [
      "basella",
      "malabar spinach",
      "bachali kura",
      "poi saag"
    ],
    "variety": "Green Thick Succulent",
    "grade": "FAQ",
    "minBase": 1200,
    "maxBase": 2200,
    "modalBase": 1700,
    "category": "Vegetables"
  },
  {
    "commodity": "Agathi Leaves",
    "aliases": [
      "agathi leaves",
      "agathi keerai",
      "avisa aaku"
    ],
    "variety": "Grandiflora Tender Leaves",
    "grade": "FAQ",
    "minBase": 2000,
    "maxBase": 3500,
    "modalBase": 2700,
    "category": "Vegetables"
  },
  {
    "commodity": "Purslane",
    "aliases": [
      "purslane",
      "gangapavili kura",
      "kulfa",
      "paruppu keerai"
    ],
    "variety": "Desi Crisp Red Stem",
    "grade": "FAQ",
    "minBase": 1200,
    "maxBase": 2000,
    "modalBase": 1600,
    "category": "Vegetables"
  },
  {
    "commodity": "Parsley",
    "aliases": [
      "parsley",
      "flat leaf parsley",
      "curly parsley"
    ],
    "variety": "Italian Flat Leaf",
    "grade": "Grade-A",
    "minBase": 4500,
    "maxBase": 8500,
    "modalBase": 6500,
    "category": "Vegetables"
  },
  {
    "commodity": "Kale",
    "aliases": [
      "kale",
      "curly kale",
      "tuscan kale"
    ],
    "variety": "Lacinato / Curly Blue-Green",
    "grade": "Grade-A",
    "minBase": 6000,
    "maxBase": 12000,
    "modalBase": 9000,
    "category": "Vegetables"
  },
  {
    "commodity": "Mango",
    "aliases": [
      "mango",
      "aam",
      "mamidikaya",
      "manga",
      "mavinahannu",
      "aam fruit"
    ],
    "variety": "Banganapalli / Alphonso",
    "grade": "Grade-A",
    "minBase": 3800,
    "maxBase": 6500,
    "modalBase": 5100,
    "category": "Fruits"
  },
  {
    "commodity": "Banana",
    "aliases": [
      "banana",
      "kela",
      "arati pandu",
      "vazhaipazham",
      "balehannu",
      "kele"
    ],
    "variety": "Robusta / Grand Naine",
    "grade": "FAQ",
    "minBase": 1200,
    "maxBase": 2100,
    "modalBase": 1650,
    "category": "Fruits"
  },
  {
    "commodity": "Apple",
    "aliases": [
      "apple",
      "seb",
      "sebu",
      "aappil",
      "safarchand"
    ],
    "variety": "Kinnaur / Royal Delicious",
    "grade": "Grade-A",
    "minBase": 5500,
    "maxBase": 9500,
    "modalBase": 7500,
    "category": "Fruits"
  },
  {
    "commodity": "Orange",
    "aliases": [
      "orange",
      "santra",
      "kamala pandu",
      "kichili",
      "kithale",
      "narangi"
    ],
    "variety": "Nagpur Mandarin / Coorg",
    "grade": "FAQ",
    "minBase": 3200,
    "maxBase": 5500,
    "modalBase": 4300,
    "category": "Fruits"
  },
  {
    "commodity": "Sweet Lime (Mosambi)",
    "aliases": [
      "sweet lime",
      "mosambi",
      "battayi",
      "sathukudi",
      "mousambi"
    ],
    "variety": "Jalna / Andhra Sweet Yellow",
    "grade": "FAQ",
    "minBase": 3400,
    "maxBase": 5600,
    "modalBase": 4500,
    "category": "Fruits"
  },
  {
    "commodity": "Lemon",
    "aliases": [
      "lemon",
      "nimbu",
      "nimma",
      "elumichai",
      "nimbe",
      "kagzi nimbu"
    ],
    "variety": "Kagzi Round Yellow",
    "grade": "FAQ",
    "minBase": 3800,
    "maxBase": 7200,
    "modalBase": 5500,
    "category": "Fruits"
  },
  {
    "commodity": "Lime",
    "aliases": [
      "lime",
      "chota nimbu",
      "green lime",
      "pati lebu"
    ],
    "variety": "Tender Green Acid Lime",
    "grade": "FAQ",
    "minBase": 3500,
    "maxBase": 6800,
    "modalBase": 5200,
    "category": "Fruits"
  },
  {
    "commodity": "Grapes",
    "aliases": [
      "grapes",
      "angoor",
      "draksha",
      "thiratchai",
      "drakshi"
    ],
    "variety": "Thompson Seedless / Sonaka",
    "grade": "Grade-A",
    "minBase": 4200,
    "maxBase": 7800,
    "modalBase": 6000,
    "category": "Fruits"
  },
  {
    "commodity": "Pomegranate",
    "aliases": [
      "pomegranate",
      "anaar",
      "danimma",
      "madhulampazham",
      "dalimbe",
      "anar"
    ],
    "variety": "Bhagwa Red / Arakta",
    "grade": "Grade-A",
    "minBase": 6000,
    "maxBase": 11000,
    "modalBase": 8500,
    "category": "Fruits"
  },
  {
    "commodity": "Guava",
    "aliases": [
      "guava",
      "amrood",
      "jama",
      "koyyapazham",
      "seebe",
      "amrud",
      "peru"
    ],
    "variety": "Allahabad Safeda / L-49",
    "grade": "FAQ",
    "minBase": 2200,
    "maxBase": 3800,
    "modalBase": 3000,
    "category": "Fruits"
  },
  {
    "commodity": "Papaya",
    "aliases": [
      "papaya",
      "papita",
      "boppayi",
      "pappali",
      "parangi",
      "popai"
    ],
    "variety": "Red Lady 786 Taiwan",
    "grade": "FAQ",
    "minBase": 1400,
    "maxBase": 2400,
    "modalBase": 1900,
    "category": "Fruits"
  },
  {
    "commodity": "Pineapple",
    "aliases": [
      "pineapple",
      "ananas",
      "anasa pandu",
      "annachi pazham"
    ],
    "variety": "Queen / Giant Kew",
    "grade": "FAQ",
    "minBase": 2600,
    "maxBase": 4200,
    "modalBase": 3400,
    "category": "Fruits"
  },
  {
    "commodity": "Watermelon",
    "aliases": [
      "watermelon",
      "tarbooj",
      "puchakaya",
      "tharpoosani",
      "kallangadi"
    ],
    "variety": "Kiran / Sugar Baby Hybrid",
    "grade": "FAQ",
    "minBase": 1100,
    "maxBase": 1900,
    "modalBase": 1500,
    "category": "Fruits"
  },
  {
    "commodity": "Muskmelon",
    "aliases": [
      "muskmelon",
      "kharbooja",
      "kharbuja",
      "kirni pazham",
      "cantaloupe"
    ],
    "variety": "Madhu / Round Golden",
    "grade": "FAQ",
    "minBase": 1600,
    "maxBase": 2800,
    "modalBase": 2200,
    "category": "Fruits"
  },
  {
    "commodity": "Sapota (Chikoo)",
    "aliases": [
      "sapota",
      "chikoo",
      "chiku",
      "sapota pandu",
      "sapodilla"
    ],
    "variety": "Kalipatti / Cricket Ball",
    "grade": "FAQ",
    "minBase": 2500,
    "maxBase": 4200,
    "modalBase": 3350,
    "category": "Fruits"
  },
  {
    "commodity": "Jackfruit",
    "aliases": [
      "jackfruit",
      "kathal ripe",
      "panasa pandu",
      "palapazham",
      "halasina hannu"
    ],
    "variety": "Varikka / Desi Ripe",
    "grade": "FAQ",
    "minBase": 1800,
    "maxBase": 3200,
    "modalBase": 2500,
    "category": "Fruits"
  },
  {
    "commodity": "Coconut",
    "aliases": [
      "coconut",
      "nariyal",
      "kobbari",
      "thengai",
      "kobbari kaya",
      "tengu"
    ],
    "variety": "West Coast Tall (De-husked)",
    "grade": "FAQ",
    "minBase": 2800,
    "maxBase": 4200,
    "modalBase": 3500,
    "category": "Fruits"
  },
  {
    "commodity": "Tender Coconut",
    "aliases": [
      "tender coconut",
      "kaccha nariyal",
      "erra kobbari",
      "elaneer",
      "bonda",
      "daab"
    ],
    "variety": "Green Fresh Water Nut",
    "grade": "FAQ",
    "minBase": 2200,
    "maxBase": 3600,
    "modalBase": 2900,
    "category": "Fruits"
  },
  {
    "commodity": "Custard Apple",
    "aliases": [
      "custard apple",
      "sitaphal",
      "seethaphal",
      "seetha pazham",
      "sharifa"
    ],
    "variety": "Balanagar / Washington",
    "grade": "FAQ",
    "minBase": 3500,
    "maxBase": 6200,
    "modalBase": 4800,
    "category": "Fruits"
  },
  {
    "commodity": "Dragon Fruit",
    "aliases": [
      "dragon fruit",
      "pitaya",
      "kamalam fruit"
    ],
    "variety": "Red Flesh White Flesh Pitaya",
    "grade": "Grade-A",
    "minBase": 12000,
    "maxBase": 20000,
    "modalBase": 16000,
    "category": "Fruits"
  },
  {
    "commodity": "Strawberry",
    "aliases": [
      "strawberry",
      "strawberries",
      "mahabaleshwar strawberry"
    ],
    "variety": "Sweet Charlie / Winter Dawn",
    "grade": "Grade-A",
    "minBase": 14000,
    "maxBase": 24000,
    "modalBase": 19000,
    "category": "Fruits"
  },
  {
    "commodity": "Blueberry",
    "aliases": [
      "blueberry",
      "blueberries"
    ],
    "variety": "Highbush Premium Pack",
    "grade": "Grade-A",
    "minBase": 45000,
    "maxBase": 75000,
    "modalBase": 60000,
    "category": "Fruits"
  },
  {
    "commodity": "Raspberry",
    "aliases": [
      "raspberry",
      "raspberries"
    ],
    "variety": "Red Heritage Fresh Pack",
    "grade": "Grade-A",
    "minBase": 40000,
    "maxBase": 70000,
    "modalBase": 55000,
    "category": "Fruits"
  },
  {
    "commodity": "Blackberry",
    "aliases": [
      "blackberry",
      "blackberries"
    ],
    "variety": "Thornless Fresh Pack",
    "grade": "Grade-A",
    "minBase": 35000,
    "maxBase": 65000,
    "modalBase": 50000,
    "category": "Fruits"
  },
  {
    "commodity": "Kiwi",
    "aliases": [
      "kiwi",
      "kiwifruit",
      "chinese gooseberry"
    ],
    "variety": "Hayward Green Sweet",
    "grade": "Grade-A",
    "minBase": 14000,
    "maxBase": 22000,
    "modalBase": 18000,
    "category": "Fruits"
  },
  {
    "commodity": "Pear",
    "aliases": [
      "pear",
      "nashpati",
      "babu goshy",
      "pears"
    ],
    "variety": "Patharnakh / Bartlett",
    "grade": "FAQ",
    "minBase": 3500,
    "maxBase": 6500,
    "modalBase": 5000,
    "category": "Fruits"
  },
  {
    "commodity": "Peach",
    "aliases": [
      "peach",
      "aadu",
      "peaches"
    ],
    "variety": "Flordasun / Shan-e-Punjab",
    "grade": "Grade-A",
    "minBase": 5500,
    "maxBase": 9500,
    "modalBase": 7500,
    "category": "Fruits"
  },
  {
    "commodity": "Plum",
    "aliases": [
      "plum",
      "aloo bukhara",
      "alubukhara"
    ],
    "variety": "Santa Rosa / Satluj Purple",
    "grade": "Grade-A",
    "minBase": 4500,
    "maxBase": 8500,
    "modalBase": 6500,
    "category": "Fruits"
  },
  {
    "commodity": "Apricot",
    "aliases": [
      "apricot",
      "khubani",
      "khumani"
    ],
    "variety": "New Castle / Halman Ladakh",
    "grade": "Grade-A",
    "minBase": 6000,
    "maxBase": 11000,
    "modalBase": 8500,
    "category": "Fruits"
  },
  {
    "commodity": "Cherry",
    "aliases": [
      "cherry",
      "cherries",
      "kashmir cherry"
    ],
    "variety": "Mishri / Double Cherry",
    "grade": "Grade-A",
    "minBase": 18000,
    "maxBase": 32000,
    "modalBase": 25000,
    "category": "Fruits"
  },
  {
    "commodity": "Fig",
    "aliases": [
      "fig",
      "anjeer",
      "atthi pazham",
      "dimiri"
    ],
    "variety": "Poona / Dinkar Fresh",
    "grade": "Grade-A",
    "minBase": 6500,
    "maxBase": 12000,
    "modalBase": 9200,
    "category": "Fruits"
  },
  {
    "commodity": "Dates",
    "aliases": [
      "dates",
      "khajoor",
      "kharjoora",
      "khajur"
    ],
    "variety": "Barhee Fresh Yellow / Desi",
    "grade": "FAQ",
    "minBase": 7500,
    "maxBase": 13500,
    "modalBase": 10500,
    "category": "Fruits"
  },
  {
    "commodity": "Avocado",
    "aliases": [
      "avocado",
      "butter fruit",
      "makhan phal"
    ],
    "variety": "Hass / Fuerte Coonoor",
    "grade": "Grade-A",
    "minBase": 12000,
    "maxBase": 22000,
    "modalBase": 17000,
    "category": "Fruits"
  },
  {
    "commodity": "Litchi",
    "aliases": [
      "litchi",
      "lychee",
      "muzaffarpur litchi"
    ],
    "variety": "Shahi / China Sweet",
    "grade": "Grade-A",
    "minBase": 6500,
    "maxBase": 12500,
    "modalBase": 9500,
    "category": "Fruits"
  },
  {
    "commodity": "Jamun",
    "aliases": [
      "jamun",
      "black plum",
      "neredu",
      "naval pazham",
      "jambu"
    ],
    "variety": "Ram Jamun / Large Desi",
    "grade": "FAQ",
    "minBase": 4500,
    "maxBase": 8500,
    "modalBase": 6500,
    "category": "Fruits"
  },
  {
    "commodity": "Amla (Indian Gooseberry)",
    "aliases": [
      "amla",
      "indian gooseberry",
      "usirikaya",
      "nelli",
      "nellikkai"
    ],
    "variety": "NA-7 / Chakaiya Bold",
    "grade": "FAQ",
    "minBase": 2800,
    "maxBase": 4800,
    "modalBase": 3800,
    "category": "Fruits"
  },
  {
    "commodity": "Ber (Indian Jujube)",
    "aliases": [
      "ber",
      "indian jujube",
      "regupandu",
      "elanthai",
      "bor"
    ],
    "variety": "Umran / Gola Sweet",
    "grade": "FAQ",
    "minBase": 2200,
    "maxBase": 3800,
    "modalBase": 3000,
    "category": "Fruits"
  },
  {
    "commodity": "Bael",
    "aliases": [
      "bael",
      "wood apple bael",
      "maredu",
      "vilvam",
      "bilva phal"
    ],
    "variety": "Kagzi / Round Desi",
    "grade": "FAQ",
    "minBase": 2000,
    "maxBase": 3500,
    "modalBase": 2750,
    "category": "Fruits"
  },
  {
    "commodity": "Wood Apple",
    "aliases": [
      "wood apple",
      "kaitha",
      "velakkai",
      "belada hannu",
      "kavath"
    ],
    "variety": "Hard Shell Sour Pulp",
    "grade": "FAQ",
    "minBase": 1600,
    "maxBase": 2800,
    "modalBase": 2200,
    "category": "Fruits"
  },
  {
    "commodity": "Kokum",
    "aliases": [
      "kokum",
      "murgal",
      "punarpuli",
      "kokam"
    ],
    "variety": "Konkan Fresh Red Fruit",
    "grade": "FAQ",
    "minBase": 3500,
    "maxBase": 6000,
    "modalBase": 4750,
    "category": "Fruits"
  },
  {
    "commodity": "Passion Fruit",
    "aliases": [
      "passion fruit",
      "passionfruit",
      "kavath"
    ],
    "variety": "Purple Hybrid Ooty",
    "grade": "Grade-A",
    "minBase": 6500,
    "maxBase": 11000,
    "modalBase": 8750,
    "category": "Fruits"
  },
  {
    "commodity": "Star Fruit",
    "aliases": [
      "star fruit",
      "carambola",
      "kamrakh"
    ],
    "variety": "Sweet Golden Ribbed",
    "grade": "FAQ",
    "minBase": 3200,
    "maxBase": 5500,
    "modalBase": 4350,
    "category": "Fruits"
  },
  {
    "commodity": "Mulberry",
    "aliases": [
      "mulberry",
      "shahtoot",
      "kambli pazham"
    ],
    "variety": "Black Long Sweet",
    "grade": "Grade-A",
    "minBase": 8000,
    "maxBase": 14000,
    "modalBase": 11000,
    "category": "Fruits"
  },
  {
    "commodity": "Tamarind",
    "aliases": [
      "tamarind fruit",
      "chintapandu ripe",
      "imli fruit"
    ],
    "variety": "Sweet Ripe Pods",
    "grade": "FAQ",
    "minBase": 3500,
    "maxBase": 5800,
    "modalBase": 4650,
    "category": "Fruits"
  },
  {
    "commodity": "Phalsa",
    "aliases": [
      "phalsa",
      "falsa",
      "dhamin"
    ],
    "variety": "Purple Tart Berry",
    "grade": "FAQ",
    "minBase": 5000,
    "maxBase": 9000,
    "modalBase": 7000,
    "category": "Fruits"
  },
  {
    "commodity": "Indian Wild Mango",
    "aliases": [
      "wild mango",
      "tor mamidi",
      "kad aam"
    ],
    "variety": "Forest Desi Sour Pickle Fruit",
    "grade": "FAQ",
    "minBase": 1800,
    "maxBase": 3200,
    "modalBase": 2500,
    "category": "Fruits"
  },
  {
    "commodity": "Persimmon",
    "aliases": [
      "persimmon",
      "japani phal",
      "kaki fruit"
    ],
    "variety": "Fuyu Non-Astringent",
    "grade": "Grade-A",
    "minBase": 8500,
    "maxBase": 15000,
    "modalBase": 11750,
    "category": "Fruits"
  },
  {
    "commodity": "Longan",
    "aliases": [
      "longan",
      "dragon eye fruit"
    ],
    "variety": "Kohala Sweet Juicy",
    "grade": "Grade-A",
    "minBase": 14000,
    "maxBase": 24000,
    "modalBase": 19000,
    "category": "Fruits"
  },
  {
    "commodity": "Mangosteen",
    "aliases": [
      "mangosteen",
      "queen of fruits"
    ],
    "variety": "Purple Thick Rind Sweet",
    "grade": "Grade-A",
    "minBase": 22000,
    "maxBase": 38000,
    "modalBase": 30000,
    "category": "Fruits"
  },
  {
    "commodity": "Rambutan",
    "aliases": [
      "rambutan",
      "hairy litchi"
    ],
    "variety": "Malwana Special Red",
    "grade": "Grade-A",
    "minBase": 15000,
    "maxBase": 26000,
    "modalBase": 20500,
    "category": "Fruits"
  },
  {
    "commodity": "Pomelo",
    "aliases": [
      "pomelo",
      "chakotra",
      "bamblimas"
    ],
    "variety": "Pink / White Flesh Large",
    "grade": "FAQ",
    "minBase": 2600,
    "maxBase": 4500,
    "modalBase": 3550,
    "category": "Fruits"
  },
  {
    "commodity": "Grapefruit",
    "aliases": [
      "grapefruit",
      "red grapefruit"
    ],
    "variety": "Ruby Red Indian Orchard",
    "grade": "Grade-A",
    "minBase": 4500,
    "maxBase": 8000,
    "modalBase": 6250,
    "category": "Fruits"
  },
  {
    "commodity": "Quince",
    "aliases": [
      "quince",
      "sriphal",
      "safarchal"
    ],
    "variety": "Orange Quince Kashmir",
    "grade": "FAQ",
    "minBase": 4200,
    "maxBase": 7500,
    "modalBase": 5850,
    "category": "Fruits"
  },
  {
    "commodity": "Loquat",
    "aliases": [
      "loquat",
      "lokat",
      "japanese medlar"
    ],
    "variety": "Golden Yellow Sweet",
    "grade": "FAQ",
    "minBase": 4500,
    "maxBase": 8000,
    "modalBase": 6250,
    "category": "Fruits"
  },
  {
    "commodity": "Breadfruit",
    "aliases": [
      "breadfruit",
      "kadachakka",
      "seemebalakai"
    ],
    "variety": "Tender Round Green",
    "grade": "FAQ",
    "minBase": 2200,
    "maxBase": 3800,
    "modalBase": 3000,
    "category": "Fruits"
  },
  {
    "commodity": "Karonda",
    "aliases": [
      "karonda",
      "vakka kaya",
      "karanda"
    ],
    "variety": "Pink White Desi Berry",
    "grade": "FAQ",
    "minBase": 2500,
    "maxBase": 4500,
    "modalBase": 3500,
    "category": "Fruits"
  },
  {
    "commodity": "Rose Apple",
    "aliases": [
      "rose apple",
      "gulab jamun fruit",
      "safed jamun"
    ],
    "variety": "Wax Bell Bell-Fruit",
    "grade": "Grade-A",
    "minBase": 5500,
    "maxBase": 9500,
    "modalBase": 7500,
    "category": "Fruits"
  },
  {
    "commodity": "Water Apple",
    "aliases": [
      "water apple",
      "chamba",
      "bell fruit"
    ],
    "variety": "Watery Crisp Pink",
    "grade": "FAQ",
    "minBase": 3500,
    "maxBase": 6200,
    "modalBase": 4850,
    "category": "Fruits"
  },
  {
    "commodity": "Rice",
    "aliases": [
      "rice",
      "chawal",
      "biyyam",
      "arisi",
      "akki"
    ],
    "variety": "Common White Milled",
    "grade": "FAQ",
    "minBase": 3100,
    "maxBase": 3900,
    "modalBase": 3500,
    "category": "Cereals"
  },
  {
    "commodity": "Paddy",
    "aliases": [
      "paddy",
      "dhan",
      "vari",
      "nellu",
      "bhatta"
    ],
    "variety": "Common Grade-A",
    "grade": "FAQ",
    "minBase": 2280,
    "maxBase": 2650,
    "modalBase": 2460,
    "category": "Cereals"
  },
  {
    "commodity": "Wheat",
    "aliases": [
      "wheat",
      "gehun",
      "godhumalu",
      "godhumai",
      "godhi"
    ],
    "variety": "Sharbati / Lokwan 147",
    "grade": "FAQ",
    "minBase": 2450,
    "maxBase": 3100,
    "modalBase": 2750,
    "category": "Cereals"
  },
  {
    "commodity": "Maize (Corn)",
    "aliases": [
      "maize",
      "corn",
      "makka",
      "makka jonna",
      "makka cholam",
      "makkajola"
    ],
    "variety": "Yellow Dent Hybrid",
    "grade": "FAQ",
    "minBase": 2150,
    "maxBase": 2650,
    "modalBase": 2380,
    "category": "Cereals"
  },
  {
    "commodity": "Barley",
    "aliases": [
      "barley",
      "jau",
      "yava",
      "barli"
    ],
    "variety": "Six-Row Plump Feed",
    "grade": "FAQ",
    "minBase": 2000,
    "maxBase": 2500,
    "modalBase": 2250,
    "category": "Cereals"
  },
  {
    "commodity": "Oats",
    "aliases": [
      "oats",
      "jai",
      "oat grain"
    ],
    "variety": "Kent Milling Oats",
    "grade": "FAQ",
    "minBase": 3200,
    "maxBase": 4200,
    "modalBase": 3700,
    "category": "Cereals"
  },
  {
    "commodity": "Rye",
    "aliases": [
      "rye",
      "rye grain"
    ],
    "variety": "Winter Rye Cleaned",
    "grade": "FAQ",
    "minBase": 2800,
    "maxBase": 3800,
    "modalBase": 3300,
    "category": "Cereals"
  },
  {
    "commodity": "Sorghum (Jowar)",
    "aliases": [
      "sorghum",
      "jowar",
      "jonnalu",
      "cholam",
      "jola"
    ],
    "variety": "Maldandi M-35 / White Hybrid",
    "grade": "FAQ",
    "minBase": 2800,
    "maxBase": 3600,
    "modalBase": 3200,
    "category": "Cereals"
  },
  {
    "commodity": "Pearl Millet (Bajra)",
    "aliases": [
      "pearl millet",
      "bajra",
      "sajjalu",
      "kambu",
      "sajje"
    ],
    "variety": "Hybrid Green Grain",
    "grade": "FAQ",
    "minBase": 2350,
    "maxBase": 2850,
    "modalBase": 2600,
    "category": "Cereals"
  },
  {
    "commodity": "Finger Millet (Ragi)",
    "aliases": [
      "finger millet",
      "ragi",
      "ragulu",
      "kezhvaragu"
    ],
    "variety": "GPU-28 / Brown Desi",
    "grade": "FAQ",
    "minBase": 3400,
    "maxBase": 4400,
    "modalBase": 3900,
    "category": "Cereals"
  },
  {
    "commodity": "Foxtail Millet (Korralu)",
    "aliases": [
      "foxtail millet",
      "korralu",
      "kangni",
      "tenai",
      "navane"
    ],
    "variety": "SIA-3088 Yellow",
    "grade": "FAQ",
    "minBase": 4200,
    "maxBase": 5600,
    "modalBase": 4900,
    "category": "Cereals"
  },
  {
    "commodity": "Little Millet (Samalu)",
    "aliases": [
      "little millet",
      "samalu",
      "kutki",
      "samai",
      "same"
    ],
    "variety": "JK-8 Desi Grey",
    "grade": "FAQ",
    "minBase": 4500,
    "maxBase": 5800,
    "modalBase": 5150,
    "category": "Cereals"
  },
  {
    "commodity": "Kodo Millet (Arikelu)",
    "aliases": [
      "kodo millet",
      "arikelu",
      "kodon",
      "varagu",
      "haraka"
    ],
    "variety": "GPUK-3 Brown Grain",
    "grade": "FAQ",
    "minBase": 3800,
    "maxBase": 5100,
    "modalBase": 4450,
    "category": "Cereals"
  },
  {
    "commodity": "Barnyard Millet (Udalu)",
    "aliases": [
      "barnyard millet",
      "udalu",
      "sanwa",
      "kuthiraivali",
      "oodalu"
    ],
    "variety": "VL-207 White Pearl",
    "grade": "FAQ",
    "minBase": 4200,
    "maxBase": 5500,
    "modalBase": 4850,
    "category": "Cereals"
  },
  {
    "commodity": "Proso Millet (Varigalu)",
    "aliases": [
      "proso millet",
      "varigalu",
      "chena",
      "panivaragu",
      "baragu"
    ],
    "variety": "Golden Cream Whole",
    "grade": "FAQ",
    "minBase": 3600,
    "maxBase": 4800,
    "modalBase": 4200,
    "category": "Cereals"
  },
  {
    "commodity": "Browntop Millet",
    "aliases": [
      "browntop millet",
      "andukorralu",
      "korle"
    ],
    "variety": "Desi Whole Organic",
    "grade": "FAQ",
    "minBase": 6500,
    "maxBase": 8800,
    "modalBase": 7600,
    "category": "Cereals"
  },
  {
    "commodity": "Job's Tears",
    "aliases": [
      "jobs tears",
      "adlay",
      "gargari"
    ],
    "variety": "Highland Grain Hulled",
    "grade": "FAQ",
    "minBase": 4500,
    "maxBase": 6200,
    "modalBase": 5350,
    "category": "Cereals"
  },
  {
    "commodity": "Triticale",
    "aliases": [
      "triticale",
      "wheat-rye hybrid"
    ],
    "variety": "Feed Grade Bold Grain",
    "grade": "FAQ",
    "minBase": 2300,
    "maxBase": 2900,
    "modalBase": 2600,
    "category": "Cereals"
  },
  {
    "commodity": "Quinoa",
    "aliases": [
      "quinoa",
      "white quinoa"
    ],
    "variety": "Indian Grown Organic White",
    "grade": "Grade-A",
    "minBase": 8500,
    "maxBase": 13500,
    "modalBase": 11000,
    "category": "Cereals"
  },
  {
    "commodity": "Amaranth Grain",
    "aliases": [
      "amaranth grain",
      "rajgira",
      "ramdana",
      "chaulai seed"
    ],
    "variety": "White Popping Seed",
    "grade": "FAQ",
    "minBase": 5500,
    "maxBase": 7800,
    "modalBase": 6650,
    "category": "Cereals"
  },
  {
    "commodity": "Basmati Rice",
    "aliases": [
      "basmati rice",
      "pusa 1121",
      "1509 basmati",
      "basmati chawal"
    ],
    "variety": "1121 Steam / Raw Extra Long",
    "grade": "Export Grade",
    "minBase": 6800,
    "maxBase": 10500,
    "modalBase": 8500,
    "category": "Cereals"
  },
  {
    "commodity": "Sona Masoori",
    "aliases": [
      "sona masoori",
      "sona masuri",
      "bpt 5204 rice"
    ],
    "variety": "Medium Slender Polished",
    "grade": "Grade-A",
    "minBase": 4200,
    "maxBase": 5400,
    "modalBase": 4800,
    "category": "Cereals"
  },
  {
    "commodity": "Ponni Rice",
    "aliases": [
      "ponni rice",
      "deluxe ponni",
      "tanjore ponni"
    ],
    "variety": "Boiled / Raw White Slender",
    "grade": "Grade-A",
    "minBase": 4400,
    "maxBase": 5600,
    "modalBase": 5000,
    "category": "Cereals"
  },
  {
    "commodity": "IR-64 Rice",
    "aliases": [
      "ir-64",
      "ir64 rice",
      "parboiled ir64"
    ],
    "variety": "Long Grain 5% Broken",
    "grade": "FAQ",
    "minBase": 3100,
    "maxBase": 3700,
    "modalBase": 3400,
    "category": "Cereals"
  },
  {
    "commodity": "Red Rice",
    "aliases": [
      "red rice",
      "kerala matta",
      "palakkadan matta"
    ],
    "variety": "Matta Whole Grain",
    "grade": "FAQ",
    "minBase": 4100,
    "maxBase": 5200,
    "modalBase": 4650,
    "category": "Cereals"
  },
  {
    "commodity": "Black Rice",
    "aliases": [
      "black rice",
      "chak-hao",
      "forbidden rice"
    ],
    "variety": "Manipur Organic Aromatic",
    "grade": "Grade-A",
    "minBase": 12000,
    "maxBase": 21000,
    "modalBase": 16500,
    "category": "Cereals"
  },
  {
    "commodity": "Brown Rice",
    "aliases": [
      "brown rice",
      "unpolished rice"
    ],
    "variety": "Whole Bran Retained",
    "grade": "Grade-A",
    "minBase": 4600,
    "maxBase": 6200,
    "modalBase": 5400,
    "category": "Cereals"
  },
  {
    "commodity": "Parboiled Rice",
    "aliases": [
      "parboiled rice",
      "sella rice",
      "puzhungal arisi"
    ],
    "variety": "Golden Sella Sortexed",
    "grade": "FAQ",
    "minBase": 3300,
    "maxBase": 4100,
    "modalBase": 3700,
    "category": "Cereals"
  },
  {
    "commodity": "Broken Rice",
    "aliases": [
      "broken rice",
      "kanki",
      "tukda chawal"
    ],
    "variety": "100% Broken Brewery Grade",
    "grade": "FAQ",
    "minBase": 2100,
    "maxBase": 2700,
    "modalBase": 2400,
    "category": "Cereals"
  },
  {
    "commodity": "Aromatic Rice",
    "aliases": [
      "aromatic rice",
      "gobindobhog",
      "kalanamak",
      "jeera samba"
    ],
    "variety": "Gobindobhog / Kalanamak Scented",
    "grade": "Grade-A",
    "minBase": 7500,
    "maxBase": 12000,
    "modalBase": 9800,
    "category": "Cereals"
  },
  {
    "commodity": "Toor Dal (Pigeon Pea)",
    "aliases": [
      "toor dal",
      "arhar dal",
      "kandi pappu",
      "thuvaram paruppu",
      "togari bele"
    ],
    "variety": "Fatka / Desi Polished",
    "grade": "FAQ",
    "minBase": 11500,
    "maxBase": 14800,
    "modalBase": 13200,
    "category": "Pulses"
  },
  {
    "commodity": "Chana Dal (Split Bengal Gram)",
    "aliases": [
      "chana dal",
      "senaga pappu",
      "kadalai paruppu",
      "kadale bele"
    ],
    "variety": "Bold Machine Cleaned",
    "grade": "FAQ",
    "minBase": 6800,
    "maxBase": 8400,
    "modalBase": 7600,
    "category": "Pulses"
  },
  {
    "commodity": "Urad Dal (Black Gram)",
    "aliases": [
      "urad dal",
      "minapa pappu",
      "ulutham paruppu",
      "uddina bele"
    ],
    "variety": "Guntur White Skinned / Split",
    "grade": "FAQ",
    "minBase": 8800,
    "maxBase": 11200,
    "modalBase": 10000,
    "category": "Pulses"
  },
  {
    "commodity": "Moong Dal (Green Gram)",
    "aliases": [
      "moong dal",
      "pesara pappu",
      "paasi paruppu",
      "hesaru bele"
    ],
    "variety": "Yellow Split Dhuli",
    "grade": "FAQ",
    "minBase": 8400,
    "maxBase": 10600,
    "modalBase": 9500,
    "category": "Pulses"
  },
  {
    "commodity": "Masoor Dal (Red Lentil)",
    "aliases": [
      "masoor dal",
      "erra kandulu",
      "mysore paruppu",
      "red lentil"
    ],
    "variety": "Malka Red Split Cleaned",
    "grade": "FAQ",
    "minBase": 6500,
    "maxBase": 8200,
    "modalBase": 7350,
    "category": "Pulses"
  },
  {
    "commodity": "Yellow Moong Dal",
    "aliases": [
      "yellow moong dal",
      "dhuli moong"
    ],
    "variety": "Premium Polished Split",
    "grade": "FAQ",
    "minBase": 8600,
    "maxBase": 10800,
    "modalBase": 9700,
    "category": "Pulses"
  },
  {
    "commodity": "Green Moong",
    "aliases": [
      "green moong",
      "whole moong",
      "pesalu whole",
      "paasi payaru whole"
    ],
    "variety": "Shiny Green Bold Whole",
    "grade": "FAQ",
    "minBase": 7800,
    "maxBase": 9600,
    "modalBase": 8700,
    "category": "Pulses"
  },
  {
    "commodity": "Whole Urad",
    "aliases": [
      "whole urad",
      "black matpe",
      "minumulu whole",
      "karuppu ulundu"
    ],
    "variety": "Faq Black Whole Grains",
    "grade": "FAQ",
    "minBase": 7600,
    "maxBase": 9400,
    "modalBase": 8500,
    "category": "Pulses"
  },
  {
    "commodity": "Whole Masoor",
    "aliases": [
      "whole masoor",
      "brown lentil whole",
      "sabut masoor"
    ],
    "variety": "Bold Brown Whole Lentil",
    "grade": "FAQ",
    "minBase": 5800,
    "maxBase": 7200,
    "modalBase": 6500,
    "category": "Pulses"
  },
  {
    "commodity": "Whole Bengal Gram",
    "aliases": [
      "whole bengal gram",
      "desi chana whole",
      "senagalu whole",
      "kondai kadalai"
    ],
    "variety": "Desi Brown Chana Whole",
    "grade": "FAQ",
    "minBase": 5600,
    "maxBase": 6900,
    "modalBase": 6250,
    "category": "Pulses"
  },
  {
    "commodity": "Kabuli Chana (Chickpea)",
    "aliases": [
      "kabuli chana",
      "white chickpea",
      "chole",
      "vellai kondakadala"
    ],
    "variety": "Indore Dollar Bold 12mm",
    "grade": "Grade-A",
    "minBase": 9500,
    "maxBase": 13500,
    "modalBase": 11500,
    "category": "Pulses"
  },
  {
    "commodity": "Kala Chana (Black Chickpea)",
    "aliases": [
      "kala chana",
      "black chickpea",
      "desi kala chana"
    ],
    "variety": "Small Bold Cleaned",
    "grade": "FAQ",
    "minBase": 5700,
    "maxBase": 7100,
    "modalBase": 6400,
    "category": "Pulses"
  },
  {
    "commodity": "Rajma (Kidney Beans)",
    "aliases": [
      "rajma",
      "kidney beans",
      "chitra rajma",
      "sharmili rajma"
    ],
    "variety": "Chitra Red Speckled Jammu",
    "grade": "Grade-A",
    "minBase": 11000,
    "maxBase": 15500,
    "modalBase": 13200,
    "category": "Pulses"
  },
  {
    "commodity": "White Peas",
    "aliases": [
      "white peas",
      "safed matar",
      "safed vatana"
    ],
    "variety": "Bold Round Dry Peas",
    "grade": "FAQ",
    "minBase": 4200,
    "maxBase": 5400,
    "modalBase": 4800,
    "category": "Pulses"
  },
  {
    "commodity": "Green Peas (Dry)",
    "aliases": [
      "dry green peas",
      "green vatana",
      "sukha matar"
    ],
    "variety": "Whole Dry Green Pearl",
    "grade": "FAQ",
    "minBase": 4600,
    "maxBase": 6000,
    "modalBase": 5300,
    "category": "Pulses"
  },
  {
    "commodity": "Black-Eyed Peas",
    "aliases": [
      "black-eyed peas",
      "chawli",
      "alasandalu",
      "karamani"
    ],
    "variety": "Cream White Black Eyed",
    "grade": "FAQ",
    "minBase": 6400,
    "maxBase": 8200,
    "modalBase": 7300,
    "category": "Pulses"
  },
  {
    "commodity": "Cowpea",
    "aliases": [
      "cowpea",
      "lobia seed",
      "alasande kalu"
    ],
    "variety": "Pusa Phalguni Whole Seed",
    "grade": "FAQ",
    "minBase": 6200,
    "maxBase": 7900,
    "modalBase": 7050,
    "category": "Pulses"
  },
  {
    "commodity": "Horse Gram (Ulavalu)",
    "aliases": [
      "horse gram",
      "ulavalu",
      "kollu",
      "kulthi",
      "huruli"
    ],
    "variety": "Brown Desi Whole",
    "grade": "FAQ",
    "minBase": 4500,
    "maxBase": 5900,
    "modalBase": 5200,
    "category": "Pulses"
  },
  {
    "commodity": "Field Beans (Anumulu)",
    "aliases": [
      "field beans",
      "anumulu",
      "mochai",
      "val dal"
    ],
    "variety": "Whole Dry Field Beans",
    "grade": "FAQ",
    "minBase": 5800,
    "maxBase": 7500,
    "modalBase": 6650,
    "category": "Pulses"
  },
  {
    "commodity": "Hyacinth Beans",
    "aliases": [
      "hyacinth beans",
      "avarekalu dry",
      "chikkudu seeds"
    ],
    "variety": "Desi Whole Seeds",
    "grade": "FAQ",
    "minBase": 6000,
    "maxBase": 7800,
    "modalBase": 6900,
    "category": "Pulses"
  },
  {
    "commodity": "Moth Beans",
    "aliases": [
      "moth beans",
      "matki",
      "mat bean"
    ],
    "variety": "Rajasthan Desi Cleaned",
    "grade": "FAQ",
    "minBase": 6500,
    "maxBase": 8400,
    "modalBase": 7450,
    "category": "Pulses"
  },
  {
    "commodity": "Lobia",
    "aliases": [
      "lobia",
      "rongi",
      "safed lobia"
    ],
    "variety": "Bold White Cleaned",
    "grade": "FAQ",
    "minBase": 6600,
    "maxBase": 8400,
    "modalBase": 7500,
    "category": "Pulses"
  },
  {
    "commodity": "Soybeans",
    "aliases": [
      "soybeans",
      "soybean seed",
      "bhatma"
    ],
    "variety": "Yellow Bold Grain Cleaned",
    "grade": "FAQ",
    "minBase": 4200,
    "maxBase": 4900,
    "modalBase": 4550,
    "category": "Pulses"
  },
  {
    "commodity": "Lima Beans",
    "aliases": [
      "lima beans",
      "butter beans"
    ],
    "variety": "Large White Flat",
    "grade": "Grade-A",
    "minBase": 8500,
    "maxBase": 12500,
    "modalBase": 10500,
    "category": "Pulses"
  },
  {
    "commodity": "Fava Beans",
    "aliases": [
      "fava beans",
      "bakla",
      "broad bean seed"
    ],
    "variety": "Dry Brown Whole",
    "grade": "FAQ",
    "minBase": 5200,
    "maxBase": 6800,
    "modalBase": 6000,
    "category": "Pulses"
  },
  {
    "commodity": "Grass Pea",
    "aliases": [
      "grass pea",
      "khesari dal",
      "lathyrus"
    ],
    "variety": "Desi Whole / Split Cleaned",
    "grade": "FAQ",
    "minBase": 4200,
    "maxBase": 5400,
    "modalBase": 4800,
    "category": "Pulses"
  },
  {
    "commodity": "Adzuki Beans",
    "aliases": [
      "adzuki beans",
      "red chori",
      "azuki"
    ],
    "variety": "Small Dark Red Whole",
    "grade": "Grade-A",
    "minBase": 8000,
    "maxBase": 11500,
    "modalBase": 9750,
    "category": "Pulses"
  },
  {
    "commodity": "Pigeon Pea",
    "aliases": [
      "pigeon pea whole",
      "tuver whole",
      "kandi ginjalu"
    ],
    "variety": "Red Whole In-Pod Grain",
    "grade": "FAQ",
    "minBase": 8200,
    "maxBase": 10500,
    "modalBase": 9350,
    "category": "Pulses"
  },
  {
    "commodity": "Split Peas",
    "aliases": [
      "split peas",
      "matar dal split"
    ],
    "variety": "Yellow / Green Split",
    "grade": "FAQ",
    "minBase": 4400,
    "maxBase": 5600,
    "modalBase": 5000,
    "category": "Pulses"
  },
  {
    "commodity": "Lentils",
    "aliases": [
      "lentils",
      "masoor whole",
      "crimson lentil"
    ],
    "variety": "Crimson Red / Brown Cleaned",
    "grade": "FAQ",
    "minBase": 6000,
    "maxBase": 7600,
    "modalBase": 6800,
    "category": "Pulses"
  },
  {
    "commodity": "Dried Green Gram",
    "aliases": [
      "dried green gram",
      "dry pesalu",
      "dry moong"
    ],
    "variety": "Machine Cleaned Desi",
    "grade": "FAQ",
    "minBase": 7600,
    "maxBase": 9400,
    "modalBase": 8500,
    "category": "Pulses"
  },
  {
    "commodity": "Dried Yellow Peas",
    "aliases": [
      "dried yellow peas",
      "peela vatana"
    ],
    "variety": "Imported / Desi Bold Round",
    "grade": "FAQ",
    "minBase": 4000,
    "maxBase": 5200,
    "modalBase": 4600,
    "category": "Pulses"
  },
  {
    "commodity": "Black Pepper",
    "aliases": [
      "black pepper",
      "kali mirch",
      "miriyalu",
      "milagu",
      "menasu"
    ],
    "variety": "Malabar Garbled Black 550GL",
    "grade": "Grade-A",
    "minBase": 52000,
    "maxBase": 68000,
    "modalBase": 60000,
    "category": "Spices"
  },
  {
    "commodity": "White Pepper",
    "aliases": [
      "white pepper",
      "safed mirch",
      "tella miriyalu"
    ],
    "variety": "De-hulled Creamy White",
    "grade": "Grade-A",
    "minBase": 70000,
    "maxBase": 95000,
    "modalBase": 82500,
    "category": "Spices"
  },
  {
    "commodity": "Green Cardamom",
    "aliases": [
      "green cardamom",
      "choti elaichi",
      "yalakulu",
      "elakkai"
    ],
    "variety": "Alleppey Green Bold 8mm",
    "grade": "Export Grade",
    "minBase": 140000,
    "maxBase": 220000,
    "modalBase": 180000,
    "category": "Spices"
  },
  {
    "commodity": "Black Cardamom",
    "aliases": [
      "black cardamom",
      "badi elaichi",
      "pedda yalakulu"
    ],
    "variety": "Sikkim / Assam Bold Brown",
    "grade": "FAQ",
    "minBase": 95000,
    "maxBase": 145000,
    "modalBase": 120000,
    "category": "Spices"
  },
  {
    "commodity": "Small Cardamom",
    "aliases": [
      "small cardamom",
      "elaichi 7mm"
    ],
    "variety": "Coorg Medium Green 7mm",
    "grade": "FAQ",
    "minBase": 120000,
    "maxBase": 180000,
    "modalBase": 150000,
    "category": "Spices"
  },
  {
    "commodity": "Cloves",
    "aliases": [
      "cloves",
      "laung",
      "lavangalu",
      "kirambu",
      "lavanga"
    ],
    "variety": "Zanzibar / Madagascar Handpicked",
    "grade": "Grade-A",
    "minBase": 65000,
    "maxBase": 85000,
    "modalBase": 75000,
    "category": "Spices"
  },
  {
    "commodity": "Cinnamon",
    "aliases": [
      "cinnamon",
      "dalchini",
      "dalchina chekka",
      "lavangapattai"
    ],
    "variety": "Ceylon Rolls / Quills C5",
    "grade": "Grade-A",
    "minBase": 28000,
    "maxBase": 42000,
    "modalBase": 35000,
    "category": "Spices"
  },
  {
    "commodity": "Cassia",
    "aliases": [
      "cassia",
      "taj",
      "chinese cinnamon"
    ],
    "variety": "Thick Whole Bark Rolled",
    "grade": "FAQ",
    "minBase": 18000,
    "maxBase": 26000,
    "modalBase": 22000,
    "category": "Spices"
  },
  {
    "commodity": "Cumin Seeds (Jeera)",
    "aliases": [
      "cumin seeds",
      "jeera",
      "zeera",
      "jilakarra",
      "seeragam"
    ],
    "variety": "Unjha Machine Cleaned Bold",
    "grade": "FAQ",
    "minBase": 24000,
    "maxBase": 34000,
    "modalBase": 29000,
    "category": "Spices"
  },
  {
    "commodity": "Black Cumin (Shahi Jeera)",
    "aliases": [
      "black cumin",
      "shahi jeera",
      "kalajira",
      "shahjeera"
    ],
    "variety": "Kashmiri Thin Wild Black",
    "grade": "Grade-A",
    "minBase": 65000,
    "maxBase": 95000,
    "modalBase": 80000,
    "category": "Spices"
  },
  {
    "commodity": "Coriander Seeds",
    "aliases": [
      "coriander seeds",
      "dhaniya seeds",
      "dhaniyalu",
      "kothamalli vidhai"
    ],
    "variety": "Badami / Eagle Whole",
    "grade": "FAQ",
    "minBase": 6800,
    "maxBase": 8800,
    "modalBase": 7800,
    "category": "Spices"
  },
  {
    "commodity": "Fennel Seeds (Saunf)",
    "aliases": [
      "fennel seeds",
      "saunf",
      "variyali",
      "sompu",
      "perunjeeragam"
    ],
    "variety": "Green Bold Whole Sortexed",
    "grade": "FAQ",
    "minBase": 11000,
    "maxBase": 16500,
    "modalBase": 13800,
    "category": "Spices"
  },
  {
    "commodity": "Fenugreek Seeds (Methi)",
    "aliases": [
      "fenugreek seeds",
      "methi dana",
      "menthulu",
      "vendhayam"
    ],
    "variety": "Yellow Bold Cleaned Desi",
    "grade": "FAQ",
    "minBase": 5400,
    "maxBase": 6800,
    "modalBase": 6100,
    "category": "Spices"
  },
  {
    "commodity": "Mustard Seeds",
    "aliases": [
      "mustard seeds",
      "rai",
      "sarson seeds",
      "avalu",
      "kadugu"
    ],
    "variety": "Bold Machine Cleaned",
    "grade": "FAQ",
    "minBase": 5100,
    "maxBase": 6400,
    "modalBase": 5750,
    "category": "Spices"
  },
  {
    "commodity": "Yellow Mustard",
    "aliases": [
      "yellow mustard",
      "pili sarson",
      "safed rai"
    ],
    "variety": "Pusa Gold Cleaned",
    "grade": "FAQ",
    "minBase": 5600,
    "maxBase": 7200,
    "modalBase": 6400,
    "category": "Spices"
  },
  {
    "commodity": "Black Mustard",
    "aliases": [
      "black mustard",
      "kali sarson",
      "benarasi rai"
    ],
    "variety": "Small Dark Pungent",
    "grade": "FAQ",
    "minBase": 5200,
    "maxBase": 6600,
    "modalBase": 5900,
    "category": "Spices"
  },
  {
    "commodity": "Brown Mustard",
    "aliases": [
      "brown mustard",
      "toria spice"
    ],
    "variety": "Desi Brown Whole",
    "grade": "FAQ",
    "minBase": 5000,
    "maxBase": 6300,
    "modalBase": 5650,
    "category": "Spices"
  },
  {
    "commodity": "Ajwain (Carom Seeds)",
    "aliases": [
      "ajwain",
      "carom seeds",
      "vamu",
      "omam"
    ],
    "variety": "Desi Machine Cleaned Green",
    "grade": "FAQ",
    "minBase": 12000,
    "maxBase": 17500,
    "modalBase": 14800,
    "category": "Spices"
  },
  {
    "commodity": "Dill Seeds",
    "aliases": [
      "dill seeds",
      "suva seeds",
      "sabbakki seeds"
    ],
    "variety": "Desi Bold Oval Seeds",
    "grade": "FAQ",
    "minBase": 8500,
    "maxBase": 12500,
    "modalBase": 10500,
    "category": "Spices"
  },
  {
    "commodity": "Celery Seeds",
    "aliases": [
      "celery seeds",
      "ajmud seeds",
      "karnaudi"
    ],
    "variety": "Punjab Pure Whole Seeds",
    "grade": "FAQ",
    "minBase": 9500,
    "maxBase": 14000,
    "modalBase": 11800,
    "category": "Spices"
  },
  {
    "commodity": "Nigella Seeds (Kalonji)",
    "aliases": [
      "nigella seeds",
      "kalonji",
      "black seed",
      "karunjeeragam"
    ],
    "variety": "Jet Black Cleaned Seed",
    "grade": "FAQ",
    "minBase": 14500,
    "maxBase": 21000,
    "modalBase": 17800,
    "category": "Spices"
  },
  {
    "commodity": "Poppy Seeds",
    "aliases": [
      "poppy seeds",
      "khus khus",
      "gasagasalu",
      "kasa kasa"
    ],
    "variety": "White Ivory Grade-A",
    "grade": "Grade-A",
    "minBase": 95000,
    "maxBase": 140000,
    "modalBase": 118000,
    "category": "Spices"
  },
  {
    "commodity": "Sesame Seeds",
    "aliases": [
      "sesame seeds spice",
      "til spice",
      "nuvvulu"
    ],
    "variety": "Natural White Cleaned",
    "grade": "FAQ",
    "minBase": 12000,
    "maxBase": 16500,
    "modalBase": 14200,
    "category": "Spices"
  },
  {
    "commodity": "Dry Red Chilli",
    "aliases": [
      "dry red chilli",
      "sukhi lal mirch",
      "yendu mirapakayalu",
      "kancha milagai"
    ],
    "variety": "Guntur Sannam S4 / Teja",
    "grade": "FAQ",
    "minBase": 16500,
    "maxBase": 26500,
    "modalBase": 21500,
    "category": "Spices"
  },
  {
    "commodity": "Turmeric",
    "aliases": [
      "turmeric",
      "haldi",
      "pasupu",
      "manjal",
      "arishina"
    ],
    "variety": "Salem Double Polished Finger",
    "grade": "FAQ",
    "minBase": 12500,
    "maxBase": 17500,
    "modalBase": 15000,
    "category": "Spices"
  },
  {
    "commodity": "Fresh Ginger",
    "aliases": [
      "fresh ginger spice",
      "adrak spice"
    ],
    "variety": "Rio de Janeiro Green Root",
    "grade": "FAQ",
    "minBase": 4500,
    "maxBase": 8200,
    "modalBase": 6200,
    "category": "Spices"
  },
  {
    "commodity": "Dry Ginger",
    "aliases": [
      "dry ginger",
      "sonth",
      "sonti",
      "sukku"
    ],
    "variety": "Cochin Bleached / Unbleached",
    "grade": "FAQ",
    "minBase": 28000,
    "maxBase": 42000,
    "modalBase": 35000,
    "category": "Spices"
  },
  {
    "commodity": "Garlic (Spice)",
    "aliases": [
      "garlic spice",
      "lahsun bulb"
    ],
    "variety": "Bold Cleaned Multi-Clove",
    "grade": "FAQ",
    "minBase": 7500,
    "maxBase": 14500,
    "modalBase": 11000,
    "category": "Spices"
  },
  {
    "commodity": "Onion Powder",
    "aliases": [
      "onion powder",
      "dehydrated onion"
    ],
    "variety": "Spray Dried Food Grade White",
    "grade": "Grade-A",
    "minBase": 14000,
    "maxBase": 22000,
    "modalBase": 18000,
    "category": "Spices"
  },
  {
    "commodity": "Asafoetida (Hing)",
    "aliases": [
      "asafoetida",
      "hing",
      "inguva",
      "perungayam"
    ],
    "variety": "Compounded Milk / Pure Resin",
    "grade": "Grade-A",
    "minBase": 90000,
    "maxBase": 160000,
    "modalBase": 125000,
    "category": "Spices"
  },
  {
    "commodity": "Nutmeg",
    "aliases": [
      "nutmeg",
      "jaiphal",
      "jajikaya",
      "jathikkai"
    ],
    "variety": "Whole Kernel In-Shell / Shelled",
    "grade": "Grade-A",
    "minBase": 48000,
    "maxBase": 68000,
    "modalBase": 58000,
    "category": "Spices"
  },
  {
    "commodity": "Mace",
    "aliases": [
      "mace",
      "javitri",
      "japatri",
      "jathipathri"
    ],
    "variety": "Golden Flower Whole Blades",
    "grade": "Export Grade",
    "minBase": 130000,
    "maxBase": 195000,
    "modalBase": 160000,
    "category": "Spices"
  },
  {
    "commodity": "Star Anise",
    "aliases": [
      "star anise",
      "chakra phool",
      "anasphal",
      "annachi mookku"
    ],
    "variety": "Eight Horn Cleaned Flower",
    "grade": "FAQ",
    "minBase": 55000,
    "maxBase": 82000,
    "modalBase": 68000,
    "category": "Spices"
  },
  {
    "commodity": "Bay Leaf",
    "aliases": [
      "bay leaf",
      "tejpatta",
      "biryani aaku",
      "brinji ilai"
    ],
    "variety": "Himalayan Dry Whole Leaf",
    "grade": "FAQ",
    "minBase": 5500,
    "maxBase": 8500,
    "modalBase": 7000,
    "category": "Spices"
  },
  {
    "commodity": "Curry Leaves (Dry)",
    "aliases": [
      "dry curry leaves",
      "curry leaves spice",
      "sukha karivepaku"
    ],
    "variety": "Dehydrated Green Leaf Flakes",
    "grade": "FAQ",
    "minBase": 8000,
    "maxBase": 14000,
    "modalBase": 11000,
    "category": "Spices"
  },
  {
    "commodity": "Saffron",
    "aliases": [
      "saffron",
      "kesar",
      "zafran",
      "kumkuma puvvu"
    ],
    "variety": "Kashmiri Mongra Pure Filaments",
    "grade": "Export Grade",
    "minBase": 1800000,
    "maxBase": 2800000,
    "modalBase": 2300000,
    "category": "Spices"
  },
  {
    "commodity": "Tamarind (Spice)",
    "aliases": [
      "tamarind spice",
      "chintapandu",
      "imli block"
    ],
    "variety": "Seeded Flower Brown Cake",
    "grade": "FAQ",
    "minBase": 4500,
    "maxBase": 7500,
    "modalBase": 6000,
    "category": "Spices"
  },
  {
    "commodity": "Kokum (Dried)",
    "aliases": [
      "kokum dried",
      "amsul",
      "dry kokum"
    ],
    "variety": "Sun Dried Black Rind",
    "grade": "FAQ",
    "minBase": 14000,
    "maxBase": 22000,
    "modalBase": 18000,
    "category": "Spices"
  },
  {
    "commodity": "Dry Mango Powder (Amchur)",
    "aliases": [
      "amchur",
      "dry mango powder",
      "aamchur"
    ],
    "variety": "Pure Raw Mango Ground",
    "grade": "FAQ",
    "minBase": 12000,
    "maxBase": 18000,
    "modalBase": 15000,
    "category": "Spices"
  },
  {
    "commodity": "Long Pepper (Pippali)",
    "aliases": [
      "long pepper",
      "pippali",
      "pipli",
      "thippili"
    ],
    "variety": "Assam Whole Spikes",
    "grade": "FAQ",
    "minBase": 65000,
    "maxBase": 95000,
    "modalBase": 80000,
    "category": "Spices"
  },
  {
    "commodity": "Vanilla",
    "aliases": [
      "vanilla",
      "vanilla beans",
      "vanilla pods"
    ],
    "variety": "Kerala Bourbon Grade-A Cured",
    "grade": "Export Grade",
    "minBase": 120000,
    "maxBase": 220000,
    "modalBase": 170000,
    "category": "Spices"
  },
  {
    "commodity": "Tamarind Seeds",
    "aliases": [
      "tamarind seeds",
      "chinta ginjalu"
    ],
    "variety": "Hard Black Whole Cleaned",
    "grade": "FAQ",
    "minBase": 1800,
    "maxBase": 2600,
    "modalBase": 2200,
    "category": "Spices"
  },
  {
    "commodity": "Garcinia",
    "aliases": [
      "garcinia",
      "kudampuli",
      "malabar tamarind"
    ],
    "variety": "Smoked Sun Dried Rind",
    "grade": "FAQ",
    "minBase": 22000,
    "maxBase": 34000,
    "modalBase": 28000,
    "category": "Spices"
  },
  {
    "commodity": "Stone Flower (Kalpasi)",
    "aliases": [
      "stone flower",
      "kalpasi",
      "dagad phool",
      "patthar ke phool"
    ],
    "variety": "Black & Grey Dry Lichen",
    "grade": "FAQ",
    "minBase": 35000,
    "maxBase": 55000,
    "modalBase": 45000,
    "category": "Spices"
  },
  {
    "commodity": "Black Stone Flower",
    "aliases": [
      "black stone flower",
      "chhabila"
    ],
    "variety": "Wild Mountain Harvested",
    "grade": "FAQ",
    "minBase": 38000,
    "maxBase": 58000,
    "modalBase": 48000,
    "category": "Spices"
  },
  {
    "commodity": "Sichuan Pepper",
    "aliases": [
      "sichuan pepper",
      "tirphal",
      "teppal"
    ],
    "variety": "Konkan Dried Berry Husks",
    "grade": "FAQ",
    "minBase": 45000,
    "maxBase": 70000,
    "modalBase": 58000,
    "category": "Spices"
  },
  {
    "commodity": "Allspice",
    "aliases": [
      "allspice",
      "kabab chini",
      "pimento"
    ],
    "variety": "Jamaican / Indian Dried Berries",
    "grade": "FAQ",
    "minBase": 42000,
    "maxBase": 65000,
    "modalBase": 54000,
    "category": "Spices"
  },
  {
    "commodity": "Rosemary",
    "aliases": [
      "rosemary",
      "rosemary dried leaves"
    ],
    "variety": "Nilgiri Dried Needles",
    "grade": "Grade-A",
    "minBase": 24000,
    "maxBase": 38000,
    "modalBase": 31000,
    "category": "Spices"
  },
  {
    "commodity": "Thyme",
    "aliases": [
      "thyme",
      "dry thyme herb"
    ],
    "variety": "Himalayan Wild Dried Leaves",
    "grade": "Grade-A",
    "minBase": 26000,
    "maxBase": 42000,
    "modalBase": 34000,
    "category": "Spices"
  },
  {
    "commodity": "Oregano",
    "aliases": [
      "oregano",
      "dry oregano flakes",
      "sathra"
    ],
    "variety": "Mediterranean Grade Cut Leaf",
    "grade": "Grade-A",
    "minBase": 28000,
    "maxBase": 44000,
    "modalBase": 36000,
    "category": "Spices"
  },
  {
    "commodity": "Sage",
    "aliases": [
      "sage herb",
      "sefakuss"
    ],
    "variety": "Silver Green Dried Leaves",
    "grade": "Grade-A",
    "minBase": 32000,
    "maxBase": 50000,
    "modalBase": 41000,
    "category": "Spices"
  },
  {
    "commodity": "Parsley Seeds",
    "aliases": [
      "parsley seeds",
      "ajmoda"
    ],
    "variety": "Cleaned Dried Whole Seeds",
    "grade": "FAQ",
    "minBase": 11000,
    "maxBase": 16000,
    "modalBase": 13500,
    "category": "Spices"
  },
  {
    "commodity": "Mint (Dried Flakes)",
    "aliases": [
      "dried mint",
      "sukha pudina"
    ],
    "variety": "Green Rubbed Flakes",
    "grade": "FAQ",
    "minBase": 15000,
    "maxBase": 24000,
    "modalBase": 19500,
    "category": "Spices"
  },
  {
    "commodity": "Coriander Leaves (Dry)",
    "aliases": [
      "dried coriander",
      "dhaniya patta dry"
    ],
    "variety": "Dehydrated Green Leaf Bits",
    "grade": "FAQ",
    "minBase": 12000,
    "maxBase": 18000,
    "modalBase": 15000,
    "category": "Spices"
  },
  {
    "commodity": "Green Chilli (Pungent)",
    "aliases": [
      "green chilli pungent",
      "bird eye chilli"
    ],
    "variety": "Kanthari / Bird Eye Pungent",
    "grade": "Grade-A",
    "minBase": 6500,
    "maxBase": 11000,
    "modalBase": 8800,
    "category": "Spices"
  },
  {
    "commodity": "Red Chilli Powder",
    "aliases": [
      "red chilli powder",
      "lal mirch powder",
      "mirchi podi"
    ],
    "variety": "Pure Degi / Teja Ground",
    "grade": "FAQ",
    "minBase": 22000,
    "maxBase": 32000,
    "modalBase": 27000,
    "category": "Spices"
  },
  {
    "commodity": "Curry Powder Ingredients",
    "aliases": [
      "curry powder",
      "garam masala mix"
    ],
    "variety": "Custom 12-Spice Blend Whole",
    "grade": "FAQ",
    "minBase": 35000,
    "maxBase": 52000,
    "modalBase": 44000,
    "category": "Spices"
  },
  {
    "commodity": "Paprika",
    "aliases": [
      "paprika",
      "kashmiri mirch",
      "degi mirch"
    ],
    "variety": "Sweet Mild Red Powder / Whole",
    "grade": "Grade-A",
    "minBase": 24000,
    "maxBase": 36000,
    "modalBase": 30000,
    "category": "Spices"
  },
  {
    "commodity": "Fenugreek Leaves (Kasuri Methi)",
    "aliases": [
      "kasuri methi",
      "kasoori methi",
      "dried methi"
    ],
    "variety": "Nagaur Machine Dried Green",
    "grade": "Grade-A",
    "minBase": 16000,
    "maxBase": 26000,
    "modalBase": 21000,
    "category": "Spices"
  },
  {
    "commodity": "Dried Basil",
    "aliases": [
      "dried basil",
      "tulsi flakes"
    ],
    "variety": "Sweet Basil Crushed Leaf",
    "grade": "FAQ",
    "minBase": 18000,
    "maxBase": 28000,
    "modalBase": 23000,
    "category": "Spices"
  },
  {
    "commodity": "Groundnut (Peanut)",
    "aliases": [
      "groundnut",
      "peanut",
      "moongphali",
      "verusenaga",
      "verkadalai",
      "shenga"
    ],
    "variety": "Pods Bold (Whole)",
    "grade": "FAQ",
    "minBase": 5800,
    "maxBase": 7200,
    "modalBase": 6500,
    "category": "Oilseeds"
  },
  {
    "commodity": "Mustard",
    "aliases": [
      "mustard oilseed",
      "sarson oilseed",
      "avalu oilseed"
    ],
    "variety": "Pusa Bold / Yellow Sarson 42% Oil",
    "grade": "FAQ",
    "minBase": 5200,
    "maxBase": 6400,
    "modalBase": 5800,
    "category": "Oilseeds"
  },
  {
    "commodity": "Rapeseed",
    "aliases": [
      "rapeseed",
      "toria",
      "rai rapeseed"
    ],
    "variety": "M-27 / T-9 Brown Seed",
    "grade": "FAQ",
    "minBase": 5000,
    "maxBase": 6200,
    "modalBase": 5600,
    "category": "Oilseeds"
  },
  {
    "commodity": "Sunflower",
    "aliases": [
      "sunflower",
      "surajmukhi",
      "poddu thirugudu"
    ],
    "variety": "KBSH-41 Black Seed 40% Oil",
    "grade": "FAQ",
    "minBase": 4400,
    "maxBase": 5600,
    "modalBase": 5000,
    "category": "Oilseeds"
  },
  {
    "commodity": "Sesame (Gingelly)",
    "aliases": [
      "sesame",
      "gingelly",
      "til",
      "nuvvulu",
      "ellu"
    ],
    "variety": "White Bold / Black Desi 50% Oil",
    "grade": "FAQ",
    "minBase": 12000,
    "maxBase": 16000,
    "modalBase": 14000,
    "category": "Oilseeds"
  },
  {
    "commodity": "Soybean",
    "aliases": [
      "soybean oilseed",
      "soyabean seed",
      "soya bean"
    ],
    "variety": "JS-335 / JS-9560 Yellow Seed",
    "grade": "FAQ",
    "minBase": 4200,
    "maxBase": 4900,
    "modalBase": 4550,
    "category": "Oilseeds"
  },
  {
    "commodity": "Castor",
    "aliases": [
      "castor",
      "arandi",
      "aamudalu",
      "amanakku",
      "haralu"
    ],
    "variety": "GCH-7 Hybrid Seed",
    "grade": "FAQ",
    "minBase": 5400,
    "maxBase": 6600,
    "modalBase": 6000,
    "category": "Oilseeds"
  },
  {
    "commodity": "Linseed (Flaxseed)",
    "aliases": [
      "linseed",
      "flaxseed",
      "alsi",
      "avise ginjalu"
    ],
    "variety": "Garima / Desi Shiny Brown",
    "grade": "FAQ",
    "minBase": 5800,
    "maxBase": 7200,
    "modalBase": 6500,
    "category": "Oilseeds"
  },
  {
    "commodity": "Safflower",
    "aliases": [
      "safflower",
      "kardi",
      "kusuma",
      "kusum"
    ],
    "variety": "A-1 / PBNS-12 White Seed",
    "grade": "FAQ",
    "minBase": 5200,
    "maxBase": 6500,
    "modalBase": 5850,
    "category": "Oilseeds"
  },
  {
    "commodity": "Niger Seed (Ramtil)",
    "aliases": [
      "niger seed",
      "ramtil",
      "valasulu",
      "payyellu"
    ],
    "variety": "GA-10 Jet Black Seed",
    "grade": "FAQ",
    "minBase": 6800,
    "maxBase": 8500,
    "modalBase": 7650,
    "category": "Oilseeds"
  },
  {
    "commodity": "Cottonseed",
    "aliases": [
      "cottonseed",
      "binaula",
      "patti ginjalu",
      "paruthi vidhai"
    ],
    "variety": "De-linted Cleaned Seed",
    "grade": "FAQ",
    "minBase": 3100,
    "maxBase": 3900,
    "modalBase": 3500,
    "category": "Oilseeds"
  },
  {
    "commodity": "Coconut (Copra)",
    "aliases": [
      "copra",
      "dry coconut",
      "milling copra",
      "ball copra"
    ],
    "variety": "Kozhikode Milling / Ball Copra",
    "grade": "FAQ",
    "minBase": 8800,
    "maxBase": 12500,
    "modalBase": 10600,
    "category": "Oilseeds"
  },
  {
    "commodity": "Oil Palm",
    "aliases": [
      "oil palm",
      "oilpalm ffb"
    ],
    "variety": "Fresh Fruit Bunches (FFB)",
    "grade": "FAQ",
    "minBase": 1200,
    "maxBase": 1700,
    "modalBase": 1450,
    "category": "Oilseeds"
  },
  {
    "commodity": "Rice Bran",
    "aliases": [
      "rice bran",
      "raw rice bran"
    ],
    "variety": "De-oiled / Solvent Extraction Grade",
    "grade": "FAQ",
    "minBase": 1600,
    "maxBase": 2400,
    "modalBase": 2000,
    "category": "Oilseeds"
  },
  {
    "commodity": "Maize Germ",
    "aliases": [
      "maize germ",
      "corn germ"
    ],
    "variety": "Starch Mill Byproduct 45% Oil",
    "grade": "FAQ",
    "minBase": 2800,
    "maxBase": 3800,
    "modalBase": 3300,
    "category": "Oilseeds"
  },
  {
    "commodity": "Pumpkin Seeds",
    "aliases": [
      "pumpkin seeds oilseed",
      "magaz",
      "gummadi ginjalu"
    ],
    "variety": "Shelled Hulled Green Pepitas",
    "grade": "Grade-A",
    "minBase": 35000,
    "maxBase": 55000,
    "modalBase": 45000,
    "category": "Oilseeds"
  },
  {
    "commodity": "Watermelon Seeds",
    "aliases": [
      "watermelon seeds oilseed",
      "tarbuj magaz"
    ],
    "variety": "Washed Machine Cleaned White Kernel",
    "grade": "FAQ",
    "minBase": 22000,
    "maxBase": 34000,
    "modalBase": 28000,
    "category": "Oilseeds"
  },
  {
    "commodity": "Perilla Seeds",
    "aliases": [
      "perilla seeds",
      "bhanjira",
      "silam"
    ],
    "variety": "Himalayan Organic Oilseed",
    "grade": "FAQ",
    "minBase": 12000,
    "maxBase": 18000,
    "modalBase": 15000,
    "category": "Oilseeds"
  },
  {
    "commodity": "Karanja Seeds",
    "aliases": [
      "karanja seeds",
      "kanuga ginjalu",
      "pongamia"
    ],
    "variety": "Wild Harvested Oilseed",
    "grade": "FAQ",
    "minBase": 2500,
    "maxBase": 3600,
    "modalBase": 3050,
    "category": "Oilseeds"
  },
  {
    "commodity": "Mahua Seeds",
    "aliases": [
      "mahua seeds",
      "ippa ginjalu",
      "illipe"
    ],
    "variety": "Forest Dry Kernels",
    "grade": "FAQ",
    "minBase": 3200,
    "maxBase": 4600,
    "modalBase": 3900,
    "category": "Oilseeds"
  },
  {
    "commodity": "Jatropha Seeds",
    "aliases": [
      "jatropha seeds",
      "ratanjot seeds"
    ],
    "variety": "Dry Bio-Diesel Grade Seed",
    "grade": "FAQ",
    "minBase": 1800,
    "maxBase": 2700,
    "modalBase": 2250,
    "category": "Oilseeds"
  },
  {
    "commodity": "Camelina Seeds",
    "aliases": [
      "camelina seeds",
      "false flax"
    ],
    "variety": "High Omega-3 Oilseed",
    "grade": "FAQ",
    "minBase": 6500,
    "maxBase": 9500,
    "modalBase": 8000,
    "category": "Oilseeds"
  },
  {
    "commodity": "Hemp Seeds",
    "aliases": [
      "hemp seeds",
      "bhang seeds"
    ],
    "variety": "Uttarakhand Licensed Whole Seed",
    "grade": "FAQ",
    "minBase": 14000,
    "maxBase": 22000,
    "modalBase": 18000,
    "category": "Oilseeds"
  },
  {
    "commodity": "Chia Seeds",
    "aliases": [
      "chia seeds",
      "black chia"
    ],
    "variety": "Indian Grown Sortex Cleaned",
    "grade": "Grade-A",
    "minBase": 18000,
    "maxBase": 28000,
    "modalBase": 23000,
    "category": "Oilseeds"
  },
  {
    "commodity": "Walnut Kernels",
    "aliases": [
      "walnut kernels",
      "akhrot giri"
    ],
    "variety": "Kashmiri Light Amber Halves",
    "grade": "Grade-A",
    "minBase": 65000,
    "maxBase": 110000,
    "modalBase": 88000,
    "category": "Oilseeds"
  },
  {
    "commodity": "Almond Kernels",
    "aliases": [
      "almond kernels",
      "badam giri"
    ],
    "variety": "Mamra / California Shelled",
    "grade": "Grade-A",
    "minBase": 70000,
    "maxBase": 120000,
    "modalBase": 95000,
    "category": "Oilseeds"
  },
  {
    "commodity": "Apricot Kernels",
    "aliases": [
      "apricot kernels",
      "khubani giri"
    ],
    "variety": "Sweet Oil Extraction Kernels",
    "grade": "FAQ",
    "minBase": 32000,
    "maxBase": 48000,
    "modalBase": 40000,
    "category": "Oilseeds"
  },
  {
    "commodity": "Cotton",
    "aliases": [
      "cotton",
      "kapas",
      "patti",
      "paruthi",
      "hathi",
      "bt cotton"
    ],
    "variety": "Cotton (Unginned / Long Staple)",
    "grade": "FAQ",
    "minBase": 6800,
    "maxBase": 8400,
    "modalBase": 7600,
    "category": "Commercial"
  },
  {
    "commodity": "Jute",
    "aliases": [
      "jute",
      "pat",
      "sanpat",
      "raw jute"
    ],
    "variety": "TD-5 / White Raw Jute",
    "grade": "FAQ",
    "minBase": 5050,
    "maxBase": 6200,
    "modalBase": 5650,
    "category": "Commercial"
  },
  {
    "commodity": "Mesta",
    "aliases": [
      "mesta",
      "bimli",
      "kenaf fibre"
    ],
    "variety": "Mesta White Fibre",
    "grade": "FAQ",
    "minBase": 4200,
    "maxBase": 5400,
    "modalBase": 4800,
    "category": "Commercial"
  },
  {
    "commodity": "Sunn Hemp",
    "aliases": [
      "sunn hemp",
      "sanai",
      "hemp fibre"
    ],
    "variety": "Belled Fibre Stems",
    "grade": "FAQ",
    "minBase": 5500,
    "maxBase": 7200,
    "modalBase": 6350,
    "category": "Commercial"
  },
  {
    "commodity": "Flax",
    "aliases": [
      "flax fibre",
      "linen flax"
    ],
    "variety": "Water Retted Line Fibre",
    "grade": "Grade-A",
    "minBase": 12000,
    "maxBase": 18000,
    "modalBase": 15000,
    "category": "Commercial"
  },
  {
    "commodity": "Ramie",
    "aliases": [
      "ramie",
      "rhea fibre"
    ],
    "variety": "De-gummed White Fibre",
    "grade": "Grade-A",
    "minBase": 22000,
    "maxBase": 32000,
    "modalBase": 27000,
    "category": "Commercial"
  },
  {
    "commodity": "Kenaf",
    "aliases": [
      "kenaf",
      "kenaf stalks"
    ],
    "variety": "Bast Fibre Bundles",
    "grade": "FAQ",
    "minBase": 3800,
    "maxBase": 5000,
    "modalBase": 4400,
    "category": "Commercial"
  },
  {
    "commodity": "Sisal",
    "aliases": [
      "sisal",
      "sisal hemp"
    ],
    "variety": "Agave Sisalana Cleaned Fibre",
    "grade": "FAQ",
    "minBase": 6500,
    "maxBase": 8800,
    "modalBase": 7650,
    "category": "Commercial"
  },
  {
    "commodity": "Sugarcane",
    "aliases": [
      "sugarcane",
      "ganna",
      "cheruku",
      "karumbu",
      "kabbu"
    ],
    "variety": "Co-0238 / Desi Thick Cane",
    "grade": "FAQ",
    "minBase": 315,
    "maxBase": 380,
    "modalBase": 350,
    "category": "Commercial"
  },
  {
    "commodity": "Sugar Beet",
    "aliases": [
      "sugar beet",
      "sweet beet"
    ],
    "variety": "High Sucrose Industrial",
    "grade": "FAQ",
    "minBase": 450,
    "maxBase": 600,
    "modalBase": 525,
    "category": "Commercial"
  },
  {
    "commodity": "Sweet Sorghum",
    "aliases": [
      "sweet sorghum",
      "madhura jowar"
    ],
    "variety": "Syrup Extraction Stalks",
    "grade": "FAQ",
    "minBase": 380,
    "maxBase": 520,
    "modalBase": 450,
    "category": "Commercial"
  },
  {
    "commodity": "Stevia",
    "aliases": [
      "stevia",
      "meethi tulsi",
      "sugar leaf"
    ],
    "variety": "Dried Sweet Leaves 12% Rebaudioside",
    "grade": "Grade-A",
    "minBase": 24000,
    "maxBase": 38000,
    "modalBase": 31000,
    "category": "Commercial"
  },
  {
    "commodity": "Tea",
    "aliases": [
      "tea",
      "chai patti",
      "tea leaf"
    ],
    "variety": "Assam CTC Broken Orange Pekoe",
    "grade": "FAQ",
    "minBase": 16000,
    "maxBase": 26000,
    "modalBase": 21000,
    "category": "Commercial"
  },
  {
    "commodity": "Coffee",
    "aliases": [
      "coffee",
      "coffee beans",
      "kapi ginjalu"
    ],
    "variety": "Plantation-A Raw Parchment",
    "grade": "Grade-A",
    "minBase": 32000,
    "maxBase": 45000,
    "modalBase": 38500,
    "category": "Commercial"
  },
  {
    "commodity": "Rubber",
    "aliases": [
      "rubber",
      "natural rubber",
      "latex sheets"
    ],
    "variety": "RSS-4 Graded Ribbed Smoked",
    "grade": "FAQ",
    "minBase": 18500,
    "maxBase": 24500,
    "modalBase": 21500,
    "category": "Commercial"
  },
  {
    "commodity": "Coconut (Commercial)",
    "aliases": [
      "coconut commercial",
      "raw nuts mill"
    ],
    "variety": "1000 Dehusked Commercial Nuts",
    "grade": "FAQ",
    "minBase": 2800,
    "maxBase": 4200,
    "modalBase": 3500,
    "category": "Commercial"
  },
  {
    "commodity": "Arecanut",
    "aliases": [
      "arecanut",
      "areca nut",
      "supari",
      "adike",
      "vakka"
    ],
    "variety": "Chali / Rashi Boiled Grade",
    "grade": "FAQ",
    "minBase": 38000,
    "maxBase": 52000,
    "modalBase": 45000,
    "category": "Commercial"
  },
  {
    "commodity": "Cocoa",
    "aliases": [
      "cocoa",
      "cacao beans"
    ],
    "variety": "Fermented & Dried Raw Beans",
    "grade": "Grade-A",
    "minBase": 45000,
    "maxBase": 68000,
    "modalBase": 56500,
    "category": "Commercial"
  },
  {
    "commodity": "Oil Palm (Commercial)",
    "aliases": [
      "oil palm commercial"
    ],
    "variety": "Mill Grade Fruit Bunches",
    "grade": "FAQ",
    "minBase": 1250,
    "maxBase": 1750,
    "modalBase": 1500,
    "category": "Commercial"
  },
  {
    "commodity": "Cashew",
    "aliases": [
      "cashew",
      "cashewnut",
      "kaju",
      "raw cashew"
    ],
    "variety": "Raw In-Shell Whole 180-200 Count",
    "grade": "FAQ",
    "minBase": 9500,
    "maxBase": 13500,
    "modalBase": 11500,
    "category": "Commercial"
  },
  {
    "commodity": "Betel Nut",
    "aliases": [
      "betel nut",
      "tamul",
      "supari raw"
    ],
    "variety": "Mangalore Tender Red / Chali",
    "grade": "FAQ",
    "minBase": 39000,
    "maxBase": 54000,
    "modalBase": 46500,
    "category": "Commercial"
  },
  {
    "commodity": "Black Tea",
    "aliases": [
      "black tea",
      "orthodox tea"
    ],
    "variety": "Darjeeling First Flush Whole Leaf",
    "grade": "Export Grade",
    "minBase": 28000,
    "maxBase": 55000,
    "modalBase": 41500,
    "category": "Commercial"
  },
  {
    "commodity": "Green Tea",
    "aliases": [
      "green tea",
      "unfermented tea"
    ],
    "variety": "Kangra / Nilgiri Steamed Green",
    "grade": "Grade-A",
    "minBase": 22000,
    "maxBase": 36000,
    "modalBase": 29000,
    "category": "Commercial"
  },
  {
    "commodity": "Coffee Arabica",
    "aliases": [
      "coffee arabica",
      "arabica parchment"
    ],
    "variety": "Chikmagalur Plantation AA",
    "grade": "Export Grade",
    "minBase": 38000,
    "maxBase": 52000,
    "modalBase": 45000,
    "category": "Commercial"
  },
  {
    "commodity": "Coffee Robusta",
    "aliases": [
      "coffee robusta",
      "robusta cherry"
    ],
    "variety": "Wayanad Cleaned Cherry Bold",
    "grade": "FAQ",
    "minBase": 26000,
    "maxBase": 36000,
    "modalBase": 31000,
    "category": "Commercial"
  },
  {
    "commodity": "Lemongrass",
    "aliases": [
      "lemongrass",
      "lemon grass herb"
    ],
    "variety": "Krishna Fresh Herb / Distillation Stalks",
    "grade": "FAQ",
    "minBase": 1500,
    "maxBase": 2400,
    "modalBase": 1950,
    "category": "Commercial"
  },
  {
    "commodity": "Citronella",
    "aliases": [
      "citronella",
      "citronella grass"
    ],
    "variety": "Java Type Herb Stems",
    "grade": "FAQ",
    "minBase": 1400,
    "maxBase": 2200,
    "modalBase": 1800,
    "category": "Commercial"
  },
  {
    "commodity": "Palmarosa",
    "aliases": [
      "palmarosa",
      "rosha grass"
    ],
    "variety": "Motia Fresh Flowering Herb",
    "grade": "FAQ",
    "minBase": 1800,
    "maxBase": 2800,
    "modalBase": 2300,
    "category": "Commercial"
  },
  {
    "commodity": "Vetiver",
    "aliases": [
      "vetiver",
      "khus roots",
      "vattiveru"
    ],
    "variety": "Cleaned Aromatic Dried Roots",
    "grade": "Grade-A",
    "minBase": 12000,
    "maxBase": 18500,
    "modalBase": 15250,
    "category": "Commercial"
  },
  {
    "commodity": "Patchouli",
    "aliases": [
      "patchouli",
      "pacholi"
    ],
    "variety": "Dried Shade Cured Leaves",
    "grade": "Grade-A",
    "minBase": 18000,
    "maxBase": 28000,
    "modalBase": 23000,
    "category": "Commercial"
  },
  {
    "commodity": "Geranium",
    "aliases": [
      "geranium",
      "rose geranium"
    ],
    "variety": "Bourbon Type Herb Tips",
    "grade": "Grade-A",
    "minBase": 2200,
    "maxBase": 3500,
    "modalBase": 2850,
    "category": "Commercial"
  },
  {
    "commodity": "Mint (Commercial Herb)",
    "aliases": [
      "mentha",
      "shivalik mint"
    ],
    "variety": "Mentha Arvensis Fresh Field Herb",
    "grade": "FAQ",
    "minBase": 1800,
    "maxBase": 2700,
    "modalBase": 2250,
    "category": "Commercial"
  },
  {
    "commodity": "Rose (Aromatic Attar)",
    "aliases": [
      "rose attar",
      "damask rose"
    ],
    "variety": "Noorjahan Damask Fragrant Petals",
    "grade": "Grade-A",
    "minBase": 8000,
    "maxBase": 14000,
    "modalBase": 11000,
    "category": "Commercial"
  },
  {
    "commodity": "Jasmine (Industrial)",
    "aliases": [
      "jasmine oil",
      "sambac industrial"
    ],
    "variety": "Jasminum Grandiflorum Button Buds",
    "grade": "Grade-A",
    "minBase": 15000,
    "maxBase": 26000,
    "modalBase": 20500,
    "category": "Commercial"
  },
  {
    "commodity": "Tobacco",
    "aliases": [
      "tobacco",
      "tambaku",
      "pogaku",
      "pugaiyilai"
    ],
    "variety": "FCV Virginia Flue Cured Grade-1",
    "grade": "FAQ",
    "minBase": 18000,
    "maxBase": 26000,
    "modalBase": 22000,
    "category": "Commercial"
  },
  {
    "commodity": "Indigo",
    "aliases": [
      "indigo",
      "neel leaf"
    ],
    "variety": "Natural Indigo Tinctoria Leaves",
    "grade": "FAQ",
    "minBase": 3500,
    "maxBase": 5500,
    "modalBase": 4500,
    "category": "Commercial"
  },
  {
    "commodity": "Guar",
    "aliases": [
      "guar commercial",
      "guar gum seed",
      "gwar seed"
    ],
    "variety": "Fast Hydrating Guar Split Seed",
    "grade": "FAQ",
    "minBase": 5100,
    "maxBase": 6400,
    "modalBase": 5750,
    "category": "Commercial"
  },
  {
    "commodity": "Chicory",
    "aliases": [
      "chicory",
      "kasni root"
    ],
    "variety": "Roasted / Dried Root Cubes",
    "grade": "FAQ",
    "minBase": 4200,
    "maxBase": 6000,
    "modalBase": 5100,
    "category": "Commercial"
  },
  {
    "commodity": "Hops",
    "aliases": [
      "hops",
      "hops cones"
    ],
    "variety": "Brewing Aroma Green Cones",
    "grade": "Grade-A",
    "minBase": 45000,
    "maxBase": 75000,
    "modalBase": 60000,
    "category": "Commercial"
  },
  {
    "commodity": "Bamboo",
    "aliases": [
      "bamboo",
      "veduru",
      "bans"
    ],
    "variety": "Tulda / Balcooa Clean Poles (100 pcs)",
    "grade": "FAQ",
    "minBase": 12000,
    "maxBase": 18000,
    "modalBase": 15000,
    "category": "Commercial"
  },
  {
    "commodity": "Aloe Vera",
    "aliases": [
      "aloe vera",
      "ghritkumari",
      "kalabanda"
    ],
    "variety": "Barbadensis Miller Thick Leaves",
    "grade": "FAQ",
    "minBase": 600,
    "maxBase": 1100,
    "modalBase": 850,
    "category": "Commercial"
  },
  {
    "commodity": "Ashwagandha",
    "aliases": [
      "ashwagandha",
      "indian ginseng",
      "asgandh"
    ],
    "variety": "Nagori Grade-A Dry Roots",
    "grade": "Grade-A",
    "minBase": 28000,
    "maxBase": 42000,
    "modalBase": 35000,
    "category": "Commercial"
  },
  {
    "commodity": "Senna",
    "aliases": [
      "senna",
      "sanay",
      "sonamukhi"
    ],
    "variety": "Tinnevelly Prime Leaves & Pods",
    "grade": "FAQ",
    "minBase": 8500,
    "maxBase": 13000,
    "modalBase": 10750,
    "category": "Commercial"
  },
  {
    "commodity": "Isabgol",
    "aliases": [
      "isabgol",
      "psyllium husk",
      "ghoda jeera"
    ],
    "variety": "Gujarat Grade-1 Cleaned Seeds",
    "grade": "FAQ",
    "minBase": 14000,
    "maxBase": 21000,
    "modalBase": 17500,
    "category": "Commercial"
  },
  {
    "commodity": "Safed Musli",
    "aliases": [
      "safed musli",
      "swarna musli"
    ],
    "variety": "Peeled Sun Dried Tubers",
    "grade": "Grade-A",
    "minBase": 95000,
    "maxBase": 150000,
    "modalBase": 122500,
    "category": "Commercial"
  },
  {
    "commodity": "Shatavari",
    "aliases": [
      "shatavari",
      "satavar",
      "pillipichara"
    ],
    "variety": "Yellow Peeled Dry Roots",
    "grade": "FAQ",
    "minBase": 22000,
    "maxBase": 34000,
    "modalBase": 28000,
    "category": "Commercial"
  },
  {
    "commodity": "Kalmegh",
    "aliases": [
      "kalmegh",
      "kirayat",
      "andrographis"
    ],
    "variety": "Green Chiretta Whole Herb",
    "grade": "FAQ",
    "minBase": 4500,
    "maxBase": 7000,
    "modalBase": 5750,
    "category": "Commercial"
  },
  {
    "commodity": "Coleus",
    "aliases": [
      "coleus",
      "makandi root"
    ],
    "variety": "Forskolin Rich Dried Roots",
    "grade": "FAQ",
    "minBase": 11000,
    "maxBase": 16500,
    "modalBase": 13750,
    "category": "Commercial"
  },
  {
    "commodity": "Opium Poppy (Regulated)",
    "aliases": [
      "opium poppy",
      "khaskhas doda"
    ],
    "variety": "Government Licensed CPS Unlanced Straw",
    "grade": "Regulated",
    "minBase": 28000,
    "maxBase": 42000,
    "modalBase": 35000,
    "category": "Commercial"
  },
  {
    "commodity": "Sandalwood",
    "aliases": [
      "sandalwood",
      "chandan",
      "chandanam"
    ],
    "variety": "Red / White Graded Heartwood Chips",
    "grade": "Export Grade",
    "minBase": 650000,
    "maxBase": 1200000,
    "modalBase": 925000,
    "category": "Commercial"
  },
  {
    "commodity": "Rose (Flower)",
    "aliases": [
      "rose flower",
      "gulab phool",
      "roja poo"
    ],
    "variety": "Dutch Greenhouse Stems / Desi Loose",
    "grade": "Grade-A",
    "minBase": 12000,
    "maxBase": 22000,
    "modalBase": 17000,
    "category": "Additional"
  },
  {
    "commodity": "Jasmine (Flower)",
    "aliases": [
      "jasmine flower",
      "mallige",
      "chameli",
      "malli poo"
    ],
    "variety": "Madurai Gundu Malli Fresh Buds",
    "grade": "Grade-A",
    "minBase": 25000,
    "maxBase": 45000,
    "modalBase": 35000,
    "category": "Additional"
  },
  {
    "commodity": "Marigold",
    "aliases": [
      "marigold",
      "genda",
      "banti puvvu",
      "samandi"
    ],
    "variety": "African Orange / Yellow Loose Flower",
    "grade": "FAQ",
    "minBase": 2500,
    "maxBase": 5500,
    "modalBase": 4000,
    "category": "Additional"
  },
  {
    "commodity": "Chrysanthemum",
    "aliases": [
      "chrysanthemum",
      "sevanti",
      "chamanthi"
    ],
    "variety": "Yellow / White Button Loose",
    "grade": "FAQ",
    "minBase": 6000,
    "maxBase": 11000,
    "modalBase": 8500,
    "category": "Additional"
  },
  {
    "commodity": "Tuberose",
    "aliases": [
      "tuberose",
      "rajnigandha",
      "nila sampangi"
    ],
    "variety": "Single / Double Scented Spikes",
    "grade": "FAQ",
    "minBase": 8000,
    "maxBase": 15000,
    "modalBase": 11500,
    "category": "Additional"
  },
  {
    "commodity": "Lotus",
    "aliases": [
      "lotus flower",
      "kamal phool",
      "tamara puvvu"
    ],
    "variety": "Pink Sacrificial Grade (100 blooms)",
    "grade": "Grade-A",
    "minBase": 1500,
    "maxBase": 2800,
    "modalBase": 2150,
    "category": "Additional"
  },
  {
    "commodity": "Hibiscus",
    "aliases": [
      "hibiscus",
      "gurhal",
      "mandara puvvu"
    ],
    "variety": "Fresh Red Puja Flowers (1000 pcs)",
    "grade": "FAQ",
    "minBase": 1800,
    "maxBase": 3200,
    "modalBase": 2500,
    "category": "Additional"
  },
  {
    "commodity": "Crossandra",
    "aliases": [
      "crossandra",
      "kanakambaram",
      "aboli"
    ],
    "variety": "Firecracker Bright Orange Flower",
    "grade": "Grade-A",
    "minBase": 35000,
    "maxBase": 60000,
    "modalBase": 48000,
    "category": "Additional"
  },
  {
    "commodity": "Gerbera",
    "aliases": [
      "gerbera",
      "gerbera cut flower"
    ],
    "variety": "Greenhouse Cut Stems (100 stems)",
    "grade": "Grade-A",
    "minBase": 1400,
    "maxBase": 2400,
    "modalBase": 1900,
    "category": "Additional"
  },
  {
    "commodity": "Carnation",
    "aliases": [
      "carnation",
      "carnation cut flower"
    ],
    "variety": "Standard Long Stemmed (100 stems)",
    "grade": "Grade-A",
    "minBase": 1800,
    "maxBase": 3000,
    "modalBase": 2400,
    "category": "Additional"
  },
  {
    "commodity": "Gladiolus",
    "aliases": [
      "gladiolus",
      "sword lily"
    ],
    "variety": "Multi-Color Spikes (100 spikes)",
    "grade": "Grade-A",
    "minBase": 1600,
    "maxBase": 2800,
    "modalBase": 2200,
    "category": "Additional"
  },
  {
    "commodity": "Sunflower (Cut Flower)",
    "aliases": [
      "sunflower cut flower"
    ],
    "variety": "Ornamental Golden Sun (100 stems)",
    "grade": "Grade-A",
    "minBase": 1200,
    "maxBase": 2200,
    "modalBase": 1700,
    "category": "Additional"
  },
  {
    "commodity": "Lily",
    "aliases": [
      "lily",
      "asiatic lily",
      "oriental lily"
    ],
    "variety": "Asiatic Premium Buds (50 stems)",
    "grade": "Grade-A",
    "minBase": 2500,
    "maxBase": 4500,
    "modalBase": 3500,
    "category": "Additional"
  },
  {
    "commodity": "Orchid",
    "aliases": [
      "orchid",
      "dendrobium orchid"
    ],
    "variety": "Dendrobium Purple Stems (50 stems)",
    "grade": "Grade-A",
    "minBase": 2200,
    "maxBase": 3800,
    "modalBase": 3000,
    "category": "Additional"
  },
  {
    "commodity": "Dahlia",
    "aliases": [
      "dahlia",
      "dahlia flower"
    ],
    "variety": "Giant Decorative Multi-Color",
    "grade": "FAQ",
    "minBase": 4000,
    "maxBase": 7000,
    "modalBase": 5500,
    "category": "Additional"
  },
  {
    "commodity": "Aster",
    "aliases": [
      "aster",
      "kamini flower"
    ],
    "variety": "Kamini Purple / Pink Bundles",
    "grade": "FAQ",
    "minBase": 3500,
    "maxBase": 6500,
    "modalBase": 5000,
    "category": "Additional"
  },
  {
    "commodity": "Milk",
    "aliases": [
      "milk",
      "doodh",
      "paalu",
      "paal",
      "haalu"
    ],
    "variety": "Fresh Dairy Raw (Cow 4% / Buffalo 6% Fat)",
    "grade": "Grade-A",
    "minBase": 4200,
    "maxBase": 5800,
    "modalBase": 5000,
    "category": "Additional"
  },
  {
    "commodity": "Curd",
    "aliases": [
      "curd",
      "dahi",
      "perugu",
      "thayir",
      "mosaru"
    ],
    "variety": "Fresh Probiotic Set Curd",
    "grade": "FAQ",
    "minBase": 5500,
    "maxBase": 7500,
    "modalBase": 6500,
    "category": "Additional"
  },
  {
    "commodity": "Ghee",
    "aliases": [
      "ghee",
      "desi ghee",
      "neyyi",
      "nei",
      "tuppa"
    ],
    "variety": "Bilona Desi Cow Cultured Ghee",
    "grade": "Grade-A",
    "minBase": 55000,
    "maxBase": 85000,
    "modalBase": 70000,
    "category": "Additional"
  },
  {
    "commodity": "Butter",
    "aliases": [
      "butter",
      "makhan",
      "venna",
      "vennai",
      "benne"
    ],
    "variety": "Country Desi White Butter",
    "grade": "FAQ",
    "minBase": 38000,
    "maxBase": 54000,
    "modalBase": 46000,
    "category": "Additional"
  },
  {
    "commodity": "Paneer",
    "aliases": [
      "paneer",
      "cottage cheese"
    ],
    "variety": "Fresh Whole Milk Malai Paneer",
    "grade": "FAQ",
    "minBase": 28000,
    "maxBase": 39000,
    "modalBase": 33500,
    "category": "Additional"
  },
  {
    "commodity": "Cheese",
    "aliases": [
      "cheese",
      "cheddar cheese"
    ],
    "variety": "Processed Cheddar Blocks",
    "grade": "Grade-A",
    "minBase": 38000,
    "maxBase": 58000,
    "modalBase": 48000,
    "category": "Additional"
  },
  {
    "commodity": "Eggs",
    "aliases": [
      "eggs",
      "ande",
      "guddu",
      "muttai",
      "motte"
    ],
    "variety": "Commercial Layer Farm (1000 eggs)",
    "grade": "FAQ",
    "minBase": 4500,
    "maxBase": 6200,
    "modalBase": 5350,
    "category": "Additional"
  },
  {
    "commodity": "Honey",
    "aliases": [
      "honey",
      "madhu",
      "thene",
      "thean",
      "jena thutta"
    ],
    "variety": "Raw Forest Multiflora Unpasteurized",
    "grade": "Grade-A",
    "minBase": 28000,
    "maxBase": 44000,
    "modalBase": 36000,
    "category": "Additional"
  },
  {
    "commodity": "Beeswax",
    "aliases": [
      "beeswax",
      "natural beeswax"
    ],
    "variety": "Pure Filtered Yellow Honeycomb Wax",
    "grade": "Grade-A",
    "minBase": 35000,
    "maxBase": 52000,
    "modalBase": 43500,
    "category": "Additional"
  },
  {
    "commodity": "Wool",
    "aliases": [
      "wool",
      "oon",
      "raw wool"
    ],
    "variety": "Deccani Coarse Raw Fleece Carpet Grade",
    "grade": "FAQ",
    "minBase": 6500,
    "maxBase": 11000,
    "modalBase": 8750,
    "category": "Additional"
  },
  {
    "commodity": "Silk Cocoons",
    "aliases": [
      "silk cocoons",
      "mulberry cocoons",
      "pattu"
    ],
    "variety": "Bivoltine White Mulberry Fresh",
    "grade": "Grade-A",
    "minBase": 42000,
    "maxBase": 62000,
    "modalBase": 52000,
    "category": "Additional"
  },
  {
    "commodity": "Rohu Fish",
    "aliases": [
      "rohu",
      "rohu fish",
      "rohu carp",
      "labeo rohita",
      "chepa",
      "rohi",
      "rou",
      "rohu chepa"
    ],
    "variety": "Freshwater Major Indian Carp (1.5 - 2.5 kg)",
    "grade": "FAQ",
    "minBase": 13000,
    "maxBase": 18500,
    "modalBase": 15500,
    "category": "Additional"
  },
  {
    "commodity": "Katla Fish",
    "aliases": [
      "katla",
      "catla",
      "katla fish",
      "catla carp",
      "bhakur",
      "bocha",
      "botche",
      "katla chepa"
    ],
    "variety": "Freshwater Major Indian Carp (2.0 - 4.0 kg Plump)",
    "grade": "Grade-A",
    "minBase": 15000,
    "maxBase": 21000,
    "modalBase": 17500,
    "category": "Additional"
  },
  {
    "commodity": "Mrigal Carp",
    "aliases": [
      "mrigal",
      "mrigal carp",
      "mrigal fish",
      "mirgali",
      "yerra mose",
      "nain"
    ],
    "variety": "Freshwater Major Indian Carp (1.0 - 2.0 kg Table Size)",
    "grade": "FAQ",
    "minBase": 12000,
    "maxBase": 16500,
    "modalBase": 14000,
    "category": "Additional"
  },
  {
    "commodity": "Grass Carp",
    "aliases": [
      "grass carp",
      "gaddi chepa",
      "grass carps",
      "white amur"
    ],
    "variety": "Pond Reared Grass Carp (2.0 - 3.5 kg Size)",
    "grade": "FAQ",
    "minBase": 13000,
    "maxBase": 17500,
    "modalBase": 15000,
    "category": "Additional"
  },
  {
    "commodity": "Common Carp",
    "aliases": [
      "common carp",
      "samanya chepa",
      "scale carp",
      "mirror carp"
    ],
    "variety": "Freshwater Common Carp (1.5 kg+ Table Size)",
    "grade": "FAQ",
    "minBase": 11000,
    "maxBase": 16000,
    "modalBase": 13500,
    "category": "Additional"
  },
  {
    "commodity": "Silver Carp",
    "aliases": [
      "silver carp",
      "vendi chepa",
      "belli meenu"
    ],
    "variety": "Freshwater Plump Silver Carp",
    "grade": "Commercial",
    "minBase": 9500,
    "maxBase": 14000,
    "modalBase": 11500,
    "category": "Additional"
  },
  {
    "commodity": "Monosex Tilapia",
    "aliases": [
      "tilapia",
      "monosex tilapia",
      "gift tilapia",
      "tilapia fish"
    ],
    "variety": "Live Farmed GIFT Tilapia (500g - 1kg)",
    "grade": "Grade-A",
    "minBase": 11000,
    "maxBase": 15500,
    "modalBase": 13000,
    "category": "Additional"
  },
  {
    "commodity": "Pangasius Fish",
    "aliases": [
      "pangasius",
      "basa",
      "basa fish",
      "jallu chepa",
      "pangas"
    ],
    "variety": "Commercial Pond Reared Basa (1.0 - 1.8 kg)",
    "grade": "Commercial",
    "minBase": 8500,
    "maxBase": 12500,
    "modalBase": 10500,
    "category": "Additional"
  },
  {
    "commodity": "Murrel Fish",
    "aliases": [
      "murrel",
      "korameenu",
      "koramatta",
      "snakehead",
      "viral meen",
      "shol",
      "live murrel"
    ],
    "variety": "Live Striped Snakehead Murrel (700g - 1.5kg)",
    "grade": "Premium",
    "minBase": 38000,
    "maxBase": 55000,
    "modalBase": 46000,
    "category": "Additional"
  },
  {
    "commodity": "Vannamei Shrimp",
    "aliases": [
      "vannamei",
      "shrimp",
      "vannamei shrimp",
      "whiteleg shrimp",
      "royyalu",
      "prawns"
    ],
    "variety": "Brackish Water Vannamei Shrimp (30-50 Count Export Grade)",
    "grade": "Export Grade A",
    "minBase": 36000,
    "maxBase": 52000,
    "modalBase": 43000,
    "category": "Additional"
  },
  {
    "commodity": "Black Tiger Prawn",
    "aliases": [
      "black tiger",
      "black tiger prawn",
      "tiger prawn",
      "jumbo prawn",
      "pedda royyalu"
    ],
    "variety": "Coastal Marine Jumbo Black Tiger (20 Count Head-On)",
    "grade": "Export Grade A",
    "minBase": 55000,
    "maxBase": 74000,
    "modalBase": 64000,
    "category": "Additional"
  },
  {
    "commodity": "Fish",
    "aliases": [
      "fish",
      "freshwater fish",
      "carp fish",
      "chepa",
      "meen",
      "machli",
      "rohu katla"
    ],
    "variety": "Freshwater Major Carps & Inland Table Fish",
    "grade": "FAQ",
    "minBase": 13500,
    "maxBase": 19000,
    "modalBase": 16000,
    "category": "Additional"
  },
  {
    "commodity": "Prawns",
    "aliases": [
      "prawns",
      "prawn",
      "freshwater prawn",
      "royyalu",
      "shrimp",
      "scampi",
      "jhinga"
    ],
    "variety": "Farmed Freshwater Scampi & Coastal Prawns",
    "grade": "Export Grade A",
    "minBase": 38000,
    "maxBase": 56000,
    "modalBase": 46000,
    "category": "Additional"
  },
  {
    "commodity": "Crabs",
    "aliases": [
      "crabs",
      "kekda",
      "peetha",
      "nandu",
      "mud crab"
    ],
    "variety": "Live Mud Crab Scylla Serrata",
    "grade": "Grade-A",
    "minBase": 48000,
    "maxBase": 75000,
    "modalBase": 60000,
    "category": "Additional"
  },
  {
    "commodity": "Dry Fish",
    "aliases": [
      "dry fish",
      "sukhi machli",
      "yendu chepalu",
      "karuvadu"
    ],
    "variety": "Salted Cleaned Ribbon / Bombay Duck",
    "grade": "FAQ",
    "minBase": 18000,
    "maxBase": 28000,
    "modalBase": 23000,
    "category": "Additional"
  },
  {
    "commodity": "Napier Grass",
    "aliases": [
      "napier grass",
      "super napier",
      "co-4 napier"
    ],
    "variety": "CO-4 Green Fodder Stalks",
    "grade": "FAQ",
    "minBase": 180,
    "maxBase": 280,
    "modalBase": 230,
    "category": "Additional"
  },
  {
    "commodity": "Fodder Sorghum",
    "aliases": [
      "fodder sorghum",
      "chari fodder"
    ],
    "variety": "MP Chari Multi-Cut Green Fodder",
    "grade": "FAQ",
    "minBase": 220,
    "maxBase": 340,
    "modalBase": 280,
    "category": "Additional"
  },
  {
    "commodity": "Fodder Maize",
    "aliases": [
      "fodder maize",
      "african tall maize"
    ],
    "variety": "African Tall Green Foliage",
    "grade": "FAQ",
    "minBase": 240,
    "maxBase": 360,
    "modalBase": 300,
    "category": "Additional"
  },
  {
    "commodity": "Berseem",
    "aliases": [
      "berseem",
      "egyptian clover"
    ],
    "variety": "Mescavi Winter Green Fodder",
    "grade": "FAQ",
    "minBase": 260,
    "maxBase": 400,
    "modalBase": 330,
    "category": "Additional"
  },
  {
    "commodity": "Lucerne (Alfalfa)",
    "aliases": [
      "lucerne",
      "alfalfa",
      "rajka"
    ],
    "variety": "Anand-2 High Protein Green",
    "grade": "Grade-A",
    "minBase": 380,
    "maxBase": 580,
    "modalBase": 480,
    "category": "Additional"
  },
  {
    "commodity": "Cowpea Fodder",
    "aliases": [
      "cowpea fodder",
      "lobia fodder"
    ],
    "variety": "EC-4216 High Legume Leafy Fodder",
    "grade": "FAQ",
    "minBase": 250,
    "maxBase": 380,
    "modalBase": 315,
    "category": "Additional"
  },
  {
    "commodity": "Oat Fodder",
    "aliases": [
      "oat fodder",
      "jaye fodder"
    ],
    "variety": "Kent Green Winter Fodder",
    "grade": "FAQ",
    "minBase": 280,
    "maxBase": 420,
    "modalBase": 350,
    "category": "Additional"
  },
  {
    "commodity": "Guinea Grass",
    "aliases": [
      "guinea grass",
      "green panic"
    ],
    "variety": "Hamil Perennial Cut Fodder",
    "grade": "FAQ",
    "minBase": 180,
    "maxBase": 270,
    "modalBase": 225,
    "category": "Additional"
  },
  {
    "commodity": "Stylo",
    "aliases": [
      "stylo fodder",
      "hamata stylo"
    ],
    "variety": "Stylosanthes Pasture Legume",
    "grade": "FAQ",
    "minBase": 240,
    "maxBase": 360,
    "modalBase": 300,
    "category": "Additional"
  },
  {
    "commodity": "Fodder Bajra",
    "aliases": [
      "fodder bajra",
      "giant bajra"
    ],
    "variety": "Giant Bajra High Biomass Fodder",
    "grade": "FAQ",
    "minBase": 200,
    "maxBase": 310,
    "modalBase": 255,
    "category": "Additional"
  }
];

module.exports = {
  ALL_INDIA_CROP_CATALOG,
  TOTAL_CROPS_COUNT: 370
};
