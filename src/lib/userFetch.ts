// Custom fetch wrapper for user API calls with automatic token refresh
let isRefreshing = false;
let failedQueue: Array<{ resolve: () => void; reject: (error: any) => void }> = [];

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

export async function userFetch(url: string, options: RequestInit = {}) {
  console.log('User fetch called:', { url, method: options.method || 'GET' });

  // Check if body is FormData
  const isFormData = options.body instanceof FormData;
  console.log('Is FormData:', isFormData, 'Body type:', typeof options.body);

  // Ensure credentials are included
  const fetchOptions: RequestInit = {
    ...options,
    credentials: 'include',
    headers: {
      // Only add Content-Type if it's not FormData
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...options.headers,
    },
  };

  console.log('Final headers:', fetchOptions.headers);

  try {
    const response = await fetch(url, fetchOptions);
    
    console.log('User fetch response:', { 
      url, 
      status: response.status, 
      method: options.method || 'GET' 
    });

    // If response is successful, return it
    if (response.ok) {
      return response;
    }

    // If it's not a 401 error, return the error response
    if (response.status !== 401) {
      return response;
    }

    // If a refresh is already in progress, queue this request
    if (isRefreshing) {
      console.log('User fetch - Refresh already in progress, queuing request');
      return new Promise<Response>((resolve, reject) => {
        failedQueue.push({ 
          resolve: () => resolve(userFetch(url, options)), 
          reject 
        });
      });
    }

    isRefreshing = true;
    console.log('User fetch - Starting token refresh process');

    try {
      const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown';
      
      const refreshResponse = await fetch('/api/auth/refresh', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': userAgent,
        },
      });

      console.log('User fetch - Refresh response status:', refreshResponse.status);

      if (!refreshResponse.ok) {
        const refreshData = await refreshResponse.json();
        console.error('User fetch - Token refresh failed:', refreshData);
        throw new Error(refreshData.message || 'Token refresh failed');
      }

      const refreshData = await refreshResponse.json();
      console.log('User fetch - Refresh successful:', refreshData);

      if (!refreshData.success) {
        throw new Error(refreshData.message || 'Refresh token rejected');
      }

      console.log('User fetch - Refresh successful, retrying original request');
      processQueue(null);
      
      // Retry the original request
      return userFetch(url, options);
    } catch (refreshError: any) {
      console.error('User fetch - Token refresh failed:', refreshError.message);
      processQueue(refreshError);

      // Redirect to login page if running in browser
      if (typeof window !== 'undefined') {
        // Only redirect if it's not already on the login page to prevent infinite loops
        if (window.location.pathname !== '/login') {
          console.log('User fetch - Redirecting to login page due to token refresh failure');
          window.location.href = '/login';
        }
      }

      throw refreshError;
    } finally {
      isRefreshing = false;
      console.log('User fetch - Refresh process completed');
    }
  } catch (error) {
    console.error('User fetch - Request failed:', error);
    throw error;
  }
}

// Helper function for JSON responses
export async function userFetchJson<T = any>(url: string, options: RequestInit = {}): Promise<T> {
  const response = await userFetch(url, options);
  return response.json();
} 