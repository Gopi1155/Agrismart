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

/**
 * Performs fetch and retries once after a short delay if the backend/proxy returns
 * a transient wake-up status (502/503/504) or an empty body.
 */
export async function fetchAuthWithRetry(
  url: string,
  init: RequestInit,
  maxRetries = 2
): Promise<{ res: Response; data: any }> {
  let attempt = 0;
  let lastError: unknown = null;

  while (attempt <= maxRetries) {
    try {
      const res = await fetch(url, init);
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

    const delayMs = 2000 + attempt * 1500;
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    attempt += 1;
  }

  throw lastError instanceof Error ? lastError : new Error('Request failed');
}
