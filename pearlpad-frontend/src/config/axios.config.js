import axios from 'axios';
import { clearAccessToken, getAccessToken, getAuthEpoch, setAccessToken } from '../api/tokenStore.js';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
    baseURL: BASE_URL,
    withCredentials: true
});

api.interceptors.request.use((config) => {
    const token = getAccessToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    };
    return config;
});

let refreshPromise = null;

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        if (!originalRequest) {
            return Promise.reject(error);
        }
        const isAuthEndpoint = 
            originalRequest?.url?.includes('/auth/login') ||
            originalRequest?.url?.includes('/auth/refresh');
        
        if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
            originalRequest._retry = true;

            try {
                if (!refreshPromise) {
                    const startEpoch = getAuthEpoch();
                    const currentRefresh = axios
                    .post(`${BASE_URL}/api/v1/auth/refresh`, {}, { withCredentials: true })
                    .then((res) => {
                        if (getAuthEpoch() !== startEpoch) {
                            throw new Error('Session changed while token refresh was pending');
                        }
                        const newAccessToken = res.data.accessToken;
                        setAccessToken(newAccessToken);
                        return newAccessToken
                    })
                    .catch((refreshError) => {
                        if (getAuthEpoch() === startEpoch) {
                            clearAccessToken();
                        }
                        throw refreshError;
                    })
                    .finally(() => {
                        if (refreshPromise === currentRefresh) {
                            refreshPromise = null;
                        }
                    });
                    refreshPromise = currentRefresh;
                }
                const newAccessToken = await refreshPromise;
                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                return api(originalRequest);
            } catch (refreshError) {
                clearAccessToken();
                return Promise.reject(refreshError);
            };
        };
        return Promise.reject(error);
    }
);

export default api;