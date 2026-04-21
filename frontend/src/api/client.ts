import axios from 'axios';

const baseConfig = {
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
};

export const apiClientRaw = axios.create(baseConfig);
const apiClient = axios.create(baseConfig);

apiClient.interceptors.response.use(
  (response) => {
    // Unwrap { data: ... } envelope if present
    if (response.data && typeof response.data === 'object' && 'data' in response.data && !Array.isArray(response.data)) {
      response.data = response.data.data;
    }
    return response;
  },
  (error) => {
    const requestUrl = String(error.config?.url || '');
    const isAuthEndpoint =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/register') ||
      requestUrl.includes('/auth/me');
    if (error.response?.status === 401 && !isAuthEndpoint && window.location.pathname !== '/login') {
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
