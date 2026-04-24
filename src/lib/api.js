import axios from 'axios';

const api = axios.create({
  baseURL: '',   // Same origin — Next.js API routes at /api/...
  timeout: 20000,
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err.response?.data?.message || err.message || 'An unexpected error occurred.';
    return Promise.reject(new Error(message));
  }
);

export default api;
