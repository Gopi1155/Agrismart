export function getAuthHeaders(includeJson = true): Record<string, string> {
  const token = localStorage.getItem('agrismart_token');
  const headers: Record<string, string> = {};
  if (includeJson) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

/**
 * Safely parses a Response body as JSON without throwing "Unexpected end of JSON input"
 * when an upstream proxy or waking server returns an empty or HTML body.
 */
export async function safeReadJson<T = any>(res: Response): Promise<T | null> {
  const rawText = await res.text().catch(() => '');
  const trimmed = rawText.trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    return null;
  }
}

const RENDER_BACKEND_ORIGIN = 'https://agrismart-0w25.onrender.com';

const getDirectRenderUrl = (url: string): string | null => {
  if (typeof window === 'undefined' || !url.startsWith('/api/')) return null;
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') return null;
  return `${RENDER_BACKEND_ORIGIN}${url}`;
};

/**
 * Performs fetch and retries after a short delay if the backend/proxy returns
 * a transient wake-up status (502/503/504) or non-JSON gateway timeout page.
 * On hosted deployments, retries fall back directly to Render to bypass Vercel's proxy timeout.
 */
export async function fetchAuthWithRetry(
  url: string,
  init: RequestInit,
  maxRetries = 2
): Promise<{ res: Response; data: any }> {
  const directRenderUrl = getDirectRenderUrl(url);
  let attempt = 0;
  let lastError: unknown = null;

  while (attempt <= maxRetries) {
    const targetUrl = attempt > 0 && directRenderUrl ? directRenderUrl : url;
    try {
      const res = await fetch(targetUrl, init);
      const data = await safeReadJson(res);
      const isTransientGateway =
        res.status === 502 || res.status === 503 || res.status === 504 || (!data && res.status >= 500);

      if (!isTransientGateway || attempt === maxRetries) {
        return { res, data };
      }
    } catch (err) {
      lastError = err;
      if (attempt === maxRetries) {
        throw lastError;
      }
    }

    const delayMs = attempt === 0 && directRenderUrl ? 600 : 2500 + attempt * 1500;
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    attempt += 1;
  }

  throw lastError instanceof Error ? lastError : new Error('Request failed');
}

/**
 * Fetches a binary endpoint (such as MP3 speech audio) with automatic fallback to Render
 * when Vercel's proxy returns a transient gateway error.
 */
export async function fetchBinaryWithRetry(
  url: string,
  init: RequestInit
): Promise<Response> {
  const directRenderUrl = getDirectRenderUrl(url);
  let res = await fetch(url, init);
  if ((!res.ok && res.status >= 500) && directRenderUrl) {
    res = await fetch(directRenderUrl, init);
  }
  return res;
}
