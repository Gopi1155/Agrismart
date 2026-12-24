const TTS_SUPPORTED_CODES = new Set([
  'en',
  'te',
  'hi',
  'ta',
  'kn',
  'ml',
  'mr',
  'bn',
  'gu',
  'pa',
  'or',
  'as',
  'ur'
]);

const needsNativeScriptTranslation = (text, langCode) => {
  const clean = String(text || '').trim();
  if (!clean || !langCode || langCode === 'en') return false;
  const latinCount = (clean.match(/[A-Za-z]/g) || []).length;
  const nonAsciiCount = (clean.match(/[^\x00-\x7F]/g) || []).length;
  return nonAsciiCount === 0 || latinCount > nonAsciiCount * 0.4;
};

const translateTextViaGoogle = async (text, targetLang) => {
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

const translateMixedTextToTarget = async (rawText, langCode) => {
  let text = String(rawText || '').trim();
  if (!text || langCode === 'en') return text;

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

// Maps Odia and Assamese scripts to supported phonetic Indic TTS engines
// so all 13 AgriSmart Indian languages speak aloud reliably.
const mapScriptForTts = (text, langCode) => {
  if (langCode === 'or') {
    const odiaSpecial = {
      0x0B5C: 'ड़',
      0x0B5D: 'ढ़',
      0x0B5F: 'य',
      0x0B71: 'व'
    };
    let devanagari = '';
    for (const ch of text) {
      const cp = ch.codePointAt(0);
      if (odiaSpecial[cp]) {
        devanagari += odiaSpecial[cp];
      } else if (cp >= 0x0B00 && cp <= 0x0B7F) {
        devanagari += String.fromCodePoint(cp - 0x0B00 + 0x0900);
      } else {
        devanagari += ch;
      }
    }
    return { ttsLang: 'hi', ttsText: devanagari };
  }
  if (langCode === 'as') {
    return {
      ttsLang: 'bn',
      ttsText: text.replace(/\u09F0/g, 'র').replace(/\u09F1/g, 'ব')
    };
  }
  return { ttsLang: langCode, ttsText: text };
};

const splitTtsChunks = (text, maxLen = 175) => {
  const cleaned = String(text || '')
    .replace(/[*#_`~>•]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return [];

  const chunks = [];
  let remaining = cleaned;
  while (remaining.length > 0 && chunks.length < 6) {
    if (remaining.length <= maxLen) {
      chunks.push(remaining);
      break;
    }
    const slice = remaining.slice(0, maxLen);
    let cut = Math.max(
      slice.lastIndexOf('।'),
      slice.lastIndexOf('.'),
      slice.lastIndexOf('?'),
      slice.lastIndexOf('!'),
      slice.lastIndexOf(',')
    );
    if (cut < 40) cut = slice.lastIndexOf(' ');
    if (cut < 20) cut = maxLen;
    chunks.push(remaining.slice(0, cut + 1).trim());
    remaining = remaining.slice(cut + 1).trim();
  }
  return chunks.filter(Boolean);
};

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    return res.status(204).end();
  }

  try {
    let bodyObj = req.body;
    if (typeof bodyObj === 'string') {
      try {
        bodyObj = JSON.parse(bodyObj);
      } catch {
        bodyObj = {};
      }
    }

    const rawText = bodyObj?.text ?? req.query?.text ?? '';
    const rawLang = bodyObj?.language ?? req.query?.language ?? req.query?.lang ?? 'en';
    const langCode = String(rawLang || 'en').trim().toLowerCase();

    if (!TTS_SUPPORTED_CODES.has(langCode)) {
      return res.status(422).json({
        success: false,
        unsupported: true,
        message: 'Server TTS audio is unavailable for this script.'
      });
    }

    const preparedText = await translateMixedTextToTarget(String(rawText || '').slice(0, 800), langCode);
    const { ttsLang, ttsText } = mapScriptForTts(preparedText, langCode);

    const chunks = splitTtsChunks(ttsText);
    if (chunks.length === 0) {
      return res.status(400).json({ success: false, message: 'Text is required for speech synthesis.' });
    }

    const audioBuffers = [];
    for (const chunk of chunks) {
      let chunkBuf = null;
      for (const clientName of ['tw-ob', 'gtx']) {
        try {
          const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=${clientName}&tl=${encodeURIComponent(ttsLang)}&q=${encodeURIComponent(chunk)}`;
          const ttsResp = await fetch(ttsUrl, {
            headers: { 'User-Agent': 'Mozilla/5.0' },
            signal: AbortSignal.timeout(5000)
          });
          if (ttsResp.ok) {
            const arr = await ttsResp.arrayBuffer();
            if (arr && arr.byteLength > 0) {
              chunkBuf = Buffer.from(arr);
              break;
            }
          }
        } catch {
          // Try next upstream TTS client
        }
      }
      if (chunkBuf) {
        audioBuffers.push(chunkBuf);
      }
    }

    if (audioBuffers.length === 0) {
      return res.status(502).json({ success: false, message: 'Could not generate speech audio.' });
    }

    const combined = Buffer.concat(audioBuffers);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', String(combined.length));
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(combined);
  } catch (err) {
    return res.status(500).json({ success: false, message: err?.message || 'TTS error' });
  }
}
