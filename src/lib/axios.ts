import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: '/api',
  withCredentials: true, // Sends cookies including refreshToken
});

// Track refresh state and queued requests
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve();
    }
  });
  failedQueue = [];
};

axiosInstance.interceptors.response.use(
  response => response,
  async error => {
    const originalRequest = error.config;

    console.log('Axios interceptor triggered:', {
      url: originalRequest.url,
      status: error.response?.status,
      method: originalRequest.method,
      isRetry: originalRequest._retry
    });

    // If error is not 401 or request already retried, reject immediately
    if (error.response?.status !== 401 || originalRequest._retry) {
      console.log('Axios interceptor - Not handling (not 401 or already retried)');
      return Promise.reject(error);
    }

    // If a refresh is already in progress, queue this request
    if (isRefreshing) {
      console.log('Axios interceptor - Refresh already in progress, queuing request');
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then(() => axiosInstance(originalRequest))
        .catch(err => Promise.reject(err));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    console.log('Axios interceptor - Starting token refresh process');

    try {
      const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown';

      // Determine if this is an admin or user request
      const isAdminRequest = originalRequest.url?.startsWith('/admin/');
      const isUserRequest = originalRequest.url?.startsWith('/user/') || 
                           originalRequest.url?.startsWith('/helper/') || 
                           originalRequest.url?.startsWith('/auth/');
      const refreshEndpoint = isAdminRequest ? '/admin/refresh' : '/auth/refresh';

      console.log('Axios interceptor - Attempting to refresh token...', { 
        isAdminRequest, 
        isUserRequest, 
        url: originalRequest.url,
        refreshEndpoint,
        userAgent
      });
      
      const response = await axiosInstance.post(
        refreshEndpoint,
        {},
        {
          headers: {
            'User-Agent': userAgent,
          },
        }
      );

      console.log('Axios interceptor - Refresh response:', response.data);

      // Check if refresh was successful - the endpoint returns { success: true, message, accessToken, refreshToken }
      if (!response.data.success || !response.data.accessToken) {
        throw new Error('Refresh token rejected');
      }

      console.log('Axios interceptor - Refresh successful, retrying original request');
      // Retry the original request
      processQueue(null);
      return axiosInstance(originalRequest);
    } catch (refreshError: any) {
      console.error('Axios interceptor - Token refresh failed:', refreshError?.response?.data || refreshError.message);
      processQueue(refreshError);

      // Check if the error is due to no refresh token (401 with specific message)
      const isNoRefreshToken = refreshError?.response?.status === 401 && 
        (refreshError?.response?.data?.message === 'No refresh token provided' ||
         refreshError?.response?.data?.message === 'Token refresh failed' ||
         refreshError?.response?.data?.message === 'Invalid refresh token');

      // Redirect to appropriate login page if running in browser
      if (typeof window !== 'undefined') {
        const isAdminRequest = originalRequest.url?.startsWith('/admin/');
        const isUserRequest = originalRequest.url?.startsWith('/user/') || 
                             originalRequest.url?.startsWith('/helper/') || 
                             originalRequest.url?.startsWith('/auth/');
        const loginPath = isAdminRequest ? '/admin/login' : '/login';
        
        // Only redirect if it's not already on the login page to prevent infinite loops
        if (window.location.pathname !== loginPath) {
          console.log('Axios interceptor - Redirecting to login page due to token refresh failure', {
            isAdminRequest,
            isUserRequest,
            currentPath: window.location.pathname,
            loginPath,
            refreshError: refreshError?.response?.data
          });
          window.location.href = loginPath;
        } else {
          console.log('Axios interceptor - Already on login page, not redirecting to prevent infinite loop');
        }
      }

      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
      console.log('Axios interceptor - Refresh process completed');
    }
  }
);

export default axiosInstance;
