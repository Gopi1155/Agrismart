const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

export const needsNativeScriptTranslation = (text, langCode) => {
  const clean = String(text || '').trim();
  if (!clean || !langCode || langCode === 'en') return false;
  const latinCount = (clean.match(/[A-Za-z]/g) || []).length;
  const nonAsciiCount = (clean.match(/[^\x00-\x7F]/g) || []).length;
  return nonAsciiCount === 0 || latinCount > nonAsciiCount * 0.4;
};

export const translateTextViaGoogle = async (text, targetLang) => {
  const clean = String(text || '').trim();
  if (!clean || !targetLang || targetLang === 'en') return clean;

  // 1) Primary: Google Translate single endpoint (with browser User-Agent)
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(clean)}`;
    const resp = await fetch(url, {
      headers: { 'User-Agent': BROWSER_UA, Accept: 'application/json' },
      signal: AbortSignal.timeout(5000)
    });
    if (resp.ok) {
      const data = await resp.json();
      const parts = Array.isArray(data?.[0]) ? data[0] : null;
      if (parts) {
        const translated = parts.map((seg) => (Array.isArray(seg) ? seg[0] || '' : '')).join('').trim();
        if (translated && translated.toLowerCase() !== clean.toLowerCase()) return translated;
      }
    }
  } catch {
    // Try secondary endpoint
  }

  // 2) Secondary: Google clients5 Chrome extension endpoint
  try {
    const url = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=auto&tl=${encodeURIComponent(targetLang)}&q=${encodeURIComponent(clean)}`;
    const resp = await fetch(url, {
      headers: { 'User-Agent': BROWSER_UA, Accept: 'application/json' },
      signal: AbortSignal.timeout(5000)
    });
    if (resp.ok) {
      const data = await resp.json();
      let translated = '';
      if (Array.isArray(data?.[0])) {
        translated = String(data[0][0] || '').trim();
      } else if (Array.isArray(data)) {
        translated = String(data[0] || '').trim();
      }
      if (translated && translated.toLowerCase() !== clean.toLowerCase()) return translated;
    }
  } catch {
    // Try tertiary endpoint
  }

  // 3) Tertiary: MyMemory public REST translator (supports all 13 Indian ISO codes)
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean.slice(0, 480))}&langpair=${encodeURIComponent(`en|${targetLang}`)}`;
    const resp = await fetch(url, {
      headers: { 'User-Agent': BROWSER_UA, Accept: 'application/json' },
      signal: AbortSignal.timeout(5500)
    });
    if (resp.ok) {
      const data = await resp.json();
      const translated = String(data?.responseData?.translatedText || '').trim();
      if (
        translated &&
        !/MYMEMORY WARNING/i.test(translated) &&
        translated.toLowerCase() !== clean.toLowerCase()
      ) {
        return translated;
      }
    }
  } catch {
    // Return original if all translation providers fail
  }

  return clean;
};

export const translateMixedTextToTarget = async (rawText, langCode, options = {}) => {
  let text = String(rawText || '').trim();
  if (!text || !langCode || langCode === 'en') return text;

  const workText = options?.forSpeech
    ? text
        .replace(/°\s*C\b/gi, ' degrees Celsius')
        .replace(/\bkm\/h\b/gi, ' km per hour')
        .replace(/\/qtl\b/gi, ' per quintal')
    : text;

  let result = workText;
  if (needsNativeScriptTranslation(result, langCode)) {
    const translatedWhole = await translateTextViaGoogle(result, langCode);
    if (translatedWhole !== result) {
      result = translatedWhole;
    } else if (options?.forSpeech) {
      // Do not keep artificial unit expansions if translation failed
      result = text;
    }
  }

  const latinSpans = Array.from(new Set(result.match(/[A-Za-z]{2,}(?:[\s/-]+[A-Za-z]{2,})*/g) || [])).slice(0, 6);
  if (latinSpans.length > 0) {
    const translatedSpans = await Promise.all(
      latinSpans.map(async (span) => [span, await translateTextViaGoogle(span, langCode)])
    );
    for (const [orig, tr] of translatedSpans) {
      if (tr && tr !== orig) {
        result = result.split(orig).join(tr);
      }
    }
  }
  return result;
};
