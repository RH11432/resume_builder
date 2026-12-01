import axios from 'axios';

const TOKEN_KEY = 'rb_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach the JWT to every request
api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token is rejected, log the user out
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && tokenStore.get()) {
      tokenStore.clear();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export function errorMessage(err) {
  return err.response?.data?.message || err.message || 'Something went wrong';
}

// --- Endpoint helpers ---
export const authApi = {
  register: (data) => api.post('/auth/register', data).then((r) => r.data),
  login: (data) => api.post('/auth/login', data).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

export const resumeApi = {
  list: () => api.get('/resumes').then((r) => r.data.resumes),
  get: (id) => api.get(`/resumes/${id}`).then((r) => r.data.resume),
  create: (data) => api.post('/resumes', data).then((r) => r.data.resume),
  update: (id, data) => api.put(`/resumes/${id}`, data).then((r) => r.data.resume),
  remove: (id) => api.delete(`/resumes/${id}`).then((r) => r.data),
  duplicate: (id) => api.post(`/resumes/${id}/duplicate`).then((r) => r.data.resume),
};

export default api;
