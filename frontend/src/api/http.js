import axios from 'axios';

const TOKEN_STORAGE_KEY = 'ticketforge_token';
const USER_STORAGE_KEY = 'ticketforge_user';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredSession(token, user) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export function clearStoredSession() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export class ApiClientError extends Error {
  constructor(message, { status = 500, errors = [] } = {}) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.errors = errors;
  }
}

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

http.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status || 500;
    const payload = error.response?.data;

    if (status === 401) {
      clearStoredSession();
    }

    const fieldErrors = Array.isArray(payload?.errors) ? payload.errors : [];
    const detailText =
      fieldErrors.length > 0
        ? `${payload.message} (${fieldErrors.map((e) => e.message).join(' ')})`
        : payload?.message || error.message || 'Request failed.';

    return Promise.reject(
      new ApiClientError(detailText, { status, errors: fieldErrors })
    );
  }
);

export default http;
