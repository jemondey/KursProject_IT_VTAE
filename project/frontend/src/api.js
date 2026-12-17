// Все запросы идут через один адрес /api; браузер хранит сессионную cookie.
export async function api(path, options = {}) {
  const method = options.method || 'GET';
  const headers = { ...options.headers };
  if (method !== 'GET' && method !== 'HEAD') {
    const csrf = await api('/csrf');
    headers[csrf.headerName] = csrf.token;
  }
  let body = options.body;
  if (body && !(body instanceof URLSearchParams) && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }
  let response;
  try { response = await fetch('/api' + path, { method, headers, body, credentials: 'same-origin', cache: 'no-store' }); }
  catch { throw new Error('Не удалось подключиться к серверу'); }
  const raw = await response.text();
  let data;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = null; }
  if (!response.ok) {
    const error = new Error(data?.message || (response.status === 401 ? 'Войдите в аккаунт' : response.status === 403 ? 'Доступ запрещён' : 'Ошибка запроса: ' + response.status));
    error.status = response.status;
    if(path !== '/auth/login' && (response.status===401 || /Аккаунт заблокирован/.test(error.message))) {
      window.dispatchEvent(new CustomEvent('session-ended',{detail:error.message}));
    }
    throw error;
  }
  if(raw && data===null) throw new Error('Сервер вернул некорректный ответ');
  return data;
}
export async function uploadImage(file) {
  const body=new FormData(); body.append('file',file);
  return (await api('/media',{method:'POST',body})).url;
}
