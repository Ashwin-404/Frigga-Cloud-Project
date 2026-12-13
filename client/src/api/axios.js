import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// Turn any API error into a readable string
export const errMsg = (e) =>
  e.response?.data?.errors?.map((x) => x.message).join(', ') ||
  e.response?.data?.message ||
  'Something went wrong. Is the server running?';

export default api;
