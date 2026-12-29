import { translateMixedTextToTarget } from './_translateHelpers.js';
import { requireAuthenticatedUser } from './_authGuard.js';

const SUPPORTED_CODES = new Set([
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

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  if (!(await requireAuthenticatedUser(req, res))) return;

  try {
    let bodyObj = req.body;
    if (typeof bodyObj === 'string') {
      try {
        bodyObj = JSON.parse(bodyObj);
      } catch {
        bodyObj = {};
      }
    }

    const targetLang = String(bodyObj?.targetLanguage || bodyObj?.language || 'en').trim().toLowerCase();
    const rawList = Array.isArray(bodyObj?.texts)
      ? bodyObj.texts
      : bodyObj?.text
        ? [bodyObj.text]
        : [];

    const items = rawList.slice(0, 8).map((item) => String(item || '').slice(0, 800));
    if (!SUPPORTED_CODES.has(targetLang) || targetLang === 'en' || items.length === 0) {
      return res.status(200).json({ success: true, translations: items });
    }

    const translations = await Promise.all(
      items.map((item) => translateMixedTextToTarget(item, targetLang))
    );

    return res.status(200).json({ success: true, translations });
  } catch (err) {
    return res.status(500).json({ success: false, message: err?.message || 'Translation failed' });
  }
}
