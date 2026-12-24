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
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(clean)}`;
    const resp = await fetch(url, { signal: AbortSignal.timeout(3000) });
    if (!resp.ok) return clean;
    const data = await resp.json();
    const parts = Array.isArray(data?.[0]) ? data[0] : null;
    if (!parts) return clean;
    const translated = parts.map((seg) => (Array.isArray(seg) ? seg[0] || '' : '')).join('').trim();
    return translated || clean;
  } catch {
    return clean;
  }
};

export const translateMixedTextToTarget = async (rawText, langCode) => {
  let text = String(rawText || '').trim();
  if (!text || !langCode || langCode === 'en') return text;

  text = text
    .replace(/°\s*C\b/gi, ' degrees Celsius')
    .replace(/\bkm\/h\b/gi, ' km per hour')
    .replace(/\/qtl\b/gi, ' per quintal');

  if (needsNativeScriptTranslation(text, langCode)) {
    text = await translateTextViaGoogle(text, langCode);
  }

  const latinSpans = Array.from(new Set(text.match(/[A-Za-z]{2,}(?:[\s/-]+[A-Za-z]{2,})*/g) || [])).slice(0, 6);
  if (latinSpans.length > 0) {
    const translatedSpans = await Promise.all(
      latinSpans.map(async (span) => [span, await translateTextViaGoogle(span, langCode)])
    );
    for (const [orig, tr] of translatedSpans) {
      if (tr && tr !== orig) {
        text = text.split(orig).join(tr);
      }
    }
  }
  return text;
};
