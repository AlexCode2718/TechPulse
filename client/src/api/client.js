function getCsrfToken() {
  const match = document.cookie.match(/(?:^|;\s*)csrf_token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export async function api(path, { method = 'GET', body, formData } = {}) {
  const headers = {};
  const token = getCsrfToken();
  if (token) headers['X-CSRF-Token'] = token;
  let payload;
  if (formData) {
    payload = formData;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  const res = await fetch(path, { method, headers, body: payload, credentials: 'same-origin' });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const error = new Error(data?.error?.message || `Ошибка запроса (${res.status})`);
    error.status = res.status;
    error.details = data?.error?.details;
    throw error;
  }
  return data;
}
