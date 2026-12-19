import { useState, useRef, useEffect, useCallback } from 'react';
import { LanguageCode } from '../context/LanguageContext';

export type SpeechInputErrorCode =
  | 'unsupported'
  | 'permission-denied'
  | 'no-speech'
  | 'generic';

export type SpeechMergeMode = 'replace' | 'append';

const SPEECH_LOCALE_MAP: Record<LanguageCode, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  te: 'te-IN',
  ta: 'ta-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  mr: 'mr-IN',
  bn: 'bn-IN',
  gu: 'gu-IN',
  pa: 'pa-IN',
  or: 'or-IN',
  as: 'as-IN',
  ur: 'ur-IN',
};

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

interface UseSpeechInputOptions {
  language: LanguageCode;
  onResult: (fieldKey: string, nextValue: string) => void;
  onError?: (code: SpeechInputErrorCode) => void;
}

function mergeTranscript(existingValue: string, spoken: string, mode: SpeechMergeMode): string {
  const cleanSpoken = spoken.trim();
  if (!cleanSpoken) return existingValue;
  if (mode === 'append') {
    const base = existingValue.trim();
    return base ? `${base}, ${cleanSpoken}` : cleanSpoken;
  }
  return cleanSpoken;
}

/**
 * Reusable Web Speech API dictation hook supporting all 13 AgriSmart Indian locales.
 */
export function useSpeechInput({ language, onResult, onError }: UseSpeechInputOptions) {
  const [activeField, setActiveField] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const onResultRef = useRef(onResult);
  const onErrorRef = useRef(onError);

  onResultRef.current = onResult;
  onErrorRef.current = onError;

  const isSupported = getSpeechRecognitionConstructor() !== null;

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors if recognition has already ended.
      }
      recognitionRef.current = null;
    }
    setActiveField(null);
  }, []);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore unmount cleanup errors.
        }
        recognitionRef.current = null;
      }
    };
  }, []);

  const toggleListening = useCallback(
    (fieldKey: string, existingValue = '', mode: SpeechMergeMode = 'replace') => {
      if (activeField === fieldKey) {
        stopListening();
        return;
      }

      const SpeechRecognitionCtor = getSpeechRecognitionConstructor();
      if (!SpeechRecognitionCtor) {
        onErrorRef.current?.('unsupported');
        return;
      }

      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore errors stopping previous field recognition.
        }
        recognitionRef.current = null;
      }

      try {
        const recognition = new SpeechRecognitionCtor();
        recognition.lang = SPEECH_LOCALE_MAP[language] || 'en-IN';
        recognition.interimResults = false;
        recognition.continuous = false;
        recognition.maxAlternatives = 1;

        recognition.onresult = (event) => {
          const spoken = Array.from(event.results || [])
            .map((res) => res?.[0]?.transcript?.trim() || '')
            .filter(Boolean)
            .join(' ')
            .trim();

          if (!spoken) return;
          onResultRef.current(fieldKey, mergeTranscript(existingValue, spoken, mode));
        };

        recognition.onerror = (event) => {
          const err = event?.error || '';
          if (err === 'aborted') return;
          if (err === 'not-allowed' || err === 'service-not-allowed') {
            onErrorRef.current?.('permission-denied');
          } else if (err === 'no-speech') {
            onErrorRef.current?.('no-speech');
          } else {
            onErrorRef.current?.('generic');
          }
          setActiveField(null);
        };

        recognition.onend = () => {
          recognitionRef.current = null;
          setActiveField((prev) => (prev === fieldKey ? null : prev));
        };

        recognitionRef.current = recognition;
        setActiveField(fieldKey);
        recognition.start();
      } catch {
        recognitionRef.current = null;
        setActiveField(null);
        onErrorRef.current?.('generic');
      }
    },
    [activeField, language, stopListening]
  );

  return {
    isSupported,
    activeField,
    toggleListening,
    stopListening,
  };
}
