import axios from 'axios';

const getBaseUrl = () => {
  return 'http://127.0.0.1:8080/api/debug';
};

const apiClient = axios.create({
  baseURL: getBaseUrl(),
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request Interceptor: Perfect for adding Auth headers in the future
apiClient.interceptors.request.use(
  (config) => {
    // console.log(`🚀 Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Centralized error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message;
    console.error('❌ API Error:', message);
    return Promise.reject(error);
  }
);

export default apiClient;
