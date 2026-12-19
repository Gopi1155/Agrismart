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

function pickSupportedAudioMime(): string {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return '';
  }
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/ogg'];
  return candidates.find((t) => MediaRecorder.isTypeSupported(t)) || '';
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read audio recording'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Reusable voice dictation hook supporting Web Speech API plus automatic
 * MediaRecorder -> /api/ai/transcribe-audio fallback for browsers where Web Speech
 * is unavailable or blocked (`service-not-allowed`).
 */
export function useSpeechInput({ language, onResult, onError }: UseSpeechInputOptions) {
  const [activeField, setActiveField] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const recorderRef = useRef<{
    recorder: MediaRecorder;
    stream: MediaStream;
    timer: ReturnType<typeof setTimeout>;
  } | null>(null);
  const speechApiBlockedRef = useRef(false);
  const onResultRef = useRef(onResult);
  const onErrorRef = useRef(onError);

  onResultRef.current = onResult;
  onErrorRef.current = onError;

  const canRecordAudio =
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined';

  const isSupported = getSpeechRecognitionConstructor() !== null || canRecordAudio;

  const stopRecorderOnly = useCallback(() => {
    const active = recorderRef.current;
    if (!active) return;
    clearTimeout(active.timer);
    if (active.recorder.state !== 'inactive') {
      try {
        active.recorder.stop();
      } catch {
        // Ignore stop errors.
      }
    } else {
      active.stream.getTracks().forEach((t) => t.stop());
    }
    recorderRef.current = null;
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors if recognition has already ended.
      }
      recognitionRef.current = null;
    }
    stopRecorderOnly();
    setActiveField(null);
  }, [stopRecorderOnly]);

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
      stopRecorderOnly();
    };
  }, [stopRecorderOnly]);

  const startMediaRecorderFallback = useCallback(
    async (fieldKey: string, existingValue: string, mode: SpeechMergeMode) => {
      if (!canRecordAudio) {
        onErrorRef.current?.('unsupported');
        return;
      }

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err: any) {
        const name = String(err?.name || '');
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
          onErrorRef.current?.('permission-denied');
        } else {
          onErrorRef.current?.('generic');
        }
        setActiveField(null);
        return;
      }

      try {
        const mimeType = pickSupportedAudioMime();
        const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
        const chunks: BlobPart[] = [];

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) chunks.push(ev.data);
        };

        recorder.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          setActiveField((prev) => (prev === fieldKey ? null : prev));

          if (chunks.length === 0) {
            onErrorRef.current?.('no-speech');
            return;
          }

          try {
            const blob = new Blob(chunks, { type: recorder.mimeType || mimeType || 'audio/webm' });
            const audioBase64 = await blobToDataUrl(blob);
            const token = localStorage.getItem('agrismart_token');
            const resp = await fetch('/api/ai/transcribe-audio', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                ...(token ? { Authorization: `Bearer ${token}` } : {})
              },
              body: JSON.stringify({
                audioBase64,
                mimeType: blob.type || 'audio/webm',
                language
              })
            });
            const data = await resp.json().catch(() => null);
            const spoken = String(data?.transcript || '').trim();
            if (!resp.ok || !data?.success) {
              onErrorRef.current?.('generic');
              return;
            }
            if (!spoken) {
              onErrorRef.current?.('no-speech');
              return;
            }
            onResultRef.current(fieldKey, mergeTranscript(existingValue, spoken, mode));
          } catch {
            onErrorRef.current?.('generic');
          }
        };

        const timer = setTimeout(() => {
          if (recorder.state !== 'inactive') {
            try {
              recorder.stop();
            } catch {
              // Ignore timer stop errors.
            }
          }
          recorderRef.current = null;
        }, 9000);

        recorderRef.current = { recorder, stream, timer };
        setActiveField(fieldKey);
        recorder.start();
      } catch {
        stream.getTracks().forEach((t) => t.stop());
        setActiveField(null);
        onErrorRef.current?.('generic');
      }
    },
    [canRecordAudio, language]
  );

  const toggleListening = useCallback(
    (fieldKey: string, existingValue = '', mode: SpeechMergeMode = 'replace') => {
      if (activeField === fieldKey) {
        stopListening();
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
      stopRecorderOnly();

      const SpeechRecognitionCtor = getSpeechRecognitionConstructor();
      if (!SpeechRecognitionCtor || speechApiBlockedRef.current) {
        void startMediaRecorderFallback(fieldKey, existingValue, mode);
        return;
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
          recognitionRef.current = null;
          setActiveField(null);
          if (err === 'aborted') return;
          if (err === 'not-allowed' || err === 'service-not-allowed' || err === 'network' || err === 'audio-capture') {
            speechApiBlockedRef.current = true;
            void startMediaRecorderFallback(fieldKey, existingValue, mode);
            return;
          }
          if (err === 'no-speech') {
            onErrorRef.current?.('no-speech');
          } else {
            onErrorRef.current?.('generic');
          }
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
        speechApiBlockedRef.current = true;
        void startMediaRecorderFallback(fieldKey, existingValue, mode);
      }
    },
    [activeField, language, startMediaRecorderFallback, stopListening, stopRecorderOnly]
  );

  return {
    isSupported,
    activeField,
    toggleListening,
    stopListening,
  };
}
