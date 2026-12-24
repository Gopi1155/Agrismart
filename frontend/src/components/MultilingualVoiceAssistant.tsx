import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Bot,
  X,
  Send,
  Volume2,
  VolumeX,
  Sparkles,
  Globe,
  ArrowRight,
  Square,
  Mic
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage, SUPPORTED_LANGUAGES, LanguageCode } from '../context/LanguageContext';
import { fetchAuthWithRetry, fetchBinaryWithRetry, getAuthHeaders } from '../utils/authFetch';
import SpeechMicButton from './SpeechMicButton';

interface AssistantMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  spokenText?: string;
  quickReplies?: string[];
  suggestedRoute?: string;
  language?: LanguageCode;
  time: string;
}

const TTS_LOCALE_MAP: Record<LanguageCode, string> = {
  en: 'en-IN',
  te: 'te-IN',
  hi: 'hi-IN',
  ta: 'ta-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  mr: 'mr-IN',
  bn: 'bn-IN',
  gu: 'gu-IN',
  pa: 'pa-IN',
  or: 'or-IN',
  as: 'as-IN',
  ur: 'ur-IN'
};

const ASSISTANT_GREETINGS: Record<LanguageCode, { title: string; welcome: string; starters: string[]; placeholder: string }> = {
  en: {
    title: 'AgriSmart AI Voice Assistant',
    welcome: 'Namaste! Ask me anything by voice or text about Mandi prices, crop diseases, fertilizers, weather, or equipment in your district.',
    starters: ['Today Mandi prices in my district', 'Best fertilizer for paddy leaf spot', 'Is today weather good for spraying?'],
    placeholder: 'Speak or type your farming question...'
  },
  te: {
    title: 'AgriSmart AI వాయిస్ అసిస్టెంట్',
    welcome: 'నమస్కారం! మీ జిల్లా మండి ధరలు, పంట తెగుళ్లు, ఎరువులు, వాతావరణం గురించి తెలుగులో మాట్లాడి లేదా టైప్ చేసి అడగండి.',
    starters: ['నేటి మండి ధరలు చెప్పండి', 'వరి ఆకు మచ్చ తెగులుకు మందు ఏది?', 'ఈరోజు స్ప్రే చేయడానికి వాతావరణం అనుకూలమా?'],
    placeholder: 'మీ ప్రశ్నను తెలుగులో మాట్లాడండి లేదా రాయండి...'
  },
  hi: {
    title: 'AgriSmart AI वॉइस असिस्टेंट',
    welcome: 'नमस्ते! अपने जिले के मंडी भाव, फसल रोग, खाद, मौसम या मशीनरी के बारे में हिंदी में बोलकर या लिखकर पूछें।',
    starters: ['आज का मंडी भाव क्या है?', 'धान में पत्ती धब्बा रोग का इलाज बताएं', 'क्या आज छिड़काव के लिए मौसम ठीक है?'],
    placeholder: 'अपना सवाल हिंदी में बोलें या लिखें...'
  },
  ta: {
    title: 'AgriSmart AI குரல் உதவியாளர்',
    welcome: 'வணக்கம்! உங்கள் மாவட்ட மண்டி விலை, பயிர் நோய், உரங்கள் மற்றும் வானிலை குறித்து தமிழில் பேசி அல்லது தட்டச்சு செய்து கேளுங்கள்.',
    starters: ['இன்றைய மண்டி விலை என்ன?', 'நெல் இலைப் புள்ளி நோய்க்கு உரம் எது?', 'இன்று மருந்து தெளிக்க வானிலை சரியா?'],
    placeholder: 'தமிழில் பேசுங்கள் அல்லது தட்டச்சு செய்யுங்கள்...'
  },
  kn: {
    title: 'AgriSmart AI ಧ್ವನಿ ಸಹಾಯಕ',
    welcome: 'ನಮಸ್ಕಾರ! ನಿಮ್ಮ ಜಿಲ್ಲೆಯ ಮಂಡಿ ಬೆಲೆ, ಬೆಳೆ ರೋಗ, ಗೊಬ್ಬರ ಮತ್ತು ಹವಾಮಾನದ ಬಗ್ಗೆ ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ ಕೇಳಿ.',
    starters: ['ಇಂದಿನ ಮಂಡಿ ದರಗಳು ಎಷ್ಟು?', 'ಭತ್ತದ ಎಲೆ ಚುಕ್ಕೆ ರೋಗಕ್ಕೆ ಪರಿಹಾರವೇನು?', 'ಇಂದು ಸಿಂಪಡಣೆಗೆ ಹವಾಮಾನ ಸೂಕ್ತವೇ?'],
    placeholder: 'ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ...'
  },
  ml: {
    title: 'AgriSmart AI വോയ്സ് അസിസ്റ്റന്റ്',
    welcome: 'നമസ്കാരം! നിങ്ങളുടെ ജില്ലയിലെ മണ്ടി വില, വിള രോഗങ്ങൾ, വളം, കാലാവസ്ഥ എന്നിവയെക്കുറിച്ച് മലയാളത്തിൽ ചോദിക്കൂ.',
    starters: ['ഇന്നത്തെ മണ്ടി വില എന്താണ്?', 'നെല്ലിലെ ഇലപ്പുള്ളി രോഗത്തിന് പ്രതിവിധി?', 'ഇന്ന് സ്പ്രേ ചെയ്യാൻ കാലാവസ്ഥ അനുയോജ്യമാണോ?'],
    placeholder: 'മലയാളത്തിൽ സംസാരിക്കുക അല്ലെങ്കിൽ ടൈപ്പ് ചെയ്യുക...'
  },
  mr: {
    title: 'AgriSmart AI व्हॉइस असिस्टंट',
    welcome: 'नमस्कार! तुमच्या जिल्ह्यातील मंडी भाव, पीक रोग, खते आणि हवामानाबद्दल मराठीत बोलून किंवा लिहून विचारा.',
    starters: ['आजचे मंडी भाव सांगा', 'भात पिकावरील पानावरील डागांवर उपाय सांगा', 'आज फवारणीसाठी हवामान योग्य आहे का?'],
    placeholder: 'मराठीत बोला किंवा लिहा...'
  },
  bn: {
    title: 'AgriSmart AI ভয়েস অ্যাসিস্ট্যান্ট',
    welcome: 'নমস্কার! আপনার জেলার মান্ডি দাম, ফসলের রোগ, সার ও আবহাওয়া সম্পর্কে বাংলায় বলে বা লিখে জিজ্ঞাসা করুন।',
    starters: ['আজকের মান্ডি দাম কত?', 'ধানের পাতার দাগ রোগের প্রতিকার কী?', 'আজ কি স্প্রে করার আবহাওয়া ভালো?'],
    placeholder: 'বাংলায় বলুন বা লিখুন...'
  },
  gu: {
    title: 'AgriSmart AI વૉઇસ આસિસ્ટન્ટ',
    welcome: 'નમસ્તે! તમારા જિલ્લાના મંડી ભાવ, પાક રોગ, ખાતર અને હવામાન વિશે ગુજરાતીમાં બોલીને કે લખીને પૂછો.',
    starters: ['આજના મંડી ભાવ જણાવો', 'ડાંગરના પાનના ડાઘા માટે કયું ખાતર?', 'આજે છંટકાવ માટે હવામાન યોગ્ય છે?'],
    placeholder: 'ગુજરાતીમાં બોલો અથવા લખો...'
  },
  pa: {
    title: 'AgriSmart AI ਵੌਇਸ ਅਸਿਸਟੈਂਟ',
    welcome: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਆਪਣੇ ਜ਼ਿਲ੍ਹੇ ਦੇ ਮੰਡੀ ਭਾਅ, ਫਸਲ ਰੋਗ, ਖਾਦ ਅਤੇ ਮੌਸਮ ਬਾਰੇ ਪੰਜਾਬੀ ਵਿੱਚ ਬੋਲ ਕੇ ਜਾਂ ਲਿਖ ਕੇ ਪੁੱਛੋ।',
    starters: ['ਅੱਜ ਦੇ ਮੰਡੀ ਭਾਅ ਦੱਸੋ', 'ਝੋਨੇ ਦੇ ਪੱਤਿਆਂ ਦੇ ਧੱਬੇ ਦਾ ਇਲਾਜ', 'ਕੀ ਅੱਜ ਸਪਰੇਅ ਲਈ ਮੌਸਮ ਠੀਕ ਹੈ?'],
    placeholder: 'ਪੰਜਾਬੀ ਵਿੱਚ ਬੋਲੋ ਜਾਂ ਲਿਖੋ...'
  },
  or: {
    title: 'AgriSmart AI ଭଏସ୍ ଆସିଷ୍ଟାଣ୍ଟ୍',
    welcome: 'ନମସ୍କାର! ଆପଣଙ୍କ ଜିଲ୍ଲାର ମଣ୍ଡି ଦର, ଫସଲ ରୋଗ, ସାର ଏବଂ ପାଣିପାଗ ବିଷୟରେ ଓଡ଼ିଆରେ କହି କିମ୍ବା ଲେଖି ପଚାରନ୍ତୁ।',
    starters: ['ଆଜିର ମଣ୍ଡି ଦର କୁହନ୍ତୁ', 'ଧାନ ପତ୍ର ଦାଗ ରୋଗର ଉପଚାର କଣ?', 'ଆଜି ସ୍ପ୍ରେ କରିବା ପାଇଁ ପାଗ ଠିକ ଅଛି କି?'],
    placeholder: 'ଓଡ଼ିଆରେ କୁହନ୍ତୁ କିମ୍ବା ଲେଖନ୍ତୁ...'
  },
  as: {
    title: 'AgriSmart AI ভইচ এচিষ্টেণ্ট',
    welcome: 'নমস্কাৰ! আপোনাৰ জিলাৰ মণ্ডিৰ দাম, শস্যৰ ৰোগ, সাৰ আৰু বতৰৰ বিষয়ে অসমীয়াত কৈ বা লিখি সোধক।',
    starters: ['আজিৰ মণ্ডিৰ দাম কিমান?', 'ধানৰ পাতৰ দাগ ৰোগৰ উপায় কি?', 'আজি স্প্ৰে কৰিবলৈ বতৰ ভাল নেকি?'],
    placeholder: 'অসমীয়াত কওক বা লিখক...'
  },
  ur: {
    title: 'AgriSmart AI وائس اسسٹنٹ',
    welcome: 'السلام علیکم! اپنے ضلع کی منڈی قیمتوں، فصل کی بیماریوں، کھاد اور موسم کے بارے میں اردو میں بول کر یا لکھ کر پوچھیں۔',
    starters: ['آج منڈی کی قیمتیں کیا ہیں؟', 'دھان کے پتوں کے دھبوں کا علاج بتائیں', 'کیا آج اسپرے کے لیے موسم ٹھیک ہے؟'],
    placeholder: 'اردو میں بولیں یا لکھیں...'
  }
};

const ASSISTANT_UI_LABELS: Record<
  LanguageCode,
  { languageLabel: string; listen: string; stop: string; openFeature: string; thinking: string; launcherHint: string }
> = {
  en: { languageLabel: 'Language:', listen: 'Listen', stop: 'Stop', openFeature: 'Open Feature', thinking: 'Thinking & checking live district data...', launcherHint: '13 Languages • Speak / Ask AI' },
  te: { languageLabel: 'భాష:', listen: 'వినండి', stop: 'ఆపండి', openFeature: 'ఫీచర్ తెరవండి', thinking: 'ఆలోచిస్తోంది & జిల్లా సమాచారం చూస్తోంది...', launcherHint: '13 భాషలు • మాట్లాడండి / AI అడగండి' },
  hi: { languageLabel: 'भाषा:', listen: 'सुनें', stop: 'रोकें', openFeature: 'फ़ीचर खोलें', thinking: 'सोच रहा है और जिले का डेटा देख रहा है...', launcherHint: '13 भाषाएँ • बोलें / AI से पूछें' },
  ta: { languageLabel: 'மொழி:', listen: 'கேளுங்கள்', stop: 'நிறுத்து', openFeature: 'அம்சத்தை திற', thinking: 'சிந்திக்கிறது & மாவட்ட தரவை பார்க்கிறது...', launcherHint: '13 மொழிகள் • பேசுங்கள் / AI கேளுங்கள்' },
  kn: { languageLabel: 'ಭಾಷೆ:', listen: 'ಕೇಳಿ', stop: 'ನಿಲ್ಲಿಸಿ', openFeature: 'ವೈಶಿಷ್ಟ್ಯ ತೆರೆಯಿರಿ', thinking: 'ಯೋಚಿಸುತ್ತಿದೆ & ಜಿಲ್ಲಾ ಮಾಹಿತಿ ನೋಡುತ್ತಿದೆ...', launcherHint: '13 ಭಾಷೆಗಳು • ಮಾತನಾಡಿ / AI ಕೇಳಿ' },
  ml: { languageLabel: 'ഭാഷ:', listen: 'കേൾക്കുക', stop: 'നിർത്തുക', openFeature: 'ഫീച്ചർ തുറക്കുക', thinking: 'ചിന്തിക്കുന്നു & ജില്ലാ വിവരങ്ങൾ പരിശോധിക്കുന്നു...', launcherHint: '13 ഭാഷകൾ • സംസാരിക്കൂ / AI ചോദിക്കൂ' },
  mr: { languageLabel: 'भाषा:', listen: 'ऐका', stop: 'थांबवा', openFeature: 'फीचर उघडा', thinking: 'विचार करत आहे आणि जिल्ह्याचा डेटा तपासत आहे...', launcherHint: '13 भाषा • बोला / AI ला विचारा' },
  bn: { languageLabel: 'ভাষা:', listen: 'শুনুন', stop: 'থামান', openFeature: 'ফিচার খুলুন', thinking: 'চিন্তা করছে ও জেলার তথ্য দেখছে...', launcherHint: '13 ভাষা • বলুন / AI-কে জিজ্ঞাসা করুন' },
  gu: { languageLabel: 'ભાષા:', listen: 'સાંભળો', stop: 'રોકો', openFeature: 'ફીચર ખોલો', thinking: 'વિચારી રહ્યું છે અને જિલ્લાની માહિતી તપાસે છે...', launcherHint: '13 ભાષાઓ • બોલો / AI ને પૂછો' },
  pa: { languageLabel: 'ਭਾਸ਼ਾ:', listen: 'ਸੁਣੋ', stop: 'ਰੋਕੋ', openFeature: 'ਫੀਚਰ ਖੋਲ੍ਹੋ', thinking: 'ਸੋਚ ਰਿਹਾ ਹੈ ਅਤੇ ਜ਼ਿਲ੍ਹੇ ਦਾ ਡਾਟਾ ਦੇਖ ਰਿਹਾ ਹੈ...', launcherHint: '13 ਭਾਸ਼ਾਵਾਂ • ਬੋਲੋ / AI ਨੂੰ ਪੁੱਛੋ' },
  or: { languageLabel: 'ଭାଷା:', listen: 'ଶୁଣନ୍ତୁ', stop: 'ବନ୍ଦ କରନ୍ତୁ', openFeature: 'ଫିଚର ଖୋଲନ୍ତୁ', thinking: 'ଚିନ୍ତା କରୁଛି ଓ ଜିଲ୍ଲା ତଥ୍ୟ ଦେଖୁଛି...', launcherHint: '13 ଭାଷା • କୁହନ୍ତୁ / AI ପଚାରନ୍ତୁ' },
  as: { languageLabel: 'ভাষা:', listen: 'শুনক', stop: 'বন্ধ কৰক', openFeature: 'ফিচাৰ খোলক', thinking: 'চিন্তা কৰি আছে আৰু জিলাৰ তথ্য চাই আছে...', launcherHint: '13 ভাষা • কওক / AI সোধক' },
  ur: { languageLabel: 'زبان:', listen: 'سنیں', stop: 'روکیں', openFeature: 'فیچر کھولیں', thinking: 'سوچ رہا ہے اور ضلع کا ڈیٹا چیک کر رہا ہے...', launcherHint: '13 زبانیں • بولیں / AI سے پوچھیں' }
};

const HIDDEN_ROUTES = ['/', '/roles', '/login', '/register', '/privacy-policy', '/terms'];

const MultilingualVoiceAssistant: React.FC = () => {
  const { user, token, isAuthenticated } = useAuth();
  const { language, setLanguage } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const playbackSessionRef = useRef(0);

  const shouldShow =
    isAuthenticated &&
    Boolean(user) &&
    Boolean(token) &&
    !HIDDEN_ROUTES.includes(location.pathname);

const SILENT_WAV_DATA_URI = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

  const getOrCreateAudio = (): HTMLAudioElement => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
    return audioRef.current;
  };

  // Must be called synchronously inside user tap/submit handlers so async auto-speak
  // is never blocked by browser autoplay restrictions.
  const unlockAudioForPlayback = () => {
    try {
      const audio = getOrCreateAudio();
      audio.muted = true;
      audio.src = SILENT_WAV_DATA_URI;
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          // Only pause if real audio hasn't already replaced the silent unlock URI
          if (audio.src === SILENT_WAV_DATA_URI) {
            audio.pause();
          }
          audio.muted = false;
        }).catch(() => {
          audio.muted = false;
        });
      }
    } catch {
      // Ignore unlock failures
    }
  };

  const stopSpeaking = () => {
    playbackSessionRef.current += 1;
    if (ttsAbortRef.current) {
      ttsAbortRef.current.abort();
      ttsAbortRef.current = null;
    }
    if (audioRef.current) {
      try {
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
        audioRef.current.load();
      } catch {
        // Ignore audio stop errors.
      }
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore TTS cancel errors.
      }
    }
    setSpeakingId(null);
  };

  const speakWithBrowserVoice = (msgId: string, clean: string, langCode: LanguageCode, sessionId: number) => {
    if (playbackSessionRef.current !== sessionId) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeakingId(null);
      return;
    }
    try {
      const targetLocale = TTS_LOCALE_MAP[langCode] || 'en-IN';
      const voices = window.speechSynthesis.getVoices();
      const matchedVoice =
        voices.find((v) => v.lang.toLowerCase() === targetLocale.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(`${langCode.toLowerCase()}-`)) ||
        (langCode === 'en' ? voices.find((v) => v.lang.toLowerCase().startsWith('en')) : undefined);

      // Avoid hanging in "Stop" state when the OS has no matching voice for a regional script
      if (langCode !== 'en' && !matchedVoice) {
        setSpeakingId((prev) => (prev === msgId ? null : prev));
        return;
      }

      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = targetLocale;
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }
      utterance.rate = 0.98;
      utterance.onend = () => {
        if (playbackSessionRef.current === sessionId) {
          setSpeakingId((prev) => (prev === msgId ? null : prev));
        }
      };
      utterance.onerror = () => {
        if (playbackSessionRef.current === sessionId) {
          setSpeakingId((prev) => (prev === msgId ? null : prev));
        }
      };
      setSpeakingId(msgId);
      window.speechSynthesis.speak(utterance);
    } catch {
      setSpeakingId(null);
    }
  };

  const speakText = async (msgId: string, text: string, langCode: LanguageCode = language) => {
    const clean = String(text || '')
      .replace(/[*#_`~>•]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean) return;

    stopSpeaking();
    const sessionId = playbackSessionRef.current;
    unlockAudioForPlayback();
    setSpeakingId(msgId);

    // Use real multilingual audio stream across all 13 Indian languages so
    // selected language always speaks cleanly even when local OS voices are missing.
    {
      const controller = new AbortController();
      ttsAbortRef.current = controller;
      try {
        const isLocal =
          typeof window !== 'undefined' &&
          (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
        const ttsEndpoint = isLocal ? '/api/ai/tts' : '/api/tts';
        let res = await fetchBinaryWithRetry(ttsEndpoint, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({ text: clean, language: langCode }),
          signal: controller.signal
        });
        if (!res.ok && !isLocal && playbackSessionRef.current === sessionId) {
          res = await fetchBinaryWithRetry('/api/ai/tts', {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ text: clean, language: langCode }),
            signal: controller.signal
          });
        }
        if (controller.signal.aborted || playbackSessionRef.current !== sessionId) return;

        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('audio')) {
          const blob = await res.blob();
          if (controller.signal.aborted || playbackSessionRef.current !== sessionId) return;
          const objectUrl = URL.createObjectURL(blob);
          audioUrlRef.current = objectUrl;
          const audio = getOrCreateAudio();
          audio.muted = false;
          audio.src = objectUrl;
          audio.onended = () => {
            if (playbackSessionRef.current === sessionId) {
              setSpeakingId((prev) => (prev === msgId ? null : prev));
            }
            if (audioUrlRef.current === objectUrl) {
              URL.revokeObjectURL(objectUrl);
              audioUrlRef.current = null;
            }
          };
          audio.onerror = () => {
            if (playbackSessionRef.current !== sessionId) return;
            speakWithBrowserVoice(msgId, clean, langCode, sessionId);
          };
          await audio.play();
          return;
        }
      } catch (err: any) {
        if (err?.name === 'AbortError' || playbackSessionRef.current !== sessionId) return;
      }
    }

    speakWithBrowserVoice(msgId, clean, langCode, sessionId);
  };

  // Seed & refresh localized welcome message whenever language changes
  useEffect(() => {
    const g = ASSISTANT_GREETINGS[language] || ASSISTANT_GREETINGS.en;
    setMessages((prev) => {
      if (prev.length === 0) {
        return [
          {
            id: 'welcome_seed',
            sender: 'assistant',
            text: g.welcome,
            spokenText: g.welcome,
            quickReplies: g.starters,
            language,
            time: 'Now'
          }
        ];
      }
      return prev.map((m) =>
        m.id === 'welcome_seed'
          ? {
              ...m,
              text: g.welcome,
              spokenText: g.welcome,
              quickReplies: g.starters,
              language
            }
          : m
      );
    });
  }, [language]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  useEffect(() => {
    if (shouldShow && isOpen) {
      fetch('/api/health').catch(() => {});
    }
  }, [shouldShow, isOpen]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  if (!shouldShow) return null;

  const activeCopy = ASSISTANT_GREETINGS[language] || ASSISTANT_GREETINGS.en;
  const activeUi = ASSISTANT_UI_LABELS[language] || ASSISTANT_UI_LABELS.en;

  const sendQuestion = async (rawQuery: string) => {
    const query = rawQuery.trim();
    if (!query || !token || loading) return;

    stopSpeaking();
    unlockAudioForPlayback();
    setInputText('');

    const userMsg: AssistantMessage = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text: query,
      language,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setLoading(true);

    try {
      const { res, data } = await fetchAuthWithRetry('/api/ai/voice-assistant', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          query,
          language,
          district: user?.district || 'Guntur',
          state: user?.state || 'Andhra Pradesh',
          role: user?.role || 'FARMER',
          history: nextHistory.slice(-4).map((m) => ({ sender: m.sender, text: m.text }))
        })
      });

      if (res.status === 401) {
        setMessages((prev) => [
          ...prev,
          {
            id: `auth_${Date.now()}`,
            sender: 'assistant',
            text: 'Your session expired. Please log out and log in again to use AI Voice Assistant.',
            language,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
        return;
      }

      if (!res.ok || !data?.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `srv_${Date.now()}`,
            sender: 'assistant',
            text: data?.message || 'Server is waking up or temporarily busy. Please tap again in a few seconds.',
            language,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
        return;
      }

      let replyText = String(data.reply || '').trim();
      let spoken = String(data?.spokenText || replyText).trim();
      let quickReplies: string[] = Array.isArray(data?.quickReplies) ? data.quickReplies : [];

      const needsClientTranslation = (val: string) => {
        if (language === 'en' || !val) return false;
        const latin = (val.match(/[A-Za-z]/g) || []).length;
        const nonAscii = (val.match(/[^\x00-\x7F]/g) || []).length;
        return nonAscii === 0 || latin > nonAscii * 0.4;
      };

      const isLocal =
        typeof window !== 'undefined' &&
        (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

      if (
        !isLocal &&
        language !== 'en' &&
        (needsClientTranslation(replyText) || quickReplies.some((q) => needsClientTranslation(String(q || ''))))
      ) {
        try {
          const trRes = await fetch('/api/translate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              targetLanguage: language,
              texts: [replyText, ...quickReplies]
            })
          });
          if (trRes.ok) {
            const trData = await trRes.json();
            if (Array.isArray(trData?.translations) && trData.translations.length >= 1) {
              replyText = trData.translations[0] || replyText;
              spoken = replyText;
              quickReplies = trData.translations.slice(1);
            }
          }
        } catch {
          // Keep original text if client translation fails
        }
      }

      const aiMsgId = `a_${Date.now()}`;
      const aiMsg: AssistantMessage = {
        id: aiMsgId,
        sender: 'assistant',
        text: replyText,
        spokenText: spoken,
        quickReplies,
        suggestedRoute: data?.suggestedRoute || '',
        language,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, aiMsg]);
      if (autoSpeak) {
        speakText(aiMsgId, spoken, language);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          sender: 'assistant',
          text: 'Network error contacting AgriSmart AI Voice Assistant. Please try again.',
          language,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Launcher Button */}
      {!isOpen && (
        <button
          type="button"
          translate="no"
          onClick={() => setIsOpen(true)}
          className="notranslate fixed bottom-5 right-5 z-40 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 text-white font-black px-4 py-3 rounded-full shadow-2xl border border-emerald-300/40 flex items-center gap-2.5 transition transform hover:scale-105 cursor-pointer"
          title={activeCopy.title}
        >
          <span className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
            <Mic className="w-4 h-4 text-emerald-100" />
          </span>
          <div className="text-left leading-tight pr-1">
            <div className="text-xs font-extrabold">{activeCopy.title}</div>
            <div className="text-[10px] text-emerald-100/90 font-semibold">{activeUi.launcherHint}</div>
          </div>
        </button>
      )}

      {/* Assistant Drawer Modal */}
      {isOpen && (
        <div
          translate="no"
          className="notranslate fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[420px] max-h-[82vh] bg-slate-900 text-slate-100 border border-emerald-500/40 rounded-3xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 px-4 py-3.5 border-b border-emerald-500/30 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-2xl bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0 shadow">
                <Bot className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-black text-white truncate">{activeCopy.title}</div>
                <div className="text-[10px] text-emerald-200/85 truncate">
                  {user?.district || 'All India'} &bull; 13 Indian Languages
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (autoSpeak) stopSpeaking();
                  setAutoSpeak(!autoSpeak);
                }}
                className={`p-1.5 rounded-xl border text-xs transition cursor-pointer ${
                  autoSpeak
                    ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                    : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
                title={autoSpeak ? 'Auto Voice Reply ON' : 'Auto Voice Reply OFF'}
              >
                {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setIsOpen(false);
                }}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                title="Close Assistant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 13-Language Selector Strip */}
          <div className="bg-slate-800/80 px-4 py-2 border-b border-slate-700/80 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 text-slate-300 font-semibold">
              <Globe className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{activeUi.languageLabel}</span>
            </div>
            <select
              value={language}
              onChange={(e) => {
                stopSpeaking();
                setLanguage(e.target.value as LanguageCode);
              }}
              aria-label="Select AI Voice Assistant language"
              className="bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1 text-xs font-bold text-amber-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} className="bg-slate-900 text-white">
                  {l.nativeName} ({l.name})
                </option>
              ))}
            </select>
          </div>

          {/* Conversation Feed */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-950/75">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap shadow ${
                    m.sender === 'user'
                      ? 'bg-emerald-700 text-white rounded-br-sm'
                      : 'bg-slate-800 border border-slate-700 text-slate-100 rounded-bl-sm'
                  }`}
                >
                  {m.sender === 'assistant' && (
                    <div className="flex items-center justify-between gap-3 mb-1 text-[10px] font-bold text-emerald-300">
                      <span className="flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> AgriSmart AI
                      </span>
                      {speakingId === m.id ? (
                        <button
                          key={`stop-${m.id}`}
                          type="button"
                          translate="no"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            stopSpeaking();
                          }}
                          className="notranslate inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-200 cursor-pointer"
                        >
                          <Square className="w-2.5 h-2.5 fill-current" />
                          <span>{activeUi.stop}</span>
                        </button>
                      ) : (
                        <button
                          key={`listen-${m.id}`}
                          type="button"
                          translate="no"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            void speakText(
                              m.id,
                              language !== m.language ? m.text : (m.spokenText || m.text),
                              language
                            );
                          }}
                          className="notranslate inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/30 text-emerald-200 cursor-pointer"
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>{activeUi.listen}</span>
                        </button>
                      )}
                    </div>
                  )}

                  <div>{m.text}</div>

                  {m.suggestedRoute && (
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeaking();
                        setIsOpen(false);
                        navigate(m.suggestedRoute!);
                      }}
                      className="mt-2 inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-2.5 py-1 rounded-xl text-[11px] transition cursor-pointer"
                    >
                      <span>{activeUi.openFeature}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}

                  <div className="text-[9px] text-slate-400 text-right mt-1">{m.time}</div>
                </div>

                {m.sender === 'assistant' && Array.isArray(m.quickReplies) && m.quickReplies.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-1.5 max-w-[92%]">
                    {m.quickReplies.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendQuestion(q)}
                        disabled={loading}
                        className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-slate-800/90 hover:bg-emerald-600/30 text-emerald-200 border border-emerald-500/30 transition cursor-pointer text-left"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-slate-800 border border-slate-700 rounded-2xl px-3.5 py-2 text-xs text-emerald-300 font-semibold animate-pulse">
                  {activeUi.thinking}
                </div>
              </div>
            )}
          </div>

          {/* Input & Mic Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(inputText);
            }}
            className="p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={activeCopy.placeholder}
              aria-label="Ask AI Voice Assistant"
              className="flex-1 bg-slate-800 border border-slate-700 rounded-2xl px-3.5 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <SpeechMicButton
              value={inputText}
              onResult={(spoken) => {
                setInputText(spoken);
                void sendQuestion(spoken);
              }}
              mode="replace"
              position="inline"
              size="md"
              dark
              ariaLabel="Speak to AI Voice Assistant"
            />
            <button
              type="submit"
              disabled={loading || !inputText.trim()}
              className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white p-2.5 rounded-2xl transition cursor-pointer"
              title="Send Question"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default MultilingualVoiceAssistant;
