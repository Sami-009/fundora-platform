const API_BASE = '/api';

const getToken = () => localStorage.getItem('fundora_token');

export const setStoredToken = (token) => {
  if (token) {
    localStorage.setItem('fundora_token', token);
  } else {
    localStorage.removeItem('fundora_token');
  }
};

async function request(path, options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (options.responseType === 'blob') {
    if (!response.ok) {
      throw new Error(`Download failed (${response.status})`);
    }
    return response.blob();
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    if (response.status === 401 && !path.startsWith('/auth/login') && !path.startsWith('/auth/register')) {
      setStoredToken(null);
      window.dispatchEvent(new CustomEvent('fundora:unauthorized'));
    }
    const err = new Error(data?.error || `Request failed with status ${response.status}`);
    err.status = response.status;
    err.code = data?.code;
    err.details = data?.details;
    throw err;
  }

  return data;
}

export const api = {
  get: (path) => request(path, { method: 'GET' }),
  post: (path, body) =>
    request(path, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body ?? {}),
    }),
  put: (path, body) =>
    request(path, {
      method: 'PUT',
      body: JSON.stringify(body ?? {}),
    }),
  patch: (path, body) =>
    request(path, {
      method: 'PATCH',
      body: JSON.stringify(body ?? {}),
    }),
  delete: (path) => request(path, { method: 'DELETE' }),
  download: (path) => request(path, { method: 'GET', responseType: 'blob' }),
};
