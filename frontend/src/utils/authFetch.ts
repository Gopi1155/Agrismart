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
