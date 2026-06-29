import axios from 'axios';
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api' });
api.interceptors.request.use((config) => { const token = localStorage.getItem('accessToken'); if (token) config.headers.Authorization = `Bearer ${token}`; return config; });
api.interceptors.response.use((response) => response, async (error) => {
  const request = error.config;
  if (error.response?.status === 401 && !request._retried && localStorage.getItem('refreshToken')) {
    request._retried = true;
    try { const { data } = await axios.post(`${api.defaults.baseURL}/auth/refresh-token`, { refreshToken: localStorage.getItem('refreshToken') }); localStorage.setItem('accessToken', data.accessToken); localStorage.setItem('refreshToken', data.refreshToken); request.headers.Authorization = `Bearer ${data.accessToken}`; return api(request); }
    catch { localStorage.clear(); window.location.href = '/login'; }
  }
  return Promise.reject(error);
});
