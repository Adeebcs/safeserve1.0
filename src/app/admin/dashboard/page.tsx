'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { handleLogout } from '@/lib/utils/logout';
import axios from '@/lib/axios';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const FILTERS = [
  { label: '1 Day', value: '1d' },
  { label: '1 Week', value: '1w' },
  { label: '1 Month', value: '1m' },
  { label: '1 Year', value: '1y' },
  { label: 'Custom', value: 'custom' },
];

export default function AdminDashboard() {
  const router = useRouter();
  const [adminName, setAdminName] = useState('');
  const [counts, setCounts] = useState({ services: 0, categories: 0, orders: 0, users: 0, helpers: 0 });
  const [loadingCounts, setLoadingCounts] = useState(true);
  const [salesData, setSalesData] = useState<any[]>([]);
  const [salesLabels, setSalesLabels] = useState<string[]>([]);
  const [salesTotals, setSalesTotals] = useState<number[]>([]);
  const [salesLoading, setSalesLoading] = useState(false);
  const [filter, setFilter] = useState('1m');
  const [customRange, setCustomRange] = useState<{ start: string; end: string } | null>(null);

  useEffect(() => {
    const fetchAdminDetails = async () => {
      try {
        const response = await axios.get('/admin/me');
        if (response.data.success) {
          setAdminName(response.data.name);
        } else {
          throw new Error('Failed to fetch admin details');
        }
      } catch (error) {
        console.error('Error fetching admin details:', error);
        router.push('/admin/login');
      }
    };
    fetchAdminDetails();
  }, [router]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoadingCounts(true);
      try {
        const response = await axios.get('/admin/dashboard');
        if (response.data.success) {
          const { counts, salesData } = response.data.data;
          setCounts(counts);
          
          // Transform sales data for chart
          const labels = salesData.map((item: any) => item.date);
          const totals = salesData.map((item: any) => item.totalSales);
          setSalesLabels(labels);
          setSalesTotals(totals);
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setCounts({ services: 0, categories: 0, orders: 0, users: 0, helpers: 0 });
      }
      setLoadingCounts(false);
    };
    fetchDashboardData();
  }, []);

  // Note: Sales data is now fetched with dashboard data
  // Filter functionality can be added later if needed

  const onLogout = () => {
    handleLogout('admin', router);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {adminName}!
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Services</h3>
          <p className="text-3xl font-bold text-indigo-600">{loadingCounts ? '-' : counts.services}</p>
          <Link href="/admin/services" className="text-indigo-600 hover:text-indigo-800 text-sm">
            Manage services →
          </Link>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Categories</h3>
          <p className="text-3xl font-bold text-green-600">{loadingCounts ? '-' : counts.categories}</p>
          <Link href="/admin/categories" className="text-green-600 hover:text-green-800 text-sm">
            Manage categories →
          </Link>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Orders</h3>
          <p className="text-3xl font-bold text-blue-600">{loadingCounts ? '-' : counts.orders}</p>
          <Link href="/admin/orders" className="text-blue-600 hover:text-blue-800 text-sm">
            View orders →
          </Link>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Users</h3>
          <p className="text-3xl font-bold text-purple-600">{loadingCounts ? '-' : counts.users}</p>
          <Link href="/admin/users" className="text-purple-600 hover:text-purple-800 text-sm">
            Manage users →
          </Link>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Helpers</h3>
          <p className="text-3xl font-bold text-pink-600">{loadingCounts ? '-' : counts.helpers}</p>
          <Link href="/admin/helpers" className="text-pink-600 hover:text-pink-800 text-sm">
            Manage helpers →
          </Link>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 gap-2">
          <h2 className="text-xl font-semibold text-gray-900">Sales Overview</h2>
          <div className="flex gap-2 items-center">
            {FILTERS.map(f => (
              <button
                key={f.value}
                className={`px-3 py-1 rounded-md border ${filter === f.value ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'} transition`}
                onClick={() => setFilter(f.value)}
              >
                {f.label}
              </button>
            ))}
            {filter === 'custom' && (
              <>
                <input
                  type="date"
                  value={customRange?.start || ''}
                  onChange={e => setCustomRange(r => ({ start: e.target.value, end: r?.end || '' }))}
                  className="border rounded px-2 py-1 text-sm"
                />
                <span>-</span>
                <input
                  type="date"
                  value={customRange?.end || ''}
                  onChange={e => setCustomRange(r => ({ start: r?.start || '', end: e.target.value }))}
                  className="border rounded px-2 py-1 text-sm"
                />
              </>
            )}
          </div>
        </div>
        <div style={{ minHeight: 300 }}>
          {salesLoading ? (
            <div className="text-center py-12 text-gray-500">Loading sales data...</div>
          ) : (
            <Line
              data={{
                labels: salesLabels,
                datasets: [
                  {
                    label: 'Total Sales',
                    data: salesTotals,
                    borderColor: 'rgb(37, 99, 235)',
                    backgroundColor: 'rgba(37, 99, 235, 0.2)',
                    tension: 0.3,
                    fill: true,
                  },
                ],
              }}
              options={{
                responsive: true,
                plugins: {
                  legend: { display: true, position: 'top' },
                  title: { display: false },
                },
                scales: {
                  y: { beginAtZero: true, title: { display: true, text: 'Sales Amount' } },
                  x: { title: { display: true, text: 'Date' } },
                },
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
} 