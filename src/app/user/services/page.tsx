'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import UserHeader from '@/components/UserHeader';
import ChangePassword from '@/components/ChangePassword';
import Footer from '@/components/Footer';
import { userFetch } from '@/lib/userFetch';
import { Service, Category, Pagination as PaginationType } from './types';
import { useDebouncedValue } from './useDebouncedValue';
import Sidebar from './Sidebar';
import ServiceList from './ServiceList';
import Pagination from './Pagination';

export default function ServicesPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [rawSearchTerm, setRawSearchTerm] = useState('');
  const debouncedSearchTerm = useDebouncedValue(rawSearchTerm, 400);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(100000);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationType | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await userFetch('/api/auth/me', {
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error('Failed to fetch user data');
        }

        const data = await response.json();
        if (data.success && data.user) {
          setUser(data.user);
        } else {
          throw new Error('Invalid user data');
        }
      } catch (error) {
        console.error('Error fetching user:', error);
        router.push('/login');
      }
    };

    fetchUser();
  }, [router]);

  useEffect(() => {
    setPage(1); // Reset to first page on new search, category, or price filter
  }, [debouncedSearchTerm, selectedCategory, minPrice, maxPrice]);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        params.append('page', String(page));
        if (debouncedSearchTerm) params.append('search', debouncedSearchTerm);
        if (selectedCategory) params.append('category', selectedCategory);
        const response = await userFetch(`/api/services?${params.toString()}`);
        if (!response.ok) {
          throw new Error('Failed to fetch services');
        }
        const data = await response.json();
        if (!data.success || !Array.isArray(data.services)) {
          throw new Error('Invalid response format from server');
        }
        setServices(data.services);
        setPagination(data.pagination || null);
      } catch (error) {
        console.error('Error fetching services:', error);
        setError('Failed to load services');
      } finally {
        setLoading(false);
      }
    };

    const fetchCategories = async () => {
      try {
        const response = await userFetch('/api/categories');
        if (!response.ok) {
          throw new Error('Failed to fetch categories');
        }

        const data = await response.json();
        // Filter out deleted categories
        const activeCategories = (data.categories || []).filter((cat: Category) => !cat.isDeleted);
        setCategories(activeCategories);
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };

    fetchServices();
    fetchCategories();
  }, [page, debouncedSearchTerm, selectedCategory]);

  const handlePriceChange = (min: number, max: number) => {
    setMinPrice(min);
    setMaxPrice(max);
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const filteredServices = services.filter(service => {
    const matchesSearch = service.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                         service.description.toLowerCase().includes(debouncedSearchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || service.categoryId?._id === selectedCategory;
    
    // Price filtering
    const servicePrice = service.actualPrice || service.regularPrice;
    const matchesPrice = servicePrice >= minPrice && servicePrice <= maxPrice;
    
    return matchesSearch && matchesCategory && matchesPrice;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <UserHeader 
          showChangePassword={showChangePassword}
          setShowChangePassword={setShowChangePassword}
        />
        <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="text-center">Loading services...</div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <UserHeader 
        showChangePassword={showChangePassword}
        setShowChangePassword={setShowChangePassword}
      />

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left Sidebar */}
          <div className="lg:flex-shrink-0">
            <Sidebar
              rawSearchTerm={rawSearchTerm}
              selectedCategory={selectedCategory}
              categories={categories}
              minPrice={minPrice}
              maxPrice={maxPrice}
              onSearchChange={setRawSearchTerm}
              onCategoryChange={setSelectedCategory}
              onPriceChange={handlePriceChange}
              isOpen={sidebarOpen}
              onToggle={toggleSidebar}
            />
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {error && (
              <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg">
                {error}
              </div>
            )}

            <ServiceList services={filteredServices} />

            <Pagination
              pagination={pagination}
              currentPage={page}
              onPageChange={setPage}
            />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
} 