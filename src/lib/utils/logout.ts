import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';

export const handleLogout = async (userType: 'admin' | 'helper' | 'user', router: AppRouterInstance) => {
  try {
    // Clear all client-side storage
    localStorage.clear();
    sessionStorage.clear();

    // Clear all caches
    if ('caches' in window) {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames.map(cacheName => caches.delete(cacheName))
      );
    }

    // Call appropriate logout endpoint
    if (userType === 'admin') {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          credentials: 'include', // Include cookies
        });
      } catch (error) {
        console.error('Admin logout request failed:', error);
      }
    } else {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          credentials: 'include',
        });
      } catch (error) {
        console.error('Auth logout request failed:', error);
      }
    }

    // Redirect to appropriate login page
    router.push(userType === 'admin' ? '/admin/login' : '/login');
  } catch (error) {
    console.error('Logout failed:', error);
    // Ensure we still redirect even if there's an error
    router.push(userType === 'admin' ? '/admin/login' : '/login');
  }
}; 