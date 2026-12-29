const RENDER_AUTH_ME_URL = 'https://agrismart-0w25.onrender.com/api/auth/me';
const VERIFIED_TOKEN_TTL_MS = 5 * 60 * 1000;
const verifiedTokenCache = new Map();

/**
 * Enforces Bearer JWT authentication on Vercel serverless endpoints (/api/tts, /api/translate)
 * by validating tokens against the backend /api/auth/me endpoint with a short TTL cache.
 */
export async function requireAuthenticatedUser(req, res) {
  const authHeader = String(req.headers?.authorization || req.headers?.Authorization || '').trim();
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
    return false;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    res.status(401).json({ success: false, message: 'Not authorized, invalid token' });
    return false;
  }

  const cachedExpiry = verifiedTokenCache.get(token);
  if (cachedExpiry && cachedExpiry > Date.now()) {
    return true;
  }

  try {
    const authRes = await fetch(RENDER_AUTH_ME_URL, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(8000)
    });
    if (authRes.ok) {
      if (verifiedTokenCache.size > 500) verifiedTokenCache.clear();
      verifiedTokenCache.set(token, Date.now() + VERIFIED_TOKEN_TTL_MS);
      return true;
    }
    res.status(401).json({ success: false, message: 'Not authorized, session expired or invalid' });
    return false;
  } catch {
    res.status(503).json({ success: false, message: 'Authentication verification service temporarily unavailable' });
    return false;
  }
}
