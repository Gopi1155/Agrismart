import { LanguageCode } from '../context/LanguageContext';
import { getAuthHeaders } from './authFetch';

const translationCache = new Map<string, string>();

/**
 * Translates dynamic backend/telemetry strings (weather conditions, advisories,
 * live mandi market/crop names) into the active Indian language with in-memory caching.
 */
export async function translateTextsClient(
  texts: string[],
  language: LanguageCode
): Promise<string[]> {
  if (!language || language === 'en' || texts.length === 0) return texts;

  const isLocal =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  if (isLocal) return texts;

  const result = [...texts];
  const pendingIndices: number[] = [];
  const pendingTexts: string[] = [];

  texts.forEach((txt, idx) => {
    const clean = String(txt || '').trim();
    if (!clean) return;
    const key = `${language}::${clean}`;
    const cached = translationCache.get(key);
    if (cached) {
      result[idx] = cached;
    } else {
      pendingIndices.push(idx);
      pendingTexts.push(clean);
    }
  });

  if (pendingTexts.length === 0) return result;

  try {
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ targetLanguage: language, texts: pendingTexts })
    });
    if (!res.ok) return result;
    const data = await res.json();
    if (Array.isArray(data?.translations)) {
      data.translations.forEach((tr: string, i: number) => {
        const origIdx = pendingIndices[i];
        const cleanOrig = pendingTexts[i];
        const translated = String(tr || cleanOrig).trim();
        if (translated) {
          translationCache.set(`${language}::${cleanOrig}`, translated);
          result[origIdx] = translated;
        }
      });
    }
  } catch {
    // Keep original strings on transient translation failure.
  }

  return result;
}
