// Общая функция для запросов к backend. Cookie сессии хранит браузер.
export async function api(path, options = {}) {
  const method = options.method || 'GET';
  const headers = { ...options.headers };
  if (method !== 'GET' && method !== 'HEAD') {
    const csrf = await api('/csrf');
    headers[csrf.headerName] = csrf.token;
  }
  let body = options.body;
  if (body && !(body instanceof URLSearchParams)) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }
  const response = await fetch('/api' + path, { method, headers, body, credentials: 'same-origin', cache: 'no-store' });
  if (response.status === 204 || (response.ok && response.headers.get('content-length') === '0')) return null;
  const text = await response.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  if (!response.ok) {
    const error = new Error(data?.message || (response.status === 401 ? 'Войдите в аккаунт' : response.status === 403 ? 'Доступ запрещён' : 'Ошибка запроса: ' + response.status));
    error.status = response.status;
    throw error;
  }
  return data;
}
