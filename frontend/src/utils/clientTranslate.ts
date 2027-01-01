import { LanguageCode } from '../context/LanguageContext';
import { getAuthHeaders } from './authFetch';

const STORAGE_CACHE_KEY = 'agrismart_tr_cache_v1';
const MAX_CACHE_ENTRIES = 800;
const translationCache = new Map<string, string>();
let cacheHydrated = false;
let persistTimer: ReturnType<typeof setTimeout> | null = null;

const hydrateCache = () => {
  if (cacheHydrated || typeof window === 'undefined') return;
  cacheHydrated = true;
  try {
    const raw = localStorage.getItem(STORAGE_CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      Object.entries(parsed).forEach(([k, v]) => {
        if (typeof v === 'string' && v) translationCache.set(k, v);
      });
    }
  } catch {
    // Ignore malformed localStorage cache
  }
};

const scheduleCachePersist = () => {
  if (typeof window === 'undefined') return;
  if (persistTimer) clearTimeout(persistTimer);
  persistTimer = setTimeout(() => {
    try {
      while (translationCache.size > MAX_CACHE_ENTRIES) {
        const firstKey = translationCache.keys().next().value;
        if (!firstKey) break;
        translationCache.delete(firstKey);
      }
      const obj: Record<string, string> = {};
      translationCache.forEach((v, k) => {
        obj[k] = v;
      });
      localStorage.setItem(STORAGE_CACHE_KEY, JSON.stringify(obj));
    } catch {
      // Ignore storage quota errors
    }
  }, 300);
};

export const getCachedTranslation = (text: string, language: LanguageCode): string | undefined => {
  if (!language || language === 'en') return text;
  hydrateCache();
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return undefined;
  return translationCache.get(`${language}::${clean}`);
};

const saveCachedTranslation = (language: LanguageCode, cleanOrig: string, translated: string) => {
  if (!cleanOrig || !translated) return;
  hydrateCache();
  translationCache.set(`${language}::${cleanOrig}`, translated);
  scheduleCachePersist();
};

const fetchSingleGtx = async (text: string, language: LanguageCode): Promise<string> => {
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(
      language
    )}&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url);
    if (!res.ok) return text;
    const data = await res.json();
    if (Array.isArray(data?.[0])) {
      const joined = data[0].map((seg: any) => (Array.isArray(seg) ? seg[0] || '' : '')).join('').trim();
      return joined || text;
    }
  } catch {
    // Fallback below
  }
  return text;
};

const translateBatchViaGtx = async (batch: string[], language: LanguageCode): Promise<string[] | null> => {
  if (batch.length === 0) return [];
  if (batch.length === 1) {
    const single = await fetchSingleGtx(batch[0], language);
    return [single];
  }

  try {
    const joined = batch.join('\n');
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(
      language
    )}&dt=t&q=${encodeURIComponent(joined)}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    if (!Array.isArray(data?.[0])) return null;
    const fullTranslated = data[0].map((seg: any) => (Array.isArray(seg) ? seg[0] || '' : '')).join('');
    const lines = fullTranslated.split('\n').map((l: string) => l.trim());
    if (lines.length === batch.length) {
      return lines.map((line: string, i: number) => line || batch[i]);
    }
    // Line count mismatch guard: translate items individually to guarantee 1-to-1 alignment
    return await Promise.all(batch.map((item) => fetchSingleGtx(item, language)));
  } catch {
    return null;
  }
};

const translateBatchViaApi = async (batch: string[], language: LanguageCode): Promise<string[] | null> => {
  const isLocal =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  const hasToken = typeof window !== 'undefined' && Boolean(localStorage.getItem('agrismart_token'));
  if (isLocal || !hasToken) return null;

  try {
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ targetLanguage: language, texts: batch.slice(0, 8) })
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (Array.isArray(data?.translations)) {
      return batch.map((orig, i) => String(data.translations[i] || orig).trim());
    }
  } catch {
    // Ignore transient failure
  }
  return null;
};

/**
 * Translates UI text, dynamic backend telemetry, weather advisories,
 * and mandi items into any of the 13 Indian languages with persistent caching.
 */
export async function translateTextsClient(
  texts: string[],
  language: LanguageCode
): Promise<string[]> {
  if (!language || language === 'en' || texts.length === 0) return texts;
  hydrateCache();

  const result = [...texts];
  const pendingUnique: string[] = [];
  const pendingMap = new Map<string, number[]>();

  texts.forEach((txt, idx) => {
    const clean = String(txt || '').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const cached = translationCache.get(`${language}::${clean}`);
    if (cached) {
      result[idx] = cached;
      return;
    }
    const existing = pendingMap.get(clean);
    if (existing) {
      existing.push(idx);
    } else {
      pendingMap.set(clean, [idx]);
      pendingUnique.push(clean);
    }
  });

  if (pendingUnique.length === 0) return result;

  // Split into safe newline-delimited chunks (<= 12 strings or ~1100 chars per request)
  const chunks: string[][] = [];
  let currChunk: string[] = [];
  let currChars = 0;

  for (const item of pendingUnique) {
    if (currChunk.length >= 12 || (currChunk.length > 0 && currChars + item.length > 1100)) {
      chunks.push(currChunk);
      currChunk = [];
      currChars = 0;
    }
    currChunk.push(item);
    currChars += item.length + 1;
  }
  if (currChunk.length > 0) chunks.push(currChunk);

  await Promise.all(
    chunks.map(async (chunk) => {
      let translatedList = await translateBatchViaGtx(chunk, language);
      if (!translatedList) {
        translatedList = await translateBatchViaApi(chunk.slice(0, 8), language);
      }
      if (!translatedList) return;

      chunk.forEach((cleanOrig, i) => {
        const translated = String(translatedList?.[i] || cleanOrig).trim();
        if (translated) {
          saveCachedTranslation(language, cleanOrig, translated);
          const indices = pendingMap.get(cleanOrig) || [];
          indices.forEach((origIdx) => {
            result[origIdx] = translated;
          });
        }
      });
    })
  );

  return result;
}
