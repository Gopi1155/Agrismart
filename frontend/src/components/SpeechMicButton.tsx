import React, { useId, useState, useEffect } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { useLanguage, LanguageCode } from '../context/LanguageContext';
import { useSpeechInput, SpeechInputErrorCode, SpeechMergeMode } from '../utils/useSpeechInput';

interface SpeechMicButtonProps {
  value: string;
  onResult: (nextValue: string) => void;
  mode?: SpeechMergeMode;
  ariaLabel?: string;
  position?: 'center' | 'top' | 'inline';
  size?: 'sm' | 'md';
  dark?: boolean;
  className?: string;
}

const getVoiceNotice = (language: LanguageCode, code: SpeechInputErrorCode): string => {
  if (language === 'te') {
    if (code === 'unsupported') return 'ఈ బ్రౌజర్‌లో వాయిస్ ఇన్‌పుట్ సపోర్ట్ లేదు.';
    if (code === 'permission-denied') return 'మైక్రోఫోన్ అనుమతి నిరాకరించబడింది.';
    if (code === 'no-speech') return 'మాటలు వినిపించలేదు. మళ్లీ ప్రయత్నించండి.';
    return 'వాయిస్ ఇన్‌పుట్ తీసుకోలేకపోయాము.';
  }
  if (language === 'hi') {
    if (code === 'unsupported') return 'इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं है।';
    if (code === 'permission-denied') return 'माइक्रोफ़ोन अनुमति अस्वीकार कर दी गई।';
    if (code === 'no-speech') return 'आवाज़ नहीं मिली। कृपया फिर बोलें।';
    return 'वॉइस इनपुट कैप्चर नहीं हो सका।';
  }
  if (code === 'unsupported') return 'Voice input is not supported in this browser. Please type manually.';
  if (code === 'permission-denied') return 'Microphone permission denied. Please allow mic access.';
  if (code === 'no-speech') return 'No speech detected. Please tap mic and speak clearly.';
  return 'Could not capture speech. Please try again.';
};

/**
 * Reusable microphone button wrapping useSpeechInput so any search bar
 * or manual text input supports hands-free voice entry alongside typing.
 */
const SpeechMicButton: React.FC<SpeechMicButtonProps> = ({
  value,
  onResult,
  mode = 'replace',
  ariaLabel = 'Speak to enter text',
  position = 'center',
  size = 'sm',
  dark = false,
  className = '',
}) => {
  const fieldKey = useId();
  const { language } = useLanguage();
  const [errorText, setErrorText] = useState<string | null>(null);

  const { activeField, toggleListening } = useSpeechInput({
    language,
    onResult: (_key, nextVal) => {
      setErrorText(null);
      onResult(nextVal);
    },
    onError: (code) => {
      setErrorText(getVoiceNotice(language, code));
    },
  });

  useEffect(() => {
    if (!errorText) return;
    const timer = setTimeout(() => setErrorText(null), 4000);
    return () => clearTimeout(timer);
  }, [errorText]);

  const isListening = activeField === fieldKey;

  const posClass =
    position === 'inline'
      ? 'relative'
      : position === 'top'
      ? 'absolute right-2 top-2'
      : 'absolute right-1.5 top-1/2 -translate-y-1/2';

  const padClass = size === 'sm' ? 'p-1.5 rounded-lg' : 'p-2 rounded-xl';
  const iconSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';

  const stateClass = isListening
    ? 'bg-rose-100 text-rose-700 ring-2 ring-rose-500 animate-pulse'
    : dark
    ? 'bg-slate-700/90 hover:bg-slate-600 text-emerald-300 border border-slate-600'
    : 'bg-emerald-50 hover:bg-emerald-100 text-[#16A34A] border border-emerald-200/80';

  const stopLabel =
    language === 'te' ? 'వాయిస్ ఇన్‌పుట్ ఆపండి' : language === 'hi' ? 'वॉइस इनपुट रोकें' : 'Stop voice input';
  const buttonLabel = isListening ? stopLabel : ariaLabel;

  return (
    <div className={`${posClass} z-10 flex items-center ${className}`}>
      <button
        type="button"
        onClick={() => {
          setErrorText(null);
          toggleListening(fieldKey, value, mode);
        }}
        aria-label={buttonLabel}
        aria-pressed={isListening}
        title={buttonLabel}
        className={`${padClass} ${stateClass} transition cursor-pointer flex items-center justify-center shadow-sm`}
      >
        {isListening ? (
          <MicOff className={iconSize} aria-hidden="true" />
        ) : (
          <Mic className={iconSize} aria-hidden="true" />
        )}
      </button>

      {errorText && (
        <div
          role="alert"
          className="absolute right-0 bottom-full mb-1.5 w-52 bg-rose-950 text-rose-100 border border-rose-500/60 text-[10px] font-bold px-2.5 py-1.5 rounded-xl shadow-lg pointer-events-none"
        >
          {errorText}
        </div>
      )}
    </div>
  );
};

export default SpeechMicButton;
