/**
 * Multilingual WhatsApp Message Templates for all 13 AgriSmart Indian Languages:
 * en, te, hi, ta, kn, ml, mr, bn, gu, pa, or, as, ur
 */

const ROLE_LABELS_BY_LANG = {
  en: {
    FARMER: 'Farmer',
    CONSUMER: 'Consumer',
    AGRI_SHOP: 'Agri Shop Partner',
    EQUIPMENT_PROVIDER: 'Equipment Provider',
    AQUACULTURE_PROVIDER: 'Aquaculture & Fisheries',
    AQUACULTURE: 'Aquaculture & Fisheries',
    SERVICE_PROVIDER: 'Technical Service Provider',
    DELIVERY_PARTNER: 'Delivery Partner'
  },
  te: {
    FARMER: 'రైతు',
    CONSUMER: 'వినియోగదారుడు',
    AGRI_SHOP: 'అగ్రి షాప్ భాగస్వామి',
    EQUIPMENT_PROVIDER: 'పరికరాల ప్రదాత',
    AQUACULTURE_PROVIDER: 'ఆక్వాకల్చర్ & మత్స్య విభాగం',
    AQUACULTURE: 'ఆక్వాకల్చర్ & మత్స్య విభాగం',
    SERVICE_PROVIDER: 'సాంకేతిక సేవా ప్రదాత',
    DELIVERY_PARTNER: 'డెలివరీ భాగస్వామి'
  },
  hi: {
    FARMER: 'किसान',
    CONSUMER: 'उपभोक्ता',
    AGRI_SHOP: 'कृषि दुकान भागीदार',
    EQUIPMENT_PROVIDER: 'उपकरण प्रदाता',
    AQUACULTURE_PROVIDER: 'मत्स्य पालन एवं एक्वाकल्चर',
    AQUACULTURE: 'मत्स्य पालन एवं एक्वाकल्चर',
    SERVICE_PROVIDER: 'तकनीकी सेवा प्रदाता',
    DELIVERY_PARTNER: 'डिलीवरी भागीदार'
  },
  ta: {
    FARMER: 'விவசாயி',
    CONSUMER: 'நுகர்வோர்',
    AGRI_SHOP: 'வேளாண் கடை கூட்டாளர்',
    EQUIPMENT_PROVIDER: 'உபகரண வழங்குநர்',
    AQUACULTURE_PROVIDER: 'மீன்வளர்ப்பு & மீன்வளம்',
    AQUACULTURE: 'மீன்வளர்ப்பு & மீன்வளம்',
    SERVICE_PROVIDER: 'தொழில்நுட்ப சேவை வழங்குநர்',
    DELIVERY_PARTNER: 'டெலிவரி கூட்டாளர்'
  },
  kn: {
    FARMER: 'ರೈತ',
    CONSUMER: 'ಗ್ರಾಹಕ',
    AGRI_SHOP: 'ಕೃಷಿ ಅಂಗಡಿ ಪಾಲುದಾರ',
    EQUIPMENT_PROVIDER: 'ಉಪಕರಣ ಪೂರೈಕೆದಾರ',
    AQUACULTURE_PROVIDER: 'ಮೀನುಗಾರಿಕೆ ಮತ್ತು ಜಲಕೃಷಿ',
    AQUACULTURE: 'ಮೀನುಗಾರಿಕೆ ಮತ್ತು ಜಲಕೃಷಿ',
    SERVICE_PROVIDER: 'ತಾಂತ್ರಿಕ ಸೇವಾ ಪೂರೈಕೆದಾರ',
    DELIVERY_PARTNER: 'ವಿತರಣಾ ಪಾಲುದಾರ'
  },
  ml: {
    FARMER: 'കർഷകൻ',
    CONSUMER: 'ഉപഭോക്താവ്',
    AGRI_SHOP: 'അഗ്രി ഷോപ്പ് പങ്കാളി',
    EQUIPMENT_PROVIDER: 'ഉപകരണ ദാതാവ്',
    AQUACULTURE_PROVIDER: 'മത്സ്യകൃഷി & അക്വാകൾച്ചർ',
    AQUACULTURE: 'മത്സ്യകൃഷി & അക്വാകൾച്ചർ',
    SERVICE_PROVIDER: 'സാങ്കേതിക സേവന ദാതാവ്',
    DELIVERY_PARTNER: 'ഡെലിവറി പങ്കാളി'
  },
  mr: {
    FARMER: 'शेतकरी',
    CONSUMER: 'ग्राहक',
    AGRI_SHOP: 'कृषी दुकान भागीदार',
    EQUIPMENT_PROVIDER: 'उपकरणे पुरवठादार',
    AQUACULTURE_PROVIDER: 'मत्स्यपालन व जलशेती',
    AQUACULTURE: 'मत्स्यपालन व जलशेती',
    SERVICE_PROVIDER: 'तांत्रिक सेवा पुरवठादार',
    DELIVERY_PARTNER: 'डिलिव्हरी भागीदार'
  },
  bn: {
    FARMER: 'কৃষক',
    CONSUMER: 'গ্রাহক',
    AGRI_SHOP: 'কৃষি দোকান অংশীদার',
    EQUIPMENT_PROVIDER: 'যন্ত্রপাতি সরবরাহকারী',
    AQUACULTURE_PROVIDER: 'মৎস্যচাষ ও অ্যাকোয়াকালচার',
    AQUACULTURE: 'মৎস্যচাষ ও অ্যাকোয়াকালচার',
    SERVICE_PROVIDER: 'প্রযুক্তিগত সেবা প্রদানকারী',
    DELIVERY_PARTNER: 'ডেলিভারি অংশীদার'
  },
  gu: {
    FARMER: 'ખેડૂત',
    CONSUMER: 'ગ્રાહક',
    AGRI_SHOP: 'કૃષિ દુકાન ભાગીદાર',
    EQUIPMENT_PROVIDER: 'સાધન પ્રદાતા',
    AQUACULTURE_PROVIDER: 'મત્સ્યપાલન અને એક્વાકલ્ચર',
    AQUACULTURE: 'મત્સ્યપાલન અને એક્વાકલ્ચર',
    SERVICE_PROVIDER: 'ટેકનિકલ સેવા પ્રદાતા',
    DELIVERY_PARTNER: 'ડિલિવરી ભાગીદાર'
  },
  pa: {
    FARMER: 'ਕਿਸਾਨ',
    CONSUMER: 'ਖਪਤਕਾਰ',
    AGRI_SHOP: 'ਖੇਤੀਬਾੜੀ ਦੁਕਾਨ ਸਾਥੀ',
    EQUIPMENT_PROVIDER: 'ਮਸ਼ੀਨਰੀ ਪ੍ਰਦਾਤਾ',
    AQUACULTURE_PROVIDER: 'ਮੱਛੀ ਪਾਲਣ ਅਤੇ ਐਕੁਆਕਲਚਰ',
    AQUACULTURE: 'ਮੱਛੀ ਪਾਲਣ ਅਤੇ ਐਕੁਆਕਲਚਰ',
    SERVICE_PROVIDER: 'ਤਕਨੀਕੀ ਸੇਵਾ ਪ੍ਰਦਾਤਾ',
    DELIVERY_PARTNER: 'ਡਿਲੀਵਰੀ ਸਾਥੀ'
  },
  or: {
    FARMER: 'ଚାଷୀ',
    CONSUMER: 'ଗ୍ରାହକ',
    AGRI_SHOP: 'କୃଷି ଦୋକାନ ଅଂଶୀଦାର',
    EQUIPMENT_PROVIDER: 'ଯନ୍ତ୍ରପାତି ପ୍ରଦାତା',
    AQUACULTURE_PROVIDER: 'ମତ୍ସ୍ୟ ଚାଷ ଓ ଆକ୍ୱାକଲଚର',
    AQUACULTURE: 'ମତ୍ସ୍ୟ ଚାଷ ଓ ଆକ୍ୱାକଲଚର',
    SERVICE_PROVIDER: 'ବୈଷୟିକ ସେବା ପ୍ରଦାତା',
    DELIVERY_PARTNER: 'ଡେଲିଭରି ଅଂଶୀଦାର'
  },
  as: {
    FARMER: 'কৃষক',
    CONSUMER: 'গ্ৰাহক',
    AGRI_SHOP: 'কৃষি দোকান অংশীদাৰ',
    EQUIPMENT_PROVIDER: 'সঁজুলি প্ৰদানকাৰী',
    AQUACULTURE_PROVIDER: 'মীনপালন আৰু জলজ পালন',
    AQUACULTURE: 'মীনপালন আৰু জলজ পালন',
    SERVICE_PROVIDER: 'কাৰিকৰী সেৱা প্ৰদানকাৰী',
    DELIVERY_PARTNER: 'ডেলিভাৰী অংশীদাৰ'
  },
  ur: {
    FARMER: 'کسان',
    CONSUMER: 'صارف',
    AGRI_SHOP: 'ایگری شاپ پارٹنر',
    EQUIPMENT_PROVIDER: 'آلات فراہم کنندہ',
    AQUACULTURE_PROVIDER: 'ماہی پروری اور ایکوا کلچر',
    AQUACULTURE: 'ماہی پروری اور ایکوا کلچر',
    SERVICE_PROVIDER: 'تکنیکی سروس فراہم کنندہ',
    DELIVERY_PARTNER: 'ڈیلیوری پارٹنر'
  }
};

const WA_TEMPLATES = {
  en: {
    welcome: 'Hi there {name}! 👋 Welcome to *AgriSmart*, your role is *{emoji} {role}*{location}.',
    districtLine: '📍 Selected District: *{district}*{statePart}',
    servicesHeader: '*Your {role} Services & WhatsApp Controls:*',
    replyTag: 'Reply: {num} or {cmd}',
    footer: 'Quick commands: *HLO* (Menu), *MANDI*, *WEATHER*, *REQUESTS*, *BOOK <details>*, *SUPPORT*.\nAll updates for *{district}* arrive here automatically.',
    mandiTitle: '📊 *Live Mandi Rates ({district})*',
    mandiEmpty: 'No arrivals reported right now for {district}. Reply *MANDI TOMATO* or *MANDI RICE*.',
    weatherTitle: '🌦️ *Live Weather — {district}*',
    weatherUnavailable: '🌦️ Weather info for *{district}* is unavailable right now.',
    temp: 'Temp',
    condition: 'Condition',
    humidity: 'Humidity',
    wind: 'Wind',
    advisory: 'Advisory',
    supportTitle: '📞 *AgriSmart District Support — {district}*',
    hotline: 'Hotline',
    officer: 'Officer',
    hours: 'Hours',
    office: 'Office',
    requestsTitle: '📋 *Your AgriSmart Requests ({count}) — {district}*',
    requestsEmpty: '📋 No requests found for *{name}* ({role}) in {district}.\nReply *BOOK <item or service>* to create one from WhatsApp!',
    reqCreated: '✅ *Request Created via WhatsApp!*\n• Request ID: *{reqId}*\n• Category: {category}\n• Details: {details}\n• District: {district}\n\nUpdates will be sent to your WhatsApp automatically.',
    reqAlertCreated: '📩 *AgriSmart Request Confirmed (#{reqId})*\nCategory: {category}\nDistrict: {district}\nStatus: *REQUESTED*\n\nReply *REQUESTS* on WhatsApp anytime.',
    reqAlertUpdate: '🔔 *AgriSmart Update (#{reqId})*\nDistrict: {district}\nStatus: *{status}*',
    jobAssigned: '🛠️ *New AgriSmart Job Assigned (#{reqId})*\nCustomer: {customer}\nDistrict: {district}\nReply *ACCEPT {reqId}* or *COMPLETE {reqId}* on WhatsApp.',
    deliveryAssigned: '🚚 *New AgriSmart Delivery Assigned (#{reqId})*\nDistrict: {district}\nReply *PICKUP {reqId}* or *DELIVER {reqId}* on WhatsApp.',
    accountStatus: '🛡️ *AgriSmart Account Status Update*\nHi {name}, your verification status for *{district}* is now *{status}*.',
    paymentAlert: '💳 *AgriSmart Payment Update (#{reqId})*\nAmount: *₹{amount}*\nMethod: {method}\nStatus: *{status}*\nRef: {ref}',
    unknownCmd: 'Hi {name} ({emoji} {role}), command "{cmd}" was not recognized.',
    unregistered: '👋 Welcome to *AgriSmart 2.0*!\nThis number ({phone}) is not registered yet.\nPlease register on AgriSmart with your mobile number, district, and language to unlock WhatsApp alerts & role controls.'
  },
  te: {
    welcome: 'హలో {name}! 👋 *AgriSmart* కు స్వాగతం, మీ పాత్ర *{emoji} {role}*{location}.',
    districtLine: '📍 ఎంచుకున్న జిల్లా: *{district}*{statePart}',
    servicesHeader: '*మీ {role} సేవలు & WhatsApp నియంత్రణలు:*',
    replyTag: 'జవాబు: {num} లేదా {cmd}',
    footer: 'త్వరిత ఆదేశాలు: *HLO* (మెనూ), *MANDI*, *WEATHER*, *REQUESTS*, *BOOK <వివరాలు>*, *SUPPORT*.\n*{district}* జిల్లా అప్‌డేట్స్ అన్నీ ఇక్కడికే వస్తాయి.',
    mandiTitle: '📊 *ప్రత్యక్ష మండి ధరలు ({district})*',
    mandiEmpty: '{district} కోసం ప్రస్తుతం మండి ధరలు లేవు. *MANDI TOMATO* లేదా *MANDI RICE* అని పంపండి.',
    weatherTitle: '🌦️ *ప్రత్యక్ష వాతావరణం — {district}*',
    weatherUnavailable: '🌦️ *{district}* వాతావరణ వివరాలు ప్రస్తుతం అందుబాటులో లేవు.',
    temp: 'ఉష్ణోగ్రత',
    condition: 'స్థితి',
    humidity: 'తేమ',
    wind: 'గాలి వేగం',
    advisory: 'వ్యవసాయ సలహా',
    supportTitle: '📞 *AgriSmart జిల్లా సహాయ కేంద్రం — {district}*',
    hotline: 'హెల్ప్‌లైన్',
    officer: 'అధికారి',
    hours: 'సమయం',
    office: 'కార్యాలయం',
    requestsTitle: '📋 *మీ AgriSmart అభ్యర్థనలు ({count}) — {district}*',
    requestsEmpty: '📋 {district} లో *{name}* ({role}) కు అభ్యర్థనలు లేవు.\nWhatsApp ద్వారా బుక్ చేయడానికి *BOOK <సేవ పేరు>* అని పంపండి!',
    reqCreated: '✅ *WhatsApp ద్వారా అభ్యర్థన నమోదైంది!*\n• ID: *{reqId}*\n• విభాగం: {category}\n• వివరాలు: {details}\n• జిల్లా: {district}\n\nప్రతి అప్‌డేట్ మీ WhatsApp కు వస్తుంది.',
    reqAlertCreated: '📩 *AgriSmart అభ్యర్థన నిర్ధారించబడింది (#{reqId})*\nవిభాగం: {category}\nజిల్లా: {district}\nస్థితి: *REQUESTED*\n\nవివరాలకు *REQUESTS* అని పంపండి.',
    reqAlertUpdate: '🔔 *AgriSmart అప్‌డేట్ (#{reqId})*\nజిల్లా: {district}\nస్థితి: *{status}*',
    jobAssigned: '🛠️ *కొత్త పని కేటాయించబడింది (#{reqId})*\nకస్టమర్: {customer}\nజిల్లా: {district}\n*ACCEPT {reqId}* లేదా *COMPLETE {reqId}* అని పంపండి.',
    deliveryAssigned: '🚚 *కొత్త డెలివరీ కేటాయించబడింది (#{reqId})*\nజిల్లా: {district}\n*PICKUP {reqId}* లేదా *DELIVER {reqId}* అని పంపండి.',
    accountStatus: '🛡️ *AgriSmart ఖాతా స్థితి అప్‌డేట్*\nహలో {name}, *{district}* జిల్లాకు మీ ఖాతా స్థితి ఇప్పుడు *{status}*.',
    paymentAlert: '💳 *AgriSmart చెల్లింపు వివరాలు (#{reqId})*\nమొత్తం: *₹{amount}*\nవిధానం: {method}\nస్థితి: *{status}*\nRef: {ref}',
    unknownCmd: 'హలో {name} ({emoji} {role}), "{cmd}" ఆదేశం అర్థం కాలేదు.',
    unregistered: '👋 *AgriSmart 2.0* కు స్వాగతం!\nఈ నంబర్ ({phone}) ఇంకా నమోదు కాలేదు.\nదయచేసి AgriSmart లో మీ మొబైల్ నంబర్, జిల్లా మరియు భాషతో నమోదు చేసుకోండి.'
  },
  hi: {
    welcome: 'नमस्ते {name}! 👋 *AgriSmart* में आपका स्वागत है, आपकी भूमिका *{emoji} {role}*{location} है।',
    districtLine: '📍 चयनित जिला: *{district}*{statePart}',
    servicesHeader: '*आपकी {role} सेवाएं और WhatsApp नियंत्रण:*',
    replyTag: 'उत्तर दें: {num} या {cmd}',
    footer: 'त्वरित कमांड: *HLO* (मेनू), *MANDI*, *WEATHER*, *REQUESTS*, *BOOK <विवरण>*, *SUPPORT*.\n*{district}* जिले के सभी अपडेट यहीं मिलेंगे।',
    mandiTitle: '📊 *लाइव मंडी भाव ({district})*',
    mandiEmpty: '{district} के लिए अभी कोई मंडी आवक उपलब्ध नहीं है। *MANDI TOMATO* या *MANDI RICE* भेजें।',
    weatherTitle: '🌦️ *लाइव मौसम — {district}*',
    weatherUnavailable: '🌦️ *{district}* का मौसम अभी उपलब्ध नहीं है।',
    temp: 'तापमान',
    condition: 'स्थिति',
    humidity: 'नमी',
    wind: 'हवा',
    advisory: 'कृषि सलाह',
    supportTitle: '📞 *AgriSmart जिला सहायता — {district}*',
    hotline: 'हेल्पलाइन',
    officer: 'अधिकारी',
    hours: 'समय',
    office: 'कार्यालय',
    requestsTitle: '📋 *आपके AgriSmart अनुरोध ({count}) — {district}*',
    requestsEmpty: '📋 {district} में *{name}* ({role}) के लिए कोई अनुरोध नहीं मिला।\nनया अनुरोध करने के लिए *BOOK <सेवा>* भेजें!',
    reqCreated: '✅ *WhatsApp से अनुरोध दर्ज हो गया!*\n• ID: *{reqId}*\n• श्रेणी: {category}\n• विवरण: {details}\n• जिला: {district}\n\nसभी अपडेट आपके WhatsApp पर भेजे जाएंगे।',
    reqAlertCreated: '📩 *AgriSmart अनुरोध की पुष्टि (#{reqId})*\nश्रेणी: {category}\nजिला: {district}\nस्थिति: *REQUESTED*\n\nस्थिति देखने के लिए *REQUESTS* भेजें।',
    reqAlertUpdate: '🔔 *AgriSmart अपडेट (#{reqId})*\nजिला: {district}\nस्थिति: *{status}*',
    jobAssigned: '🛠️ *नया कार्य सौंपा गया (#{reqId})*\nग्राहक: {customer}\nजिला: {district}\n*ACCEPT {reqId}* या *COMPLETE {reqId}* भेजें।',
    deliveryAssigned: '🚚 *नई डिलीवरी सौंपी गई (#{reqId})*\nजिला: {district}\n*PICKUP {reqId}* या *DELIVER {reqId}* भेजें।',
    accountStatus: '🛡️ *AgriSmart खाता स्थिति अपडेट*\nनमस्ते {name}, *{district}* के लिए आपकी सत्यापन स्थिति अब *{status}* है।',
    paymentAlert: '💳 *AgriSmart भुगतान अपडेट (#{reqId})*\nराशि: *₹{amount}*\nमाध्यम: {method}\nस्थिति: *{status}*\nRef: {ref}',
    unknownCmd: 'नमस्ते {name} ({emoji} {role}), "{cmd}" कमांड समझ में नहीं आया।',
    unregistered: '👋 *AgriSmart 2.0* में आपका स्वागत है!\nयह नंबर ({phone}) अभी पंजीकृत नहीं है।\nकृपया अपना मोबाइल नंबर, जिला और भाषा चुनकर पंजीकरण करें।'
  },
  ta: {
    welcome: 'வணக்கம் {name}! 👋 நீங்கள் *AgriSmart 2.0*{location} உறுப்பினர், உங்கள் பங்கு *{emoji} {role}*.',
    districtLine: '📍 தேர்ந்தெடுத்த மாவட்டம்: *{district}*{statePart}',
    servicesHeader: '*உங்கள் {role} சேவைகள் & WhatsApp கட்டுப்பாடுகள்:*',
    replyTag: 'பதில்: {num} அல்லது {cmd}',
    footer: 'விரைவு கட்டளைகள்: *HLO*, *MANDI*, *WEATHER*, *REQUESTS*, *BOOK <விவரம்>*, *SUPPORT*.\n*{district}* மாவட்ட தகவல்கள் அனைத்தும் இங்கே வரும்.',
    mandiTitle: '📊 *நேரடி மண்டி விலைகள் ({district})*',
    mandiEmpty: '{district} மாவட்டத்திற்கு தற்போது தரவு இல்லை. *MANDI TOMATO* என அனுப்பவும்.',
    weatherTitle: '🌦️ *நேரடி வானிலை — {district}*',
    weatherUnavailable: '🌦️ *{district}* வானிலை தகவல் தற்போது இல்லை.',
    temp: 'வெப்பநிலை',
    condition: 'நிலை',
    humidity: 'ஈரப்பதம்',
    wind: 'காற்று',
    advisory: 'ஆலோசனை',
    supportTitle: '📞 *AgriSmart மாவட்ட உதவி மையம் — {district}*',
    hotline: 'உதவி எண்',
    officer: 'அதிகாரி',
    hours: 'நேரம்',
    office: 'அலுவலகம்',
    requestsTitle: '📋 *உங்கள் கோரிக்கைகள் ({count}) — {district}*',
    requestsEmpty: '📋 {district} மாவட்டத்தில் *{name}* ({role}) க்கு கோரிக்கைகள் இல்லை.\nபுதிய கோரிக்கைக்கு *BOOK <விவரம்>* அனுப்பவும்!',
    reqCreated: '✅ *WhatsApp மூலம் கோரிக்கை பதிவு செய்யப்பட்டது!*\n• ID: *{reqId}*\n• வகை: {category}\n• விவரம்: {details}\n• மாவட்டம்: {district}',
    reqAlertCreated: '📩 *AgriSmart கோரிக்கை உறுதி (#{reqId})*\nவகை: {category}\nமாவட்டம்: {district}\nநிலை: *REQUESTED*',
    reqAlertUpdate: '🔔 *AgriSmart புதுப்பிப்பு (#{reqId})*\nமாவட்டம்: {district}\nநிலை: *{status}*',
    jobAssigned: '🛠️ *புதிய பணி ஒதுக்கப்பட்டது (#{reqId})*\nவாடிக்கையாளர்: {customer}\nமாவட்டம்: {district}\n*ACCEPT {reqId}* அல்லது *COMPLETE {reqId}* அனுப்பவும்.',
    deliveryAssigned: '🚚 *புதிய டெலிவரி (#{reqId})*\nமாவட்டம்: {district}\n*PICKUP {reqId}* அல்லது *DELIVER {reqId}* அனுப்பவும்.',
    accountStatus: '🛡️ *கணக்கு நிலை புதுப்பிப்பு*\nவணக்கம் {name}, *{district}* மாவட்டத்திற்கு உங்கள் நிலை *{status}*.',
    paymentAlert: '💳 *கட்டண விவரம் (#{reqId})*\nதொகை: *₹{amount}*\nமுறை: {method}\nநிலை: *{status}*\nRef: {ref}',
    unknownCmd: 'வணக்கம் {name} ({emoji} {role}), "{cmd}" கட்டளை புரியவில்லை.',
    unregistered: '👋 *AgriSmart 2.0* வரவேற்கிறது!\nஇந்த எண் ({phone}) இன்னும் பதிவு செய்யப்படவில்லை. உங்கள் மாவட்டம் மற்றும் மொழியுடன் பதிவு செய்யவும்.'
  },
  kn: {
    welcome: 'ನಮಸ್ಕಾರ {name}! 👋 ನೀವು *AgriSmart 2.0*{location} ಸದಸ್ಯರು ಮತ್ತು ನಿಮ್ಮ ಪಾತ್ರ *{emoji} {role}*.',
    districtLine: '📍 ಆಯ್ಕೆಮಾಡಿದ ಜಿಲ್ಲೆ: *{district}*{statePart}',
    servicesHeader: '*ನಿಮ್ಮ {role} ಸೇವೆಗಳು ಮತ್ತು WhatsApp ನಿಯಂತ್ರಣಗಳು:*',
    replyTag: 'ಉತ್ತರ: {num} ಅಥವಾ {cmd}',
    footer: 'ತ್ವರಿತ ಆಜ್ಞೆಗಳು: *HLO*, *MANDI*, *WEATHER*, *REQUESTS*, *BOOK <ವಿವರ>*, *SUPPORT*.\n*{district}* ಜಿಲ್ಲೆಯ ಎಲ್ಲಾ ಮಾಹಿತಿ ಇಲ್ಲಿ ಬರುತ್ತದೆ.',
    mandiTitle: '📊 *ನೇರ ಮಂಡಿ ದರಗಳು ({district})*',
    mandiEmpty: '{district} ಜಿಲ್ಲೆಗೆ ಸದ್ಯಕ್ಕೆ ದರಗಳು ಲಭ್ಯವಿಲ್ಲ.',
    weatherTitle: '🌦️ *ನೇರ ಹವಾಮಾನ — {district}*',
    weatherUnavailable: '🌦️ *{district}* ಹವಾಮಾನ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.',
    temp: 'ತಾಪಮಾನ',
    condition: 'ಸ್ಥಿತಿ',
    humidity: 'ತೇವಾಂಶ',
    wind: 'ಗಾಳಿ',
    advisory: 'ಸಲಹೆ',
    supportTitle: '📞 *AgriSmart ಜಿಲ್ಲಾ ಸಹಾಯವಾಣಿ — {district}*',
    hotline: 'ಸಹಾಯವಾಣಿ',
    officer: 'ಅಧಿಕಾರಿ',
    hours: 'ಸಮಯ',
    office: 'ಕಛೇರಿ',
    requestsTitle: '📋 *ನಿಮ್ಮ ವಿನಂತಿಗಳು ({count}) — {district}*',
    requestsEmpty: '📋 {district} ಜಿಲ್ಲೆಯಲ್ಲಿ ವಿನಂತಿಗಳು ಕಂಡುಬಂದಿಲ್ಲ. *BOOK <ವಿವರ>* ಕಳುಹಿಸಿ.',
    reqCreated: '✅ *WhatsApp ಮೂಲಕ ವಿನಂತಿ ನೋಂದಾಯಿಸಲಾಗಿದೆ!*\n• ID: *{reqId}*\n• ಜಿಲ್ಲೆ: {district}\n• ವಿವರ: {details}',
    reqAlertCreated: '📩 *AgriSmart ವಿನಂತಿ ದೃಢೀಕೃತ (#{reqId})*\nಜಿಲ್ಲೆ: {district}\nಸ್ಥಿತಿ: *REQUESTED*',
    reqAlertUpdate: '🔔 *AgriSmart ನವೀಕರಣ (#{reqId})*\nಜಿಲ್ಲೆ: {district}\nಸ್ಥಿತಿ: *{status}*',
    jobAssigned: '🛠️ *ಹೊಸ ಕೆಲಸ ನಿಯೋಜಿಸಲಾಗಿದೆ (#{reqId})*\nಜಿಲ್ಲೆ: {district}\n*ACCEPT {reqId}* ಕಳುಹಿಸಿ.',
    deliveryAssigned: '🚚 *ಹೊಸ ವಿತರಣೆ (#{reqId})*\nಜಿಲ್ಲೆ: {district}\n*PICKUP {reqId}* ಅಥವಾ *DELIVER {reqId}* ಕಳುಹಿಸಿ.',
    accountStatus: '🛡️ *ಖಾತೆ ಸ್ಥಿತಿ ನವೀಕರಣ*\nನಮಸ್ಕಾರ {name}, *{district}* ಖಾತೆ ಸ್ಥಿತಿ: *{status}*.',
    paymentAlert: '💳 *ಪಾವತಿ ಮಾಹಿತಿ (#{reqId})*\nಮೊತ್ತ: *₹{amount}*\nಸ್ಥಿತಿ: *{status}*',
    unknownCmd: 'ನಮಸ್ಕಾರ {name}, "{cmd}" ಆಜ್ಞೆ ಗುರುತಿಸಲಾಗಲಿಲ್ಲ.',
    unregistered: '👋 *AgriSmart 2.0* ಗೆ ಸ್ವಾಗತ! ಈ ಸಂಖ್ಯೆ ({phone}) ನೋಂದಣಿಯಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು ನೋಂದಣಿ ಮಾಡಿ.'
  },
  ml: {
    welcome: 'നമസ്കാരം {name}! 👋 നിങ്ങൾ *AgriSmart 2.0*{location} അംഗമാണ്, നിങ്ങളുടെ റോൾ *{emoji} {role}*.',
    districtLine: '📍 തിരഞ്ഞെടുത്ത ജില്ല: *{district}*{statePart}',
    servicesHeader: '*നിങ്ങളുടെ {role} സേവനങ്ങളും WhatsApp നിയന്ത്രണങ്ങളും:*',
    replyTag: 'മറുപടി: {num} അല്ലെങ്കിൽ {cmd}',
    footer: 'കമാൻഡുകൾ: *HLO*, *MANDI*, *WEATHER*, *REQUESTS*, *BOOK <വിവരം>*, *SUPPORT*.\n*{district}* ജില്ലയിലെ അപ്ഡേറ്റുകൾ ഇവിടെ ലഭിക്കും.',
    mandiTitle: '📊 *തത്സമയ മണ്ടി നിരക്കുകൾ ({district})*',
    mandiEmpty: '{district} ജില്ലയിൽ നിലവിൽ വിവരങ്ങളില്ല.',
    weatherTitle: '🌦️ *തത്സമയ കാലാവസ്ഥ — {district}*',
    weatherUnavailable: '🌦️ *{district}* കാലാവസ്ഥ ലഭ്യമല്ല.',
    temp: 'താപനില',
    condition: 'അവസ്ഥ',
    humidity: 'ഈർപ്പം',
    wind: 'കാറ്റ്',
    advisory: 'നിർദ്ദേശം',
    supportTitle: '📞 *AgriSmart ജില്ലാ സഹായ കേന്ദ്രം — {district}*',
    hotline: 'ഹെൽപ്പ്‌ലൈൻ',
    officer: 'ഉദ്യോഗസ്ഥൻ',
    hours: 'സമയം',
    office: 'ഓഫീസ്',
    requestsTitle: '📋 *നിങ്ങളുടെ അഭ്യർത്ഥനകൾ ({count}) — {district}*',
    requestsEmpty: '📋 {district} ജില്ലയിൽ അഭ്യർത്ഥനകളൊന്നുമില്ല. *BOOK <വിവരം>* അയയ്ക്കുക.',
    reqCreated: '✅ *WhatsApp വഴി ബുക്ക് ചെയ്തു!*\n• ID: *{reqId}*\n• ജില്ല: {district}',
    reqAlertCreated: '📩 *അഭ്യർത്ഥന സ്ഥിരീകരിച്ചു (#{reqId})*\nജില്ല: {district}\nനില: *REQUESTED*',
    reqAlertUpdate: '🔔 *AgriSmart അപ്‌ഡേറ്റ് (#{reqId})*\nജില്ല: {district}\nനില: *{status}*',
    jobAssigned: '🛠️ *പുതിയ ജോലി (#{reqId})*\n*ACCEPT {reqId}* അയയ്ക്കുക.',
    deliveryAssigned: '🚚 *പുതിയ ഡെലിവറി (#{reqId})*\n*PICKUP {reqId}* / *DELIVER {reqId}* അയയ്ക്കുക.',
    accountStatus: '🛡️ *അക്കൗണ്ട് നില*: *{status}* ({district}).',
    paymentAlert: '💳 *പേയ്‌മെന്റ് (#{reqId})*: *₹{amount}* — *{status}*',
    unknownCmd: 'നമസ്കാരം {name}, "{cmd}" കമാൻഡ് മനസ്സിലായില്ല.',
    unregistered: '👋 *AgriSmart 2.0* സ്വാഗതം! ഈ നമ്പർ ({phone}) രജിസ്റ്റർ ചെയ്തിട്ടില്ല.'
  },
  mr: {
    welcome: 'नमस्कार {name}! 👋 तुम्ही *AgriSmart 2.0*{location} चे सदस्य आहात आणि तुमची भूमिका *{emoji} {role}* आहे.',
    districtLine: '📍 निवडलेला जिल्हा: *{district}*{statePart}',
    servicesHeader: '*तुमच्या {role} सेवा आणि WhatsApp नियंत्रणे:*',
    replyTag: 'उत्तर द्या: {num} किंवा {cmd}',
    footer: 'कमांड्स: *HLO*, *MANDI*, *WEATHER*, *REQUESTS*, *BOOK <तपशील>*, *SUPPORT*.\n*{district}* जिल्ह्याचे सर्व अपडेट्स इथे मिळतील.',
    mandiTitle: '📊 *थेट बाजारभाव ({district})*',
    mandiEmpty: '{district} साठी सध्या दर उपलब्ध नाहीत.',
    weatherTitle: '🌦️ *थेट हवामान — {district}*',
    weatherUnavailable: '🌦️ *{district}* हवामान माहिती उपलब्ध नाही.',
    temp: 'तापमान',
    condition: 'स्थिती',
    humidity: 'आर्द्रता',
    wind: 'वारा',
    advisory: 'सल्ला',
    supportTitle: '📞 *AgriSmart जिल्हा मदत — {district}*',
    hotline: 'हेल्पलाइन',
    officer: 'अधिकारी',
    hours: 'वेळ',
    office: 'कार्यालय',
    requestsTitle: '📋 *तुमच्या विनंत्या ({count}) — {district}*',
    requestsEmpty: '📋 {district} मध्ये विनंत्या नाहीत. *BOOK <तपशील>* पाठवा.',
    reqCreated: '✅ *WhatsApp द्वारे विनंती नोंदवली!*\n• ID: *{reqId}*\n• जिल्हा: {district}',
    reqAlertCreated: '📩 *विनंती निश्चित (#{reqId})*\nजिल्हा: {district}\nस्थिती: *REQUESTED*',
    reqAlertUpdate: '🔔 *AgriSmart अपडेट (#{reqId})*\nजिल्हा: {district}\nस्थिती: *{status}*',
    jobAssigned: '🛠️ *नवीन काम (#{reqId})*\n*ACCEPT {reqId}* पाठवा.',
    deliveryAssigned: '🚚 *नवीन डिलिव्हरी (#{reqId})*\n*PICKUP {reqId}* / *DELIVER {reqId}* पाठवा.',
    accountStatus: '🛡️ *खाते स्थिती*: *{status}* ({district}).',
    paymentAlert: '💳 *पेमेंट (#{reqId})*: *₹{amount}* — *{status}*',
    unknownCmd: 'नमस्कार {name}, "{cmd}" कमांड समजला नाही.',
    unregistered: '👋 *AgriSmart 2.0* मध्ये स्वागत आहे! हा नंबर ({phone}) नोंदणीकृत नाही.'
  },
  bn: {
    welcome: 'নমস্কার {name}! 👋 আপনি *AgriSmart 2.0*{location}-এর সদস্য এবং আপনার ভূমিকা *{emoji} {role}*।',
    districtLine: '📍 নির্বাচিত জেলা: *{district}*{statePart}',
    servicesHeader: '*আপনার {role} পরিষেবা ও WhatsApp নিয়ন্ত্রণ:*',
    replyTag: 'উত্তর দিন: {num} অথবা {cmd}',
    footer: 'কমান্ড: *HLO*, *MANDI*, *WEATHER*, *REQUESTS*, *BOOK <বিবরণ>*, *SUPPORT*.\n*{district}* জেলার সব আপডেট এখানে পাবেন।',
    mandiTitle: '📊 *লাইভ মান্ডি দর ({district})*',
    mandiEmpty: '{district} জেলার জন্য এখন কোনো দর পাওয়া যায়নি।',
    weatherTitle: '🌦️ *লাইভ আবহাওয়া — {district}*',
    weatherUnavailable: '🌦️ *{district}* আবহাওয়া তথ্য এখন উপলব্ধ নয়।',
    temp: 'তাপমাত্রা',
    condition: 'অবস্থা',
    humidity: 'আর্দ্রতা',
    wind: 'বাতাস',
    advisory: 'পরামর্শ',
    supportTitle: '📞 *AgriSmart জেলা সহায়তা — {district}*',
    hotline: 'হেল্পলাইন',
    officer: 'কর্মকর্তা',
    hours: 'সময়',
    office: 'অফিস',
    requestsTitle: '📋 *আপনার অনুরোধসমূহ ({count}) — {district}*',
    requestsEmpty: '📋 {district} জেলায় কোনো অনুরোধ নেই। *BOOK <বিবরণ>* পাঠান।',
    reqCreated: '✅ *WhatsApp-এ অনুরোধ তৈরি হয়েছে!*\n• ID: *{reqId}*\n• জেলা: {district}',
    reqAlertCreated: '📩 *অনুরোধ নিশ্চিত (#{reqId})*\nজেলা: {district}\nঅবস্থা: *REQUESTED*',
    reqAlertUpdate: '🔔 *AgriSmart আপডেট (#{reqId})*\nজেলা: {district}\nঅবস্থা: *{status}*',
    jobAssigned: '🛠️ *নতুন কাজ নির্ধারিত (#{reqId})*\n*ACCEPT {reqId}* পাঠান।',
    deliveryAssigned: '🚚 *নতুন ডেলিভারি (#{reqId})*\n*PICKUP {reqId}* / *DELIVER {reqId}* পাঠান।',
    accountStatus: '🛡️ *অ্যাকাউন্ট অবস্থা*: *{status}* ({district}).',
    paymentAlert: '💳 *পেমেন্ট আপডেট (#{reqId})*: *₹{amount}* — *{status}*',
    unknownCmd: 'নমস্কার {name}, "{cmd}" কমান্ড বোঝা যায়নি।',
    unregistered: '👋 *AgriSmart 2.0*-তে স্বাগতম! এই নম্বর ({phone}) এখনও নিবন্ধিত নয়।'
  },
  gu: {
    welcome: 'નમસ્તે {name}! 👋 તમે *AgriSmart 2.0*{location} ના સભ્ય છો અને તમારી ભૂમિકા *{emoji} {role}* છે.',
    districtLine: '📍 પસંદ કરેલ જિલ્લો: *{district}*{statePart}',
    servicesHeader: '*તમારી {role} સેવાઓ અને WhatsApp નિયંત્રણો:*',
    replyTag: 'જવાબ: {num} અથવા {cmd}',
    footer: 'કમાન્ડ: *HLO*, *MANDI*, *WEATHER*, *REQUESTS*, *BOOK <વિગત>*, *SUPPORT*.\n*{district}* જિલ્લાના બધા અપડેટ અહીં આવશે.',
    mandiTitle: '📊 *લાઇવ મંડી ભાવ ({district})*',
    mandiEmpty: '{district} માટે હાલમાં કોઈ ભાવ ઉપલબ્ધ નથી.',
    weatherTitle: '🌦️ *લાઇવ હવામાન — {district}*',
    weatherUnavailable: '🌦️ *{district}* હવામાન માહિતી ઉપલબ્ધ નથી.',
    temp: 'તાપમાન',
    condition: 'સ્થિતિ',
    humidity: 'ભેજ',
    wind: 'પવન',
    advisory: 'સલાહ',
    supportTitle: '📞 *AgriSmart જિલ્લા સહાય — {district}*',
    hotline: 'હેલ્પલાઇન',
    officer: 'અધિકારી',
    hours: 'સમય',
    office: 'કચેરી',
    requestsTitle: '📋 *તમારી વિનંતીઓ ({count}) — {district}*',
    requestsEmpty: '📋 {district} માં કોઈ વિનંતી નથી. *BOOK <વિગત>* મોકલો.',
    reqCreated: '✅ *WhatsApp થી વિનંતી નોંધાઈ!*\n• ID: *{reqId}*\n• જિલ્લો: {district}',
    reqAlertCreated: '📩 *વિનંતી કન્ફર્મ (#{reqId})*\nજિલ્લો: {district}\nસ્થિતિ: *REQUESTED*',
    reqAlertUpdate: '🔔 *AgriSmart અપડેટ (#{reqId})*\nજિલ્લો: {district}\nસ્થિતિ: *{status}*',
    jobAssigned: '🛠️ *નવું કામ સોંપાયું (#{reqId})*\n*ACCEPT {reqId}* મોકલો.',
    deliveryAssigned: '🚚 *નવી ડિલિવરી (#{reqId})*\n*PICKUP {reqId}* / *DELIVER {reqId}* મોકલો.',
    accountStatus: '🛡️ *ખાતાની સ્થિતિ*: *{status}* ({district}).',
    paymentAlert: '💳 *પેમેન્ટ અપડેટ (#{reqId})*: *₹{amount}* — *{status}*',
    unknownCmd: 'નમસ્તે {name}, "{cmd}" કમાન્ડ સમજાયો નહીં.',
    unregistered: '👋 *AgriSmart 2.0* માં સ્વાગત છે! આ નંબર ({phone}) નોંધાયેલ નથી.'
  },
  pa: {
    welcome: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ {name}! 👋 ਤੁਸੀਂ *AgriSmart 2.0*{location} ਦੇ ਮੈਂਬਰ ਹੋ ਅਤੇ ਤੁਹਾਡੀ ਭੂਮਿਕਾ *{emoji} {role}* ਹੈ।',
    districtLine: '📍 ਚੁਣਿਆ ਜ਼ਿਲ੍ਹਾ: *{district}*{statePart}',
    servicesHeader: '*ਤੁਹਾਡੀਆਂ {role} ਸੇਵਾਵਾਂ ਅਤੇ WhatsApp ਕੰਟਰੋਲ:*',
    replyTag: 'ਜਵਾਬ: {num} ਜਾਂ {cmd}',
    footer: 'ਕਮਾਂਡ: *HLO*, *MANDI*, *WEATHER*, *REQUESTS*, *BOOK <ਵੇਰਵਾ>*, *SUPPORT*.\n*{district}* ਜ਼ਿਲ੍ਹੇ ਦੇ ਸਾਰੇ ਅੱਪਡੇਟ ਇੱਥੇ ਮਿਲਣਗੇ।',
    mandiTitle: '📊 *ਲਾਈਵ ਮੰਡੀ ਭਾਅ ({district})*',
    mandiEmpty: '{district} ਲਈ ਇਸ ਵੇਲੇ ਕੋਈ ਭਾਅ ਨਹੀਂ ਮਿਲਿਆ।',
    weatherTitle: '🌦️ *ਲਾਈਵ ਮੌਸਮ — {district}*',
    weatherUnavailable: '🌦️ *{district}* ਦਾ ਮੌਸਮ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।',
    temp: 'ਤਾਪਮਾਨ',
    condition: 'ਹਾਲਤ',
    humidity: 'ਨਮੀ',
    wind: 'ਹਵਾ',
    advisory: 'ਸਲਾਹ',
    supportTitle: '📞 *AgriSmart ਜ਼ਿਲ੍ਹਾ ਸਹਾਇਤਾ — {district}*',
    hotline: 'ਹੈਲਪਲਾਈਨ',
    officer: 'ਅਧਿਕਾਰੀ',
    hours: 'ਸਮਾਂ',
    office: 'ਦਫ਼ਤਰ',
    requestsTitle: '📋 *ਤੁਹਾਡੀਆਂ ਬੇਨਤੀਆਂ ({count}) — {district}*',
    requestsEmpty: '📋 {district} ਵਿੱਚ ਕੋਈ ਬੇਨਤੀ ਨਹੀਂ ਹੈ। *BOOK <ਵੇਰਵਾ>* ਭੇਜੋ।',
    reqCreated: '✅ *WhatsApp ਰਾਹੀਂ ਬੇਨਤੀ ਦਰਜ ਹੋਈ!*\n• ID: *{reqId}*\n• ਜ਼ਿਲ੍ਹਾ: {district}',
    reqAlertCreated: '📩 *ਬੇਨਤੀ ਪੁਸ਼ਟੀ (#{reqId})*\nਜ਼ਿਲ੍ਹਾ: {district}\nਸਥਿਤੀ: *REQUESTED*',
    reqAlertUpdate: '🔔 *AgriSmart ਅੱਪਡੇਟ (#{reqId})*\nਜ਼ਿਲ੍ਹਾ: {district}\nਸਥਿਤੀ: *{status}*',
    jobAssigned: '🛠️ *ਨਵਾਂ ਕੰਮ (#{reqId})*\n*ACCEPT {reqId}* ਭੇਜੋ।',
    deliveryAssigned: '🚚 *ਨਵੀਂ ਡਿਲੀਵਰੀ (#{reqId})*\n*PICKUP {reqId}* / *DELIVER {reqId}* ਭੇਜੋ।',
    accountStatus: '🛡️ *ਖਾਤਾ ਸਥਿਤੀ*: *{status}* ({district}).',
    paymentAlert: '💳 *ਭੁਗਤਾਨ (#{reqId})*: *₹{amount}* — *{status}*',
    unknownCmd: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ {name}, "{cmd}" ਸਮਝ ਨਹੀਂ ਆਇਆ।',
    unregistered: '👋 *AgriSmart 2.0* ਵਿੱਚ ਜੀ ਆਇਆਂ ਨੂੰ! ਇਹ ਨੰਬਰ ({phone}) ਰਜਿਸਟਰਡ ਨਹੀਂ ਹੈ।'
  },
  or: {
    welcome: 'ନମସ୍କାର {name}! 👋 ଆପଣ *AgriSmart 2.0*{location} ର ସଦସ୍ୟ ଏବଂ ଆପଣଙ୍କ ଭୂମିକା *{emoji} {role}*।',
    districtLine: '📍 ମନୋନୀତ ଜିଲ୍ଲା: *{district}*{statePart}',
    servicesHeader: '*ଆପଣଙ୍କ {role} ସେବା ଏବଂ WhatsApp ନିୟନ୍ତ୍ରଣ:*',
    replyTag: 'ଉତ୍ତର: {num} କିମ୍ବା {cmd}',
    footer: 'କମାଣ୍ଡ: *HLO*, *MANDI*, *WEATHER*, *REQUESTS*, *BOOK <ବିବରଣୀ>*, *SUPPORT*.\n*{district}* ଜିଲ୍ଲାର ସମସ୍ତ ସୂଚନା ଏଠାରେ ମିଳିବ।',
    mandiTitle: '📊 *ଲାଇଭ୍ ମଣ୍ଡି ଦର ({district})*',
    mandiEmpty: '{district} ପାଇଁ ବର୍ତ୍ତମାନ କୌଣସି ଦର ଉପଲବ୍ଧ ନାହିଁ।',
    weatherTitle: '🌦️ *ଲାଇଭ୍ ପାଣିପାଗ — {district}*',
    weatherUnavailable: '🌦️ *{district}* ପାଣିପାଗ ତଥ୍ୟ ଉପଲବ୍ଧ ନାହିଁ।',
    temp: 'ତାପମାତ୍ରା',
    condition: 'ସ୍ଥିତି',
    humidity: 'ଆର୍ଦ୍ରତା',
    wind: 'ପବନ',
    advisory: 'ପରାମର୍ଶ',
    supportTitle: '📞 *AgriSmart ଜିଲ୍ଲା ସହାୟତା — {district}*',
    hotline: 'ହେଲ୍ପଲାଇନ୍',
    officer: 'ଅଧିକାରୀ',
    hours: 'ସମୟ',
    office: 'କାର୍ଯ୍ୟାଳୟ',
    requestsTitle: '📋 *ଆପଣଙ୍କ ଅନୁରୋଧ ({count}) — {district}*',
    requestsEmpty: '📋 {district} ରେ କୌଣସି ଅନୁରୋଧ ନାହିଁ। *BOOK <ବିବରଣୀ>* ପଠାନ୍ତୁ।',
    reqCreated: '✅ *WhatsApp ମାଧ୍ୟମରେ ଅନୁରୋଧ ପଞ୍ଜୀକୃତ!*\n• ID: *{reqId}*\n• ଜିଲ୍ଲା: {district}',
    reqAlertCreated: '📩 *ଅନୁରୋଧ ନିଶ୍ଚିତ (#{reqId})*\nଜିଲ୍ଲା: {district}\nସ୍ଥିତି: *REQUESTED*',
    reqAlertUpdate: '🔔 *AgriSmart ଅପଡେଟ୍ (#{reqId})*\nଜିଲ୍ଲା: {district}\nସ୍ଥିତି: *{status}*',
    jobAssigned: '🛠️ *ନୂଆ କାମ (#{reqId})*\n*ACCEPT {reqId}* ପଠାନ୍ତୁ।',
    deliveryAssigned: '🚚 *ନୂଆ ଡେଲିଭରି (#{reqId})*\n*PICKUP {reqId}* / *DELIVER {reqId}* ପଠାନ୍ତୁ।',
    accountStatus: '🛡️ *ଆକାଉଣ୍ଟ ସ୍ଥିତି*: *{status}* ({district}).',
    paymentAlert: '💳 *ପେମେଣ୍ଟ ଅପଡେଟ୍ (#{reqId})*: *₹{amount}* — *{status}*',
    unknownCmd: 'ନମସ୍କାର {name}, "{cmd}" ବୁଝିହେଲା ନାହିଁ।',
    unregistered: '👋 *AgriSmart 2.0* କୁ ସ୍ୱାଗତ! ଏହି ନମ୍ବର ({phone}) ପଞ୍ଜୀକୃତ ନୁହେଁ।'
  },
  as: {
    welcome: 'নমস্কাৰ {name}! 👋 আপুনি *AgriSmart 2.0*{location}-ৰ সদস্য আৰু আপোনাৰ ভূমিকা *{emoji} {role}*।',
    districtLine: '📍 নিৰ্বাচিত জিলা: *{district}*{statePart}',
    servicesHeader: '*আপোনাৰ {role} সেৱা আৰু WhatsApp নিয়ন্ত্ৰণ:*',
    replyTag: 'উত্তৰ: {num} বা {cmd}',
    footer: 'কমাণ্ড: *HLO*, *MANDI*, *WEATHER*, *REQUESTS*, *BOOK <বিৱৰণ>*, *SUPPORT*.\n*{district}* জিলাৰ সকলো আপডেট ইয়াত পাব।',
    mandiTitle: '📊 *লাইভ মাণ্ডি দাম ({district})*',
    mandiEmpty: '{district} জিলাৰ বাবে বৰ্তমান দাম উপলব্ধ নহয়।',
    weatherTitle: '🌦️ *লাইভ বতৰ — {district}*',
    weatherUnavailable: '🌦️ *{district}* বতৰৰ তথ্য উপলব্ধ নহয়।',
    temp: 'তাপমাত্ৰা',
    condition: 'অৱস্থা',
    humidity: 'আৰ্দ্ৰতা',
    wind: 'বতাহ',
    advisory: 'পৰামৰ্শ',
    supportTitle: '📞 *AgriSmart জিলা সহায় — {district}*',
    hotline: 'হেল্পলাইন',
    officer: 'বিষয়া',
    hours: 'সময়',
    office: 'কাৰ্যালয়',
    requestsTitle: '📋 *আপোনাৰ অনুৰোধসমূহ ({count}) — {district}*',
    requestsEmpty: '📋 {district} ত কোনো অনুৰোধ নাই। *BOOK <বিৱৰণ>* পঠিয়াওক।',
    reqCreated: '✅ *WhatsApp-ৰ জৰিয়তে অনুৰোধ পঞ্জীভুক্ত!*\n• ID: *{reqId}*\n• জিলা: {district}',
    reqAlertCreated: '📩 *অনুৰোধ নিশ্চিত (#{reqId})*\nজিলা: {district}\nঅৱস্থা: *REQUESTED*',
    reqAlertUpdate: '🔔 *AgriSmart আপডেট (#{reqId})*\nজিলা: {district}\nঅৱস্থা: *{status}*',
    jobAssigned: '🛠️ *নতুন কাম (#{reqId})*\n*ACCEPT {reqId}* পঠিয়াওক।',
    deliveryAssigned: '🚚 *নতুন ডেলিভাৰী (#{reqId})*\n*PICKUP {reqId}* / *DELIVER {reqId}* পঠিয়াওক।',
    accountStatus: '🛡️ *একাউণ্ট অৱস্থা*: *{status}* ({district}).',
    paymentAlert: '💳 *পেমেণ্ট আপডেট (#{reqId})*: *₹{amount}* — *{status}*',
    unknownCmd: 'নমস্কাৰ {name}, "{cmd}" বুজিব পৰা নগ’ল।',
    unregistered: '👋 *AgriSmart 2.0* লৈ স্বাগতম! এই নম্বৰ ({phone}) পঞ্জীয়ন কৰা হোৱা নাই।'
  },
  ur: {
    welcome: 'السلام علیکم {name}! 👋 آپ *AgriSmart 2.0*{location} کے رکن ہیں اور آپ کا کردار *{emoji} {role}* ہے۔',
    districtLine: '📍 منتخب ضلع: *{district}*{statePart}',
    servicesHeader: '*آپ کی {role} خدمات اور WhatsApp کنٹرول:*',
    replyTag: 'جواب دیں: {num} یا {cmd}',
    footer: 'فوری کمانڈز: *HLO* (مینو)، *MANDI*، *WEATHER*، *REQUESTS*، *BOOK <تفصیل>*، *SUPPORT*۔\n*{district}* ضلع کی تمام اپ ڈیٹس یہاں آئیں گی۔',
    mandiTitle: '📊 *لائیو منڈی نرخ ({district})*',
    mandiEmpty: '{district} کے لیے اس وقت کوئی نرخ دستیاب نہیں ہے۔',
    weatherTitle: '🌦️ *لائیو موسم — {district}*',
    weatherUnavailable: '🌦️ *{district}* کا موسم فی الحال دستیاب نہیں ہے۔',
    temp: 'درجہ حرارت',
    condition: 'حالت',
    humidity: 'نمی',
    wind: 'ہوا',
    advisory: 'زرعی مشورہ',
    supportTitle: '📞 *AgriSmart ضلعی ہیلپ لائن — {district}*',
    hotline: 'ہیلپ لائن',
    officer: 'افسر',
    hours: 'اوقات',
    office: 'دفتر',
    requestsTitle: '📋 *آپ کی درخواستیں ({count}) — {district}*',
    requestsEmpty: '📋 {district} میں کوئی درخواست نہیں ملی۔ *BOOK <تفصیل>* بھیجیں۔',
    reqCreated: '✅ *WhatsApp کے ذریعے درخواست درج ہو گئی!*\n• ID: *{reqId}*\n• ضلع: {district}',
    reqAlertCreated: '📩 *درخواست کی تصدیق (#{reqId})*\nضلع: {district}\nحیثیت: *REQUESTED*',
    reqAlertUpdate: '🔔 *AgriSmart اپ ڈیٹ (#{reqId})*\nضلع: {district}\nحیثیت: *{status}*',
    jobAssigned: '🛠️ *نیا کام تفویض (#{reqId})*\n*ACCEPT {reqId}* یا *COMPLETE {reqId}* بھیجیں۔',
    deliveryAssigned: '🚚 *نئی ڈیلیوری (#{reqId})*\n*PICKUP {reqId}* یا *DELIVER {reqId}* بھیجیں۔',
    accountStatus: '🛡️ *اکاؤنٹ کی حیثیت*: *{status}* ({district})۔',
    paymentAlert: '💳 *ادائیگی کی اطلاع (#{reqId})*: *₹{amount}* — *{status}*',
    unknownCmd: 'السلام علیکم {name}، "{cmd}" کمانڈ سمجھ نہیں آئی۔',
    unregistered: '👋 *AgriSmart 2.0* میں خوش آمدید! یہ نمبر ({phone}) ابھی رجسٹرڈ نہیں ہے۔'
  }
};

const SERVICE_TITLES_BY_LANG = {
  te: {
    mandi: 'ప్రత్యక్ష మండి ధరలు (అన్ని రాష్ట్రాలు & జిల్లా)',
    weather: 'స్థానిక వాతావరణం & పంట సలహా',
    fertilizers: 'ఎరువులు, విత్తనాలు & పురుగుమందుల బుకింగ్',
    equipment: 'ట్రాక్టర్, హార్వెస్టర్ & డ్రోన్ అద్దె',
    services: 'భూసార పరీక్ష, స్ప్రేయింగ్ & వ్యవసాయ సేవలు',
    requests: 'నా అభ్యర్థనలు & లైవ్ స్టేటస్ ట్రాకింగ్',
    market: 'తాజా వ్యవసాయ ఉత్పత్తుల ధరలు (మండి లైవ్)',
    book_produce: 'తాజా కూరగాయలు, పండ్లు & ధాన్యాలు ఆర్డర్ చేయండి',
    support: 'జిల్లా AgriSmart సహాయ హెల్ప్‌లైన్',
    accept: 'ఆర్డర్/పని అంగీకరించండి (ACCEPT <REQ_ID>)',
    dispatch: 'పని పూర్తయిందని గుర్తించండి (COMPLETE <REQ_ID>)',
    complete: 'పని పూర్తయిందని గుర్తించండి (COMPLETE <REQ_ID>)',
    aqua_lab: 'నీటి నాణ్యత ల్యాబ్ & వ్యాధి నిర్ధారణ',
    aqua_feed: 'చేప/రొయ్యల మేత, సీడ్ & ఏరేటర్లు',
    pickup: 'పికప్ నిర్ధారించండి (PICKUP <REQ_ID>)',
    deliver: 'డెలివరీ పూర్తయింది (DELIVER <REQ_ID>)'
  },
  hi: {
    mandi: 'लाइव मंडी भाव (अखिल भारतीय और जिला)',
    weather: 'स्थानीय लाइव मौसम और फसल सलाह',
    fertilizers: 'उर्वरक, बीज और कीटनाशक बुकिंग',
    equipment: 'ट्रैक्टर, हार्वेस्टर और ड्रोन किराया',
    services: 'मृदा परीक्षण, छिड़काव और कृषि सेवाएं',
    requests: 'मेरे अनुरोध और लाइव स्थिति ट्रैकिंग',
    market: 'ताज़ा कृषि उपज भाव (मंडी लाइव)',
    book_produce: 'ताज़ा सब्ज़ियाँ, फल और अनाज ऑर्डर करें',
    support: 'जिला AgriSmart सहायता हेल्पलाइन',
    accept: 'ऑर्डर/कार्य स्वीकार करें (ACCEPT <REQ_ID>)',
    dispatch: 'कार्य पूर्ण चिह्नित करें (COMPLETE <REQ_ID>)',
    complete: 'कार्य पूर्ण चिह्नित करें (COMPLETE <REQ_ID>)',
    aqua_lab: 'जल गुणवत्ता लैब और रोग परीक्षण',
    aqua_feed: 'मछली/झींगा चारा, बीज और एरेटर',
    pickup: 'पिकअप की पुष्टि करें (PICKUP <REQ_ID>)',
    deliver: 'डिलीवरी पूर्ण करें (DELIVER <REQ_ID>)'
  }
};

const normalizeLang = (lang = 'en') => {
  const code = String(lang || 'en').toLowerCase().trim().slice(0, 2);
  return WA_TEMPLATES[code] ? code : 'en';
};

const getLocalizedRoleLabel = (role = 'FARMER', lang = 'en') => {
  const l = normalizeLang(lang);
  const r = String(role || 'FARMER').toUpperCase();
  return ROLE_LABELS_BY_LANG[l]?.[r] || ROLE_LABELS_BY_LANG.en[r] || ROLE_LABELS_BY_LANG.en.FARMER;
};

const getLocalizedServiceTitle = (serviceKey, fallbackTitle, lang = 'en') => {
  const l = normalizeLang(lang);
  return SERVICE_TITLES_BY_LANG[l]?.[serviceKey] || fallbackTitle;
};

const EXTRA_TEMPLATES = {
  en: {
    dailyMandiAskFarmer: '🌾 *Daily Mandi Prices Opt-In:*\nDo you want daily crop Mandi prices for *{district}* in *English*?\nReply *YES* or *NO*.',
    dailyMandiAskAqua: '🐟 *Daily Aquaculture Mandi Opt-In:*\nDo you want daily Fish, Carp & Shrimp Mandi prices for *{district}* in *English*?\nReply *YES* or *NO*.',
    dailyMandiSubscribedYes: '✅ Daily Mandi prices enabled for *{district}*! Sending today\'s live rates now...',
    dailyMandiSubscribedNo: '👍 Daily Mandi price alerts turned OFF. You can still type *MANDI* anytime.',
    dailyMandiBroadcastHeader: '☀️ *Good Morning! Today\'s Daily Mandi Prices ({district})*',
    farmerProductToConsumer: '🛒 *Fresh Farmer Produce Now Available on AgriSmart!*\n• Product: *{product}* ({qty})\n• Expected Price: *₹{price}*\n• Farmer District: *{district}*\n• Farmer: {farmer}\nCheck product details & order now on AgriSmart!'
  },
  te: {
    dailyMandiAskFarmer: '🌾 *రోజువారీ మండి ధరల ఎంపిక:*\nమీకు *{district}* జిల్లా రోజువారీ పంట మండి ధరలు *తెలుగు*లో కావాలా?\n*YES* లేదా *NO* అని జవాబు ఇవ్వండి.',
    dailyMandiAskAqua: '🐟 *రోజువారీ ఆక్వా మండి ధరల ఎంపిక:*\nమీకు *{district}* జిల్లా రోజువారీ చేపలు, కార్ప్ & రొయ్యల ధరలు *తెలుగు*లో కావాలా?\n*YES* లేదా *NO* అని జవాబు ఇవ్వండి.',
    dailyMandiSubscribedYes: '✅ *{district}* జిల్లా రోజువారీ మండి ధరల అలర్ట్ ఆన్ చేయబడింది! నేటి లైవ్ ధరలు ఇప్పుడు పంపుతున్నాము...',
    dailyMandiSubscribedNo: '👍 రోజువారీ మండి ధరల అలర్ట్ ఆఫ్ చేయబడింది. ఎప్పుడైనా *MANDI* అని పంపి ధరలు చూడవచ్చు.',
    dailyMandiBroadcastHeader: '☀️ *శుభోదయం! నేటి రోజువారీ మండి ధరలు ({district})*',
    farmerProductToConsumer: '🛒 *రైతు పంట ఉత్పత్తి AgriSmart లో అందుబాటులో ఉంది!*\n• ఉత్పత్తి: *{product}* ({qty})\n• ధర: *₹{price}*\n• రైతు జిల్లా: *{district}*\n• రైతు: {farmer}\nAgriSmart లో ఉత్పత్తి వివరాలు చూసి ఆర్డర్ చేయండి!'
  },
  hi: {
    dailyMandiAskFarmer: '🌾 *दैनिक मंडी भाव विकल्प:*\nक्या आप *{district}* जिले के दैनिक फसल मंडी भाव *हिन्दी* में चाहते हैं?\n*YES* या *NO* लिखकर उत्तर दें।',
    dailyMandiAskAqua: '🐟 *दैनिक मत्स्य मंडी भाव विकल्प:*\nक्या आप *{district}* जिले के दैनिक मछली, कार्प और झींगा मंडी भाव *हिन्दी* में चाहते हैं?\n*YES* या *NO* लिखकर उत्तर दें।',
    dailyMandiSubscribedYes: '✅ *{district}* के लिए दैनिक मंडी भाव सेवा शुरू हो गई है! आज के लाइव भाव अभी भेजे जा रहे हैं...',
    dailyMandiSubscribedNo: '👍 दैनिक मंडी भाव अलर्ट बंद कर दिए गए हैं। आप कभी भी *MANDI* भेजकर भाव देख सकते हैं।',
    dailyMandiBroadcastHeader: '☀️ *सुप्रभात! आज के दैनिक मंडी भाव ({district})*',
    farmerProductToConsumer: '🛒 *किसान का नया उत्पाद AgriSmart पर उपलब्ध है!*\n• उत्पाद: *{product}* ({qty})\n• कीमत: *₹{price}*\n• जिला: *{district}*\n• किसान: {farmer}\nAgriSmart पर उत्पाद विवरण देखें और ऑर्डर करें!'
  },
  ta: {
    dailyMandiAskFarmer: '🌾 *தினசரி மண்டி விலை விருப்பம்:*\n*{district}* மாவட்ட தினசரி பயிர் மண்டி விலைகளை *தமிழ்* மொழியில் பெற விரும்புகிறீர்களா?\n*YES* அல்லது *NO* என பதிலளிக்கவும்.',
    dailyMandiAskAqua: '🐟 *தினசரி மீன்வள மண்டி விருப்பம்:*\n*{district}* மாவட்ட மீன், கார்ப் & இறால் விலைகளை தினமும் பெற விரும்புகிறீர்களா?\n*YES* அல்லது *NO* என பதிலளிக்கவும்.',
    dailyMandiSubscribedYes: '✅ *{district}* தினசரி மண்டி விலை அறிவிப்பு இயக்கப்பட்டது! இன்றைய நேரடி விலைகள் இதோ...',
    dailyMandiSubscribedNo: '👍 தினசரி மண்டி அறிவிப்புகள் நிறுத்தப்பட்டன. எப்போது வேண்டுமானாலும் *MANDI* என அனுப்பலாம்.',
    dailyMandiBroadcastHeader: '☀️ *காலை வணக்கம்! இன்றைய மண்டி விலைகள் ({district})*',
    farmerProductToConsumer: '🛒 *விவசாயியின் புதிய விளைபொருள் AgriSmart-ல் கிடைக்கிறது!*\n• பொருள்: *{product}* ({qty})\n• விலை: *₹{price}*\n• மாவட்டம்: *{district}*\nAgriSmart-ல் விவரங்களைப் பார்த்து ஆர்டர் செய்யுங்கள்!'
  },
  kn: {
    dailyMandiAskFarmer: '🌾 *ದೈನಂದಿನ ಮಂಡಿ ದರ ಆಯ್ಕೆ:*\n*{district}* ಜಿಲ್ಲೆಯ ದೈನಂದಿನ ಮಂಡಿ ದರಗಳನ್ನು *ಕನ್ನಡ*ದಲ್ಲಿ ಪಡೆಯಲು ಬಯಸುವಿರಾ?\n*YES* ಅಥವಾ *NO* ಎಂದು ಉತ್ತರಿಸಿ.',
    dailyMandiAskAqua: '🐟 *ದೈನಂದಿನ ಮೀನು ಮಂಡಿ ಆಯ್ಕೆ:*\n*{district}* ಜಿಲ್ಲೆಯ ಮೀನು ಮತ್ತು ಸೀಗಡಿ ದರಗಳನ್ನು ಪ್ರತಿದಿನ ಪಡೆಯಲು ಬಯಸುವಿರಾ?\n*YES* ಅಥವಾ *NO* ಎಂದು ಉತ್ತರಿಸಿ.',
    dailyMandiSubscribedYes: '✅ *{district}* ದೈನಂದಿನ ಮಂಡಿ ದರ ಅಲರ್ಟ್ ಸಕ್ರಿಯಗೊಳಿಸಲಾಗಿದೆ! ಇಂದಿನ ನೇರ ದರಗಳು ಇಲ್ಲಿವೆ...',
    dailyMandiSubscribedNo: '👍 ದೈನಂದಿನ ಮಂಡಿ ಅಲರ್ಟ್ ನಿಲ್ಲಿಸಲಾಗಿದೆ. ಯಾವಾಗ ಬೇಕಾದರೂ *MANDI* ಕಳುಹಿಸಿ.',
    dailyMandiBroadcastHeader: '☀️ *ಶುಭೋದಯ! ಇಂದಿನ ದೈನಂದಿನ ಮಂಡಿ ದರಗಳು ({district})*',
    farmerProductToConsumer: '🛒 *ರೈತರ ಉತ್ಪನ್ನ AgriSmart ನಲ್ಲಿ ಲಭ್ಯವಿದೆ!*\n• ಉತ್ಪನ್ನ: *{product}* ({qty})\n• ಬೆಲೆ: *₹{price}*\n• ಜಿಲ್ಲೆ: *{district}*\nAgriSmart ನಲ್ಲಿ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಆರ್ಡರ್ ಮಾಡಿ!'
  },
  ml: {
    dailyMandiAskFarmer: '🌾 *പ്രതിദിന മണ്ടി നിരക്ക്:*\n*{district}* ജില്ലയിലെ പ്രതിദിന മണ്ടി നിരക്കുകൾ *മലയാളത്തിൽ* വേണോ?\n*YES* അല്ലെങ്കിൽ *NO* എന്ന് മറുപടി നൽകുക.',
    dailyMandiAskAqua: '🐟 *പ്രതിദിന മത്സ്യ മണ്ടി നിരക്ക്:*\n*{district}* ജില്ലയിലെ മത്സ്യം & ചെമ്മീൻ വിലകൾ ദിവസവും വേണോ?\n*YES* അല്ലെങ്കിൽ *NO* എന്ന് മറുപടി നൽകുക.',
    dailyMandiSubscribedYes: '✅ *{district}* പ്രതിദിന മണ്ടി അലേർട്ട് ഓണാക്കി! ഇന്നത്തെ നിരക്കുകൾ അയക്കുന്നു...',
    dailyMandiSubscribedNo: '👍 പ്രതിദിന അലേർട്ടുകൾ ഓഫാക്കി. എപ്പോൾ വേണമെങ്കിലും *MANDI* അയക്കാം.',
    dailyMandiBroadcastHeader: '☀️ *സുപ്രഭാതം! ഇന്നത്തെ മണ്ടി നിരക്കുകൾ ({district})*',
    farmerProductToConsumer: '🛒 *കർഷകന്റെ ഉൽപ്പന്നം AgriSmart-ൽ ലഭ്യമാണ്!*\n• ഉൽപ്പന്നം: *{product}* ({qty})\n• വില: *₹{price}*\n• ജില്ല: *{district}*\nAgriSmart-ൽ വിശദാംശങ്ങൾ പരിശോധിക്കൂ!'
  },
  mr: {
    dailyMandiAskFarmer: '🌾 *दैनिक बाजारभाव पर्याय:*\nतुम्हाला *{district}* जिल्ह्याचे दैनिक बाजारभाव *मराठी*त हवेत का?\n*YES* किंवा *NO* असे उत्तर द्या.',
    dailyMandiAskAqua: '🐟 *दैनिक मत्स्य बाजारभाव:*\n*{district}* जिल्ह्याचे मासे व कोळंबीचे दैनिक भाव हवेत का?\n*YES* किंवा *NO* असे उत्तर द्या.',
    dailyMandiSubscribedYes: '✅ *{district}* साठी दैनिक बाजारभाव सेवा सुरू झाली! आजचे थेट भाव पाठवत आहोत...',
    dailyMandiSubscribedNo: '👍 दैनिक बाजारभाव बंद केले आहेत. कधीही *MANDI* पाठवून भाव पाहू शकता.',
    dailyMandiBroadcastHeader: '☀️ *सुप्रभात! आजचे दैनिक बाजारभाव ({district})*',
    farmerProductToConsumer: '🛒 *शेतकऱ्याचा ताजा माल AgriSmart वर उपलब्ध आहे!*\n• उत्पादन: *{product}* ({qty})\n• किंमत: *₹{price}*\n• जिल्हा: *{district}*\nAgriSmart वर तपशील तपासा आणि ऑर्डर करा!'
  },
  bn: {
    dailyMandiAskFarmer: '🌾 *দৈনিক মান্ডি দর:*\nআপনি কি *{district}* জেলার দৈনিক ফসলের মান্ডি দর *বাংলায়* পেতে চান?\n*YES* অথবা *NO* লিখে উত্তর দিন।',
    dailyMandiAskAqua: '🐟 *দৈনিক মৎস্য মান্ডি দর:*\nআপনি কি *{district}* জেলার মাছ ও চিংড়ির দৈনিক দর পেতে চান?\n*YES* অথবা *NO* লিখে উত্তর দিন।',
    dailyMandiSubscribedYes: '✅ *{district}* জেলার দৈনিক মান্ডি দর চালু হয়েছে! আজকের লাইভ দর পাঠানো হচ্ছে...',
    dailyMandiSubscribedNo: '👍 দৈনিক অ্যালার্ট বন্ধ রাখা হয়েছে। যেকোনো সময় *MANDI* পাঠাতে পারেন।',
    dailyMandiBroadcastHeader: '☀️ *সুপ্রভাত! আজকের দৈনিক মান্ডি দর ({district})*',
    farmerProductToConsumer: '🛒 *কৃষকের নতুন পণ্য এখন AgriSmart-এ উপলব্ধ!*\n• পণ্য: *{product}* ({qty})\n• মূল্য: *₹{price}*\n• জেলা: *{district}*\nAgriSmart-এ পণ্যের বিবরণ দেখুন!'
  },
  gu: {
    dailyMandiAskFarmer: '🌾 *દૈનિક મંડી ભાવ:*\nશું તમે *{district}* જિલ્લાના દૈનિક પાકના મંડી ભાવ *ગુજરાતી*માં મેળવવા માંગો છો?\n*YES* અથવા *NO* જવાબ આપો.',
    dailyMandiAskAqua: '🐟 *દૈનિક મત્સ્ય મંડી ભાવ:*\nશું તમે *{district}* ના માછલી અને ઝીંગાના દૈનિક ભાવ મેળવવા માંગો છો?\n*YES* અથવા *NO* જવાબ આપો.',
    dailyMandiSubscribedYes: '✅ *{district}* માટે દૈનિક મંડી ભાવ ચાલુ થઈ ગયા છે! આજના લાઇવ ભાવ મોકલીએ છીએ...',
    dailyMandiSubscribedNo: '👍 દૈનિક અપડેટ્સ બંધ કર્યા છે. ગમે ત્યારે *MANDI* મોકલી શકો છો.',
    dailyMandiBroadcastHeader: '☀️ *સુપ્રભાત! આજના દૈનિક મંડી ભાવ ({district})*',
    farmerProductToConsumer: '🛒 *ખેડૂતનો તાજો પાક AgriSmart પર ઉપલબ્ધ છે!*\n• ઉત્પાદન: *{product}* ({qty})\n• કિંમત: *₹{price}*\n• જિલ્લો: *{district}*\nAgriSmart પર વિગતો જુઓ અને ઓર્ડર કરો!'
  },
  pa: {
    dailyMandiAskFarmer: '🌾 *ਰੋਜ਼ਾਨਾ ਮੰਡੀ ਭਾਅ:*\nਕੀ ਤੁਸੀਂ *{district}* ਜ਼ਿਲ੍ਹੇ ਦੇ ਰੋਜ਼ਾਨਾ ਮੰਡੀ ਭਾਅ *ਪੰਜਾਬੀ* ਵਿੱਚ ਚਾਹੁੰਦੇ ਹੋ?\n*YES* ਜਾਂ *NO* ਵਿੱਚ ਜਵਾਬ ਦਿਓ।',
    dailyMandiAskAqua: '🐟 *ਰੋਜ਼ਾਨਾ ਮੱਛੀ ਮੰਡੀ ਭਾਅ:*\nਕੀ ਤੁਸੀਂ *{district}* ਦੇ ਮੱਛੀ ਅਤੇ ਝੀਂਗਾ ਦੇ ਰੋਜ਼ਾਨਾ ਭਾਅ ਚਾਹੁੰਦੇ ਹੋ?\n*YES* ਜਾਂ *NO* ਵਿੱਚ ਜਵਾਬ ਦਿਓ।',
    dailyMandiSubscribedYes: '✅ *{district}* ਲਈ ਰੋਜ਼ਾਨਾ ਮੰਡੀ ਭਾਅ ਚਾਲੂ ਹੋ ਗਏ ਹਨ! ਅੱਜ ਦੇ ਲਾਈਵ ਭਾਅ ਭੇਜ ਰਹੇ ਹਾਂ...',
    dailyMandiSubscribedNo: '👍 ਰੋਜ਼ਾਨਾ ਅਲਰਟ ਬੰਦ ਕੀਤੇ ਗਏ ਹਨ। ਕਦੇ ਵੀ *MANDI* ਭੇਜ ਕੇ ਭਾਅ ਵੇਖ ਸਕਦੇ ਹੋ।',
    dailyMandiBroadcastHeader: '☀️ *ਸ਼ੁਭ ਸਵੇਰ! ਅੱਜ ਦੇ ਰੋਜ਼ਾਨਾ ਮੰਡੀ ਭਾਅ ({district})*',
    farmerProductToConsumer: '🛒 *ਕਿਸਾਨ ਦਾ ਨਵਾਂ ਉਤਪਾਦ AgriSmart \'ਤੇ ਉਪਲਬਧ ਹੈ!*\n• ਉਤਪਾਦ: *{product}* ({qty})\n• ਕੀਮਤ: *₹{price}*\n• ਜ਼ਿਲ੍ਹਾ: *{district}*\nAgriSmart \'ਤੇ ਵੇਰਵੇ ਵੇਖੋ!'
  },
  or: {
    dailyMandiAskFarmer: '🌾 *ଦୈନିକ ମଣ୍ଡି ଦର:*\nଆପଣ *{district}* ଜିଲ୍ଲାର ଦୈନିକ ମଣ୍ଡି ଦର *ଓଡ଼ିଆ*ରେ ପାଇବାକୁ ଚାହୁଁଛନ୍ତି କି?\n*YES* କିମ୍ବା *NO* ଉତ୍ତର ଦିଅନ୍ତୁ।',
    dailyMandiAskAqua: '🐟 *ଦୈନିକ ମତ୍ସ୍ୟ ମଣ୍ଡି ଦର:*\nଆପଣ *{district}* ର ମାଛ ଓ ଚିଙ୍ଗୁଡ଼ି ଦର ପ୍ରତିଦିନ ଚାହୁଁଛନ୍ତି କି?\n*YES* କିମ୍ବା *NO* ଉତ୍ତର ଦିଅନ୍ତୁ।',
    dailyMandiSubscribedYes: '✅ *{district}* ପାଇଁ ଦୈନିକ ମଣ୍ଡି ଦର ଚାଲୁ ହୋଇଛି! ଆଜିର ଲାଇଭ୍ ଦର ପଠାଉଛୁ...',
    dailyMandiSubscribedNo: '👍 ଦୈନିକ ଅପଡେଟ୍ ବନ୍ଦ କରାଯାଇଛି। ଯେକୌଣସି ସମୟରେ *MANDI* ପଠାନ୍ତୁ।',
    dailyMandiBroadcastHeader: '☀️ *ଶୁଭ ସକାଳ! ଆଜିର ଦୈନିକ ମଣ୍ଡି ଦର ({district})*',
    farmerProductToConsumer: '🛒 *ଚାଷୀଙ୍କ ନୂଆ ଉତ୍ପାଦ AgriSmart ରେ ଉପଲବ୍ଧ!*\n• ଉତ୍ପାଦ: *{product}* ({qty})\n• ମୂଲ୍ୟ: *₹{price}*\n• ଜିଲ୍ଲା: *{district}*\nAgriSmart ରେ ବିବରଣୀ ଦେଖନ୍ତୁ!'
  },
  as: {
    dailyMandiAskFarmer: '🌾 *দৈনিক মাণ্ডি দাম:*\nআপুনি *{district}* জিলাৰ দৈনিক মাণ্ডি দাম *অসমীয়া*ত পাব বিচাৰেনে?\n*YES* বা *NO* লিখি উত্তৰ দিয়ক।',
    dailyMandiAskAqua: '🐟 *দৈনিক মীন মাণ্ডি দাম:*\nআপুনি *{district}* ৰ মাছ আৰু মিছা মাছৰ দৈনিক দাম বিচাৰেনে?\n*YES* বা *NO* লিখি উত্তৰ দিয়ক।',
    dailyMandiSubscribedYes: '✅ *{district}* ৰ দৈনিক মাণ্ডি দাম আৰম্ভ কৰা হ’ল! আজিৰ দাম পঠিয়াইছো...',
    dailyMandiSubscribedNo: '👍 দৈনিক আপডেট বন্ধ কৰা হ’ল। যিকোনো সময়তে *MANDI* পঠিয়াব পাৰিব।',
    dailyMandiBroadcastHeader: '☀️ *সুপ্ৰভাত! আজিৰ দৈনিক মাণ্ডি দাম ({district})*',
    farmerProductToConsumer: '🛒 *কৃষকৰ সামগ্ৰী এতিয়া AgriSmart-ত উপলব্ধ!*\n• সামগ্ৰী: *{product}* ({qty})\n• মূল্য: *₹{price}*\n• জিলা: *{district}*\nAgriSmart-ত বিৱৰণ চাওক!'
  },
  ur: {
    dailyMandiAskFarmer: '🌾 *روزانہ منڈی نرخ:*\nکیا آپ *{district}* ضلع کے روزانہ فصل منڈی نرخ *اردو* میں حاصل کرنا چاہتے ہیں؟\n*YES* یا *NO* میں جواب دیں۔',
    dailyMandiAskAqua: '🐟 *روزانہ مچھلی منڈی نرخ:*\nکیا آپ *{district}* کے مچھلی اور جھینگے کے روزانہ نرخ چاہتے ہیں؟\n*YES* یا *NO* میں جواب دیں۔',
    dailyMandiSubscribedYes: '✅ *{district}* کے لیے روزانہ منڈی نرخ فعال ہو گئے! آج کے لائیو نرخ بھیجے جا رہے ہیں...',
    dailyMandiSubscribedNo: '👍 روزانہ الرٹس بند کر دیے گئے ہیں۔ کسی بھی وقت *MANDI* بھیج کر نرخ دیکھ سکتے ہیں۔',
    dailyMandiBroadcastHeader: '☀️ *صبح بخیر! آج کے روزانہ منڈی نرخ ({district})*',
    farmerProductToConsumer: '🛒 *کسان کی تازہ پیداوار AgriSmart پر دستیاب ہے!*\n• پروڈکٹ: *{product}* ({qty})\n• قیمت: *₹{price}*\n• ضلع: *{district}*\nAgriSmart پر تفصیلات دیکھیں!'
  }
};

const DAILY_ENGAGEMENT_TEMPLATES = {
  en: {
    missedLoginReminder: '👋 Hi there {name}! Why didn\'t you log in today on AgriSmart ({district})? Your *{role}* updates ({highlight}) are waiting — open AgriSmart or reply *HLO* on WhatsApp!',
    dailyRoleDigest: '🌞 *Daily {role} Update — {district}*\nHi there {name}! Today\'s {role} summary:\n{summary}\nReply *HLO* anytime on WhatsApp.',
    farmerProductSharedCount: '📣 *Product Sent to Consumers!*\nHi there {name}, your product *{product}* ({district}) has been shared via WhatsApp with *{count}* Consumer(s)!',
    farmerProductViewedByConsumer: '👀 *Consumer Checked Your Product!*\nHi there {name}, Consumer *{consumer}* ({consumerDistrict}) viewed your *{product}* details on AgriSmart!\nTotal Consumers viewed so far: *{views}*.',
    providerNewDemandAlert: '🔔 *New {role} Request in {district}!*\nRequest *#{reqId}* ({category}) was submitted by {customer}.\nReply *ACCEPT {reqId}* or *REQUESTS* on WhatsApp!',
    pendingApprovalChat: '⏳ Hi there {name}! Your AgriSmart *{role}* registration ({district}) is currently *PENDING Admin Approval*. Your WhatsApp conversation & services will unlock automatically once Admin approves your account!',
    approvedConversationStart: '🎉 *Congratulations {name}!* Your AgriSmart *{emoji} {role}* account ({district}) is now *APPROVED*!\nYou can now log in to AgriSmart and start your WhatsApp conversation right below:'
  },
  te: {
    missedLoginReminder: '👋 హలో {name}! మీరు ఈరోజు AgriSmart లో లాగిన్ కాలేదు ({district}). ఈరోజు ఎందుకు లాగిన్ కాలేదు? మీ *{role}* అప్‌డేట్స్ ({highlight}) సిద్ధంగా ఉన్నాయి — లాగిన్ చేయండి లేదా *HLO* అని పంపండి!',
    dailyRoleDigest: '🌞 *రోజువారీ {role} అప్‌డేట్ — {district}*\nహలో {name}! నేటి {role} వివరాలు:\n{summary}\nపూర్తి మెనూ కోసం *HLO* అని పంపండి.',
    farmerProductSharedCount: '📣 *మీ పంట వినియోగదారులకు చేరింది!*\nహలో {name}, మీ *{product}* ({district}) వివరాలు WhatsApp ద్వారా *{count}* మంది వినియోగదారులకు పంపబడ్డాయి!',
    farmerProductViewedByConsumer: '👀 *వినియోగదారుడు మీ ఉత్పత్తిని చూశారు!*\nహలో {name}, వినియోగదారుడు *{consumer}* ({consumerDistrict}) మీ *{product}* వివరాలను AgriSmart లో చూశారు!\nమొత్తం చూసిన వినియోగదారులు: *{views}*.',
    providerNewDemandAlert: '🔔 *{district} లో కొత్త {role} అభ్యర్థన!*\nఅభ్యర్థన *#{reqId}* ({category}) — {customer}.\n*ACCEPT {reqId}* లేదా *REQUESTS* అని పంపండి!',
    pendingApprovalChat: '⏳ హలో {name}! మీ AgriSmart *{role}* ఖాతా ({district}) ప్రస్తుతం *Admin ఆమోదం కోసం పెండింగ్‌లో ఉంది*. Admin ఆమోదించిన వెంటనే మీ WhatsApp సేవలు మరియు సంభాషణ ప్రారంభమవుతాయి!',
    approvedConversationStart: '🎉 *అభినందనలు {name}!* మీ AgriSmart *{emoji} {role}* ఖాతా ({district}) *ఆమోదించబడింది (APPROVED)*!\nమీరు ఇప్పుడు AgriSmart లో లాగిన్ అవ్వవచ్చు మరియు ఇక్కడే WhatsApp ద్వారా సేవలు ప్రారంభించవచ్చు:'
  },
  hi: {
    missedLoginReminder: '👋 नमस्ते {name}! आप आज AgriSmart पर लॉगिन नहीं हुए ({district})। आज लॉगिन क्यों नहीं किया? आपके *{role}* अपडेट ({highlight}) तैयार हैं — लॉगिन करें या *HLO* भेजें!',
    dailyRoleDigest: '🌞 *दैनिक {role} अपडेट — {district}*\nनमस्ते {name}! आज का {role} सारांश:\n{summary}\nमेनू के लिए *HLO* भेजें।',
    farmerProductSharedCount: '📣 *आपका उत्पाद उपभोक्ताओं तक पहुँचा!*\nनमस्ते {name}, आपका उत्पाद *{product}* ({district}) WhatsApp पर *{count}* उपभोक्ता(ओं) को भेजा गया!',
    farmerProductViewedByConsumer: '👀 *उपभोक्ता ने आपका उत्पाद देखा!*\nनमस्ते {name}, उपभोक्ता *{consumer}* ({consumerDistrict}) ने AgriSmart पर *{product}* विवरण देखा!\nकुल देखने वाले उपभोक्ता: *{views}*.',
    providerNewDemandAlert: '🔔 *{district} में नया {role} अनुरोध!*\nअनुरोध *#{reqId}* ({category}) — {customer}।\n*ACCEPT {reqId}* या *REQUESTS* भेजें!',
    pendingApprovalChat: '⏳ नमस्ते {name}! आपका AgriSmart *{role}* पंजीकरण ({district}) अभी *Admin स्वीकृति के लिए लंबित* है। Admin की मंजूरी मिलते ही आपकी WhatsApp बातचीत और सेवाएं शुरू हो जाएंगी!',
    approvedConversationStart: '🎉 *बधाई हो {name}!* आपका AgriSmart *{emoji} {role}* खाता ({district}) अब *स्वीकृत (APPROVED)* हो गया है!\nअब आप AgriSmart में लॉगिन कर सकते हैं और यहीं से WhatsApp पर बातचीत शुरू कर सकते हैं:'
  },
  ta: {
    missedLoginReminder: '👋 வணக்கம் {name}! இன்று நீங்கள் AgriSmart-ல் உள்நுழையவில்லை ({district}). ஏன் இன்று உள்நுழையவில்லை? உங்கள் *{role}* தகவல்கள் ({highlight}) காத்திருக்கின்றன — *HLO* அனுப்பவும்!',
    dailyRoleDigest: '🌞 *தினசரி {role} தகவல் — {district}*\nவணக்கம் {name}!\n{summary}\n*HLO* என அனுப்பவும்.',
    farmerProductSharedCount: '📣 *தயாரிப்பு நுகர்வோருக்கு சென்றது!*\nவணக்கம் {name}, உங்கள் *{product}* ({district}) *{count}* நுகர்வோர்களுக்கு WhatsApp-ல் அனுப்பப்பட்டது!',
    farmerProductViewedByConsumer: '👀 *நுகர்வோர் உங்கள் தயாரிப்பை பார்த்தார்!*\n{consumer} ({consumerDistrict}) *{product}* விவரங்களைப் பார்த்தார்! மொத்த பார்வைகள்: *{views}*.',
    providerNewDemandAlert: '🔔 *{district} புதிய {role} கோரிக்கை (#{reqId})!*\n*ACCEPT {reqId}* என அனுப்பவும்.'
  },
  kn: {
    missedLoginReminder: '👋 ನಮಸ್ಕಾರ {name}! ನೀವು ಇಂದು AgriSmart ಗೆ ಲಾಗಿನ್ ಆಗಿಲ್ಲ ({district}). ಇಂದು ಏಕೆ ಲಾಗಿನ್ ಆಗಲಿಲ್ಲ? ನಿಮ್ಮ *{role}* ಮಾಹಿತಿ ({highlight}) ಸಿದ್ಧವಾಗಿದೆ — *HLO* ಕಳುಹಿಸಿ!',
    dailyRoleDigest: '🌞 *ದೈನಂದಿನ {role} ಅಪ್‌ಡೇಟ್ — {district}*\nನಮಸ್ಕಾರ {name}!\n{summary}',
    farmerProductSharedCount: '📣 *ಉತ್ಪನ್ನ ಗ್ರಾಹಕರಿಗೆ ತಲುಪಿದೆ!*\nನಿಮ್ಮ *{product}* ({district}) *{count}* ಗ್ರಾಹಕರಿಗೆ WhatsApp ನಲ್ಲಿ ಕಳುಹಿಸಲಾಗಿದೆ!',
    farmerProductViewedByConsumer: '👀 *ಗ್ರಾಹಕರು ನಿಮ್ಮ ಉತ್ಪನ್ನವನ್ನು ನೋಡಿದ್ದಾರೆ!*\n*{consumer}* ({consumerDistrict}) *{product}* ವಿವರ ನೋಡಿದ್ದಾರೆ! ಒಟ್ಟು ವೀಕ್ಷಣೆಗಳು: *{views}*.',
    providerNewDemandAlert: '🔔 *{district} ಹೊಸ {role} ವಿನಂತಿ (#{reqId})!*\n*ACCEPT {reqId}* ಕಳುಹಿಸಿ.'
  },
  ml: {
    missedLoginReminder: '👋 നമസ്കാരം {name}! ഇന്ന് നിങ്ങൾ AgriSmart-ൽ ലോഗിൻ ചെയ്തില്ല ({district}). എന്തുകൊണ്ട് ഇന്ന് ലോഗിൻ ചെയ്തില്ല? *{role}* അപ്ഡേറ്റുകൾക്കായി *HLO* അയയ്ക്കുക!',
    dailyRoleDigest: '🌞 *പ്രതിദിന {role} അപ്ഡേറ്റ് — {district}*\nനമസ്കാരം {name}!\n{summary}',
    farmerProductSharedCount: '📣 *ഉൽപ്പന്നം ഉപഭോക്താക്കളിലേക്ക് എത്തി!*\nനിങ്ങളുടെ *{product}* ({district}) *{count}* ഉപഭോക്താക്കൾക്ക് WhatsApp വഴി അയച്ചു!',
    farmerProductViewedByConsumer: '👀 *ഉപഭോക്താവ് ഉൽപ്പന്നം കണ്ടു!*\n*{consumer}* ({consumerDistrict}) *{product}* പരിശോധിച്ചു! ആകെ കണ്ടവർ: *{views}*.',
    providerNewDemandAlert: '🔔 *{district} പുതിയ {role} അഭ്യർത്ഥന (#{reqId})!* *ACCEPT {reqId}* അയയ്ക്കുക.'
  },
  mr: {
    missedLoginReminder: '👋 नमस्कार {name}! तुम्ही आज AgriSmart मध्ये लॉगिन केले नाही ({district}). आज लॉगिन का केले नाही? तुमचे *{role}* अपडेट्स ({highlight}) तयार आहेत — *HLO* पाठवा!',
    dailyRoleDigest: '🌞 *दैनिक {role} अपडेट — {district}*\nनमस्कार {name}!\n{summary}',
    farmerProductSharedCount: '📣 *उत्पादन ग्राहकांपर्यंत पोहोचले!*\nतुमचे *{product}* ({district}) *{count}* ग्राहकांना WhatsApp वर पाठवले!',
    farmerProductViewedByConsumer: '👀 *ग्राहकाने तुमचे उत्पादन पाहिले!*\n*{consumer}* ({consumerDistrict}) ने *{product}* पाहिले! एकूण ग्राहक: *{views}*.',
    providerNewDemandAlert: '🔔 *{district} नवीन {role} विनंती (#{reqId})!* *ACCEPT {reqId}* पाठवा.'
  },
  bn: {
    missedLoginReminder: '👋 নমস্কার {name}! আপনি আজ AgriSmart-এ লগইন করেননি ({district})। আজ কেন লগইন করেননি? আপনার *{role}* আপডেট ({highlight}) অপেক্ষা করছে — *HLO* পাঠান!',
    dailyRoleDigest: '🌞 *দৈনিক {role} আপডেট — {district}*\nনমস্কার {name}!\n{summary}',
    farmerProductSharedCount: '📣 *পণ্য গ্রাহকদের কাছে পাঠানো হয়েছে!*\nআপনার *{product}* ({district}) *{count}* জন গ্রাহকের কাছে WhatsApp-এ পাঠানো হয়েছে!',
    farmerProductViewedByConsumer: '👀 *গ্রাহক আপনার পণ্য দেখেছেন!*\n*{consumer}* ({consumerDistrict}) আপনার *{product}* দেখেছেন! মোট দেখেছেন: *{views}* জন।',
    providerNewDemandAlert: '🔔 *{district} নতুন {role} অনুরোধ (#{reqId})!* *ACCEPT {reqId}* পাঠান।'
  },
  gu: {
    missedLoginReminder: '👋 નમસ્તે {name}! તમે આજે AgriSmart પર લોગિન નથી કર્યું ({district}). આજે કેમ લોગિન ન કર્યું? તમારા *{role}* અપડેટ્સ ({highlight}) તૈયાર છે — *HLO* મોકલો!',
    dailyRoleDigest: '🌞 *દૈનિક {role} અપડેટ — {district}*\nનમસ્તે {name}!\n{summary}',
    farmerProductSharedCount: '📣 *ઉત્પાદન ગ્રાહકો સુધી પહોંચ્યું!*\nતમારું *{product}* ({district}) *{count}* ગ્રાહકોને WhatsApp પર મોકલાયું!',
    farmerProductViewedByConsumer: '👀 *ગ્રાહકે તમારું ઉત્પાદન જોયું!*\n*{consumer}* ({consumerDistrict}) એ *{product}* જોયું! કુલ ગ્રાહકો: *{views}*.',
    providerNewDemandAlert: '🔔 *{district} નવી {role} વિનંતી (#{reqId})!* *ACCEPT {reqId}* મોકલો.'
  },
  pa: {
    missedLoginReminder: '👋 ਸਤ ਸ੍ਰੀ ਅਕਾਲ {name}! ਤੁਸੀਂ ਅੱਜ AgriSmart ਵਿੱਚ ਲੌਗਇਨ ਨਹੀਂ ਕੀਤਾ ({district})। ਅੱਜ ਲੌਗਇਨ ਕਿਉਂ ਨਹੀਂ ਕੀਤਾ? ਤੁਹਾਡੇ *{role}* ਅੱਪਡੇਟ ({highlight}) ਉਡੀਕ ਰਹੇ ਹਨ — *HLO* ਭੇਜੋ!',
    dailyRoleDigest: '🌞 *ਰੋਜ਼ਾਨਾ {role} ਅੱਪਡੇਟ — {district}*\nਸਤ ਸ੍ਰੀ ਅਕਾਲ {name}!\n{summary}',
    farmerProductSharedCount: '📣 *ਉਤਪਾਦ ਖਪਤਕਾਰਾਂ ਨੂੰ ਭੇਜਿਆ ਗਿਆ!*\nਤੁਹਾਡਾ *{product}* ({district}) *{count}* ਖਪਤਕਾਰਾਂ ਨੂੰ WhatsApp \'ਤੇ ਭੇਜਿਆ ਗਿਆ!',
    farmerProductViewedByConsumer: '👀 *ਖਪਤਕਾਰ ਨੇ ਤੁਹਾਡਾ ਉਤਪਾਦ ਵੇਖਿਆ!*\n*{consumer}* ({consumerDistrict}) ਨੇ *{product}* ਵੇਖਿਆ! ਕੁੱਲ ਦਰਸ਼ਕ: *{views}*.',
    providerNewDemandAlert: '🔔 *{district} ਨਵੀਂ {role} ਬੇਨਤੀ (#{reqId})!* *ACCEPT {reqId}* ਭੇਜੋ।'
  },
  or: {
    missedLoginReminder: '👋 ନମସ୍କାର {name}! ଆପଣ ଆଜି AgriSmart ରେ ଲଗଇନ୍ କରିନାହାଁନ୍ତି ({district})। ଆଜି କାହିଁକି ଲଗଇନ୍ କଲେ ନାହିଁ? *{role}* ଅପଡେଟ୍ ପାଇଁ *HLO* ପଠାନ୍ତୁ!',
    dailyRoleDigest: '🌞 *ଦୈନିକ {role} ଅପଡେଟ୍ — {district}*\nନମସ୍କାର {name}!\n{summary}',
    farmerProductSharedCount: '📣 *ଉତ୍ପାଦ ଗ୍ରାହକଙ୍କୁ ପଠାଗଲା!*\nଆପଣଙ୍କ *{product}* ({district}) *{count}* ଜଣ ଗ୍ରାହକଙ୍କୁ WhatsApp ରେ ପଠାଯାଇଛି!',
    farmerProductViewedByConsumer: '👀 *ଗ୍ରାହକ ଆପଣଙ୍କ ଉତ୍ପାଦ ଦେଖିଲେ!*\n*{consumer}* ({consumerDistrict}) *{product}* ଦେଖିଛନ୍ତି! ମୋଟ ଗ୍ରାହକ: *{views}*.',
    providerNewDemandAlert: '🔔 *{district} ନୂଆ {role} ଅନୁରୋଧ (#{reqId})!* *ACCEPT {reqId}* ପଠାନ୍ତୁ।'
  },
  as: {
    missedLoginReminder: '👋 নমস্কাৰ {name}! আপুনি আজি AgriSmart-ত লগইন কৰা নাই ({district})। আজি কিয় লগইন নকৰিলে? *{role}* আপডেটৰ বাবে *HLO* পঠিয়াওক!',
    dailyRoleDigest: '🌞 *দৈনিক {role} আপডেট — {district}*\nনমস্কাৰ {name}!\n{summary}',
    farmerProductSharedCount: '📣 *সামগ্ৰী গ্ৰাহকলৈ পঠিওৱা হ’ল!*\nআপোনাৰ *{product}* ({district}) *{count}* জন গ্ৰাহকলৈ WhatsApp-ত পঠিওৱা হৈছে!',
    farmerProductViewedByConsumer: '👀 *গ্ৰাহকে আপোনাৰ সামগ্ৰী চালে!*\n*{consumer}* ({consumerDistrict}) এ *{product}* চালে! মুঠ দৰ্শক: *{views}*।',
    providerNewDemandAlert: '🔔 *{district} নতুন {role} অনুৰোধ (#{reqId})!* *ACCEPT {reqId}* পঠিয়াওক।'
  },
  ur: {
    missedLoginReminder: '👋 السلام علیکم {name}! آج آپ نے AgriSmart پر لاگ ان نہیں کیا ({district})۔ آج لاگ ان کیوں نہیں کیا؟ آپ کی *{role}* اپ ڈیٹس ({highlight}) انتظار کر رہی ہیں — *HLO* بھیجیں!',
    dailyRoleDigest: '🌞 *روزانہ {role} اپ ڈیٹ — {district}*\nالسلام علیکم {name}!\n{summary}',
    farmerProductSharedCount: '📣 *پروڈکٹ صارفین تک پہنچ گئی!*\nآپ کی *{product}* ({district}) *{count}* صارفین کو WhatsApp پر بھیجی گئی!',
    farmerProductViewedByConsumer: '👀 *صارف نے آپ کی پروڈکٹ دیکھی!*\n*{consumer}* ({consumerDistrict}) نے *{product}* دیکھی! کل صارفین: *{views}*۔',
    providerNewDemandAlert: '🔔 *{district} نئی {role} درخواست (#{reqId})!* *ACCEPT {reqId}* بھیجیں۔'
  }
};

const formatWaTemplate = (lang = 'en', key, vars = {}) => {
  const l = normalizeLang(lang);
  let text =
    WA_TEMPLATES[l]?.[key] ||
    EXTRA_TEMPLATES[l]?.[key] ||
    DAILY_ENGAGEMENT_TEMPLATES[l]?.[key] ||
    WA_TEMPLATES.en[key] ||
    EXTRA_TEMPLATES.en[key] ||
    DAILY_ENGAGEMENT_TEMPLATES.en[key] ||
    '';
  for (const [k, v] of Object.entries(vars)) {
    text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), v !== undefined && v !== null ? String(v) : '');
  }
  return text;
};

module.exports = {
  normalizeLang,
  getLocalizedRoleLabel,
  getLocalizedServiceTitle,
  formatWaTemplate
};
