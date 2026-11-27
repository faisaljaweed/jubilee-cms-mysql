import axios from 'axios';

export const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL || 'https://jubilee-backend.vercel.app/api/v1';

const CSRF_STORAGE_KEY = 'jubilee_cms_csrf';
let csrfToken = sessionStorage.getItem(CSRF_STORAGE_KEY) || '';

export const setCsrfToken = (token) => {
  csrfToken = typeof token === 'string' ? token : '';
  if (csrfToken) sessionStorage.setItem(CSRF_STORAGE_KEY, csrfToken);
};

export const clearCsrfToken = () => {
  csrfToken = '';
  sessionStorage.removeItem(CSRF_STORAGE_KEY);
};

axios.defaults.withCredentials = true;
axios.interceptors.request.use((config) => {
  config.withCredentials = true;
  const method = (config.method || 'get').toLowerCase();
  if (csrfToken && !['get', 'head', 'options'].includes(method)) {
    config.headers['X-CSRF-Token'] = csrfToken;
  }
  return config;
});

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const method = (config.method || 'get').toLowerCase();
  if (csrfToken && !['get', 'head', 'options'].includes(method)) {
    config.headers['X-CSRF-Token'] = csrfToken;
  }
  return config;
});

export const postApi = {
  getAll: (params = {}) => api.get('/posts', { params }),
  getById: (id) => api.get(`/posts/${id}`),
  create: (formData) =>
    api.post('/posts', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id, formData) =>
    api.put(`/posts/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  remove: (id) => api.delete(`/posts/${id}`),
  uploadEditorFile: (file, onUploadProgress) => {
    const formData = new FormData();
    formData.append('file', file);

    return api.post('/posts/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    });
  },
};

export default api;
