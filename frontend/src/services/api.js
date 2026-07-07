import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Response interceptor to catch and extract standardized error shapes
api.interceptors.response.use(
    (response) => response.data,
    (error) => {
        // If backend returns defined standardized error layout, extract it
        const parsedError = error.response?.data?.error || {
            code: 'CONNECTION_FAULT',
            message: error.message || 'Unable to establish server connection',
            details: null
        };
        return Promise.reject(parsedError);
    }
);

export const fetchNews = (params) => api.get('/news', { params });
export const fetchNewsSources = () => api.get('/news/sources');
export const fetchAnalyticsSummary = () => api.get('/analytics/summary');
export const registerAlertRule = (data) => api.post('/alerts/configure', data);
export const fetchAlertsStatus = () => api.get('/alerts/status');

export default api;
