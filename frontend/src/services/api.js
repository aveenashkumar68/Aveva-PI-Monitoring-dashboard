const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5050/api';
const TOKEN_KEY = 'plantpulse_auth_token';

export function getAuthToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function clearAuthToken() {
  sessionStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Basic ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    clearAuthToken();
    window.dispatchEvent(new Event('auth:unauthorized'));
  }

  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const err = await res.json();
      if (err?.message) message = err.message;
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(message);
  }

  return res.json();
}

export const api = {
  login: async (username, password) => {
    const data = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    sessionStorage.setItem(TOKEN_KEY, data.token);
    return data;
  },
  getDashboardSummary: () => request('/dashboard/summary'),
  getMachines: () => request('/machines'),
  getMachine: (id) => request(`/machines/${encodeURIComponent(id)}`),
  createMachine: (payload) =>
    request('/machines', { method: 'POST', body: JSON.stringify(payload) }),
  updateMachine: (id, payload) =>
    request(`/machines/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }),
  getLatestReadings: () => request('/sensor-readings/latest'),
  getMachineReadings: (machineId, { from, to, limit = 120 } = {}) => {
    const params = new URLSearchParams();
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    if (limit) params.set('limit', String(limit));
    const qs = params.toString();
    return request(`/sensor-readings/${encodeURIComponent(machineId)}${qs ? `?${qs}` : ''}`);
  },
  getAlerts: ({ machineId, severity, acknowledged, limit = 200 } = {}) => {
    const params = new URLSearchParams();
    if (machineId) params.set('machineId', machineId);
    if (severity) params.set('severity', severity);
    if (acknowledged !== undefined && acknowledged !== '') params.set('acknowledged', String(acknowledged));
    if (limit) params.set('limit', String(limit));
    const qs = params.toString();
    return request(`/alerts${qs ? `?${qs}` : ''}`);
  },
  getActiveAlerts: () => request('/alerts/active'),
  acknowledgeAlert: (id) =>
    request(`/alerts/${encodeURIComponent(id)}/acknowledge`, { method: 'PATCH' }),
  getDataSourceStatus: () => request('/data-sources/status'),
  setActiveDataSource: (sourceName) =>
    request('/data-sources/active', { method: 'POST', body: JSON.stringify({ sourceName }) }),
};
