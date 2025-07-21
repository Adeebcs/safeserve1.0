'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import AdminSidebar from '@/components/AdminSidebar';
import { HomeIcon, WrenchScrewdriverIcon, TagIcon, ShoppingCartIcon, UsersIcon } from '@heroicons/react/24/outline';
import axios from '@/lib/axios';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/admin', icon: HomeIcon },
    { name: 'Services', href: '/admin/services', icon: WrenchScrewdriverIcon },
    { name: 'Categories', href: '/admin/categories', icon: TagIcon },
    { name: 'Orders', href: '/admin/orders', icon: ShoppingCartIcon },
    { name: 'Users', href: '/admin/users', icon: UsersIcon },
  ];

  useEffect(() => {
    const checkAuth = async () => {
      // Don't check auth if we're on the login page
      if (pathname === '/admin/login') {
        setIsLoading(false);
        setIsAuthenticated(false);
        return;
      }

      try {
        console.log('Admin layout: Checking authentication...');
        const response = await axios.get('/admin/me');

        if (response.data.success) {
          console.log('Admin layout: Authentication successful');
          setIsAuthenticated(true);
        } else {
          console.log('Admin layout: Authentication failed - no success');
          setIsAuthenticated(false);
          // If not authenticated and not on login page, redirect to login
          if (pathname !== '/admin/login') {
            console.log('Admin layout: Redirecting to login');
            router.push('/admin/login');
            return;
          }
        }
      } catch (error) {
        console.error('Admin layout: Auth check failed:', error);
        setIsAuthenticated(false);
        if (pathname !== '/admin/login') {
          console.log('Admin layout: Redirecting to login due to error');
          router.push('/admin/login');
          return;
        }
      }
      
      setIsLoading(false);
    };

    // Add a small delay to prevent race conditions with login
    const timeoutId = setTimeout(checkAuth, 200);
    return () => clearTimeout(timeoutId);
  }, [pathname, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex min-h-screen bg-gray-100">
      <AdminSidebar />
      <main className="flex-1 p-8">
        {children}
      </main>
    </div>
  );
} 