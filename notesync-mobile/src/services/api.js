import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApiBaseUrl } from '../utils/helpers';

const API_BASE_URL = getApiBaseUrl();

let onUnauthorized = null;

export function setOnUnauthorized(callback) {
  onUnauthorized = callback;
}

async function request(path, { method = 'GET', body, params, headers = {}, responseType } = {}) {
  const url = buildUrl(path, params);
  const finalHeaders = await buildHeaders(headers, body instanceof FormData);

  const res = await fetch(url, {
    method,
    headers: finalHeaders,
    body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && onUnauthorized) {
    onUnauthorized();
  }

  if (!res.ok) {
    const text = await res.text();
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { error: text || 'Request failed' };
    }
    const error = new Error(parsed.error || `Request failed with status ${res.status}`);
    error.status = res.status;
    error.data = parsed;
    throw error;
  }

  if (responseType === 'blob') {
    return await res.blob();
  }

  if (responseType === 'text') {
    return await res.text();
  }

  // default JSON
  return await res.json();
}

function buildUrl(path, params) {
  const base = API_BASE_URL.replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  if (!params || Object.keys(params).length === 0) {
    return `${base}${cleanPath}`;
  }
  const usp = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    usp.append(key, String(value));
  });
  return `${base}${cleanPath}?${usp.toString()}`;
}

async function buildHeaders(extraHeaders = {}, isFormData = false) {
  const headers = {
    Accept: 'application/json',
    ...extraHeaders,
  };

  if (!isFormData && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  try {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // ignore storage errors
  }

  return headers;
}

const auth = {
  register: async (data) => {
    return await request('/auth/register', { method: 'POST', body: data });
  },
  login: async (data) => {
    return await request('/auth/login', { method: 'POST', body: data });
  },
  getProfile: async () => {
    return await request('/auth/profile', { method: 'GET' });
  },
  updateProfile: async (data) => {
    return await request('/auth/profile', { method: 'PUT', body: data });
  },
};

const upload = {
  uploadResource: async (formData) => {
    return await request('/upload', {
      method: 'POST',
      body: formData,
      headers: {
        // Let fetch/React Native set proper multipart boundaries
      },
    });
  },
};

const resources = {
  getAll: async (params = {}) => {
    return await request('/resources', { method: 'GET', params });
  },
  getById: async (id) => {
    return await request(`/resources/${id}`, { method: 'GET' });
  },
  download: async (id, asFile = false) => {
    const path = `/resources/${id}/download${asFile ? '?direct=1' : ''}`;
    return await request(path, {
      method: 'POST',
      responseType: asFile ? 'blob' : 'json',
    });
  },
  rate: async (id, rating, comment) => {
    return await request(`/resources/${id}/rate`, {
      method: 'POST',
      body: { rating, comment },
    });
  },
};

const analytics = {
  getUserAnalytics: async () => {
    return await request('/analytics/user', { method: 'GET' });
  },
};

const admin = {
  getAdminReviews: async () => {
    return await request('/admin/reviews', { method: 'GET' });
  },
  approveReview: async (id) => {
    return await request(`/admin/approve/${id}`, { method: 'POST' });
  },
  rejectReview: async (id) => {
    return await request(`/admin/reject/${id}`, { method: 'POST' });
  },
};

export default {
  ...auth,
  ...upload,
  ...resources,
  ...analytics,
  ...admin,
};
