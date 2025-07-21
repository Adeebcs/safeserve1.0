'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Users, 
  UserCog, 
  ShoppingBag, 
  ListTree,
  LayoutDashboard,
  ShoppingCart,
  Tag,
  TrendingUp,
  MessageCircle
} from 'lucide-react';
import { handleLogout } from '@/lib/utils/logout';
import { useRouter } from 'next/navigation';

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (path: string) => {
    return pathname === path;
  };

  const navItems = [
    {
      name: 'Dashboard',
      href: '/admin/dashboard',
      icon: LayoutDashboard
    },
    {
      name: 'User Management',
      href: '/admin/users',
      icon: Users
    },
    {
      name: 'Helper Management',
      href: '/admin/helpers',
      icon: UserCog
    },
    {
      name: 'Service Management',
      href: '/admin/services',
      icon: ShoppingBag
    },
    {
      name: 'Category Management',
      href: '/admin/categories',
      icon: ListTree
    },
    {
      name: 'Order Management',
      href: '/admin/orders',
      icon: ShoppingCart
    },
    {
      name: 'Sales',
      href: '/admin/sales',
      icon: TrendingUp
    },
    {
      name: 'Deals',
      href: '/admin/deals',
      icon: Tag
    },
    {
      name: 'Messages',
      href: '/admin/messages',
      icon: MessageCircle
    }
  ];

  return (
    <div className="w-64 bg-white h-screen shadow-lg flex flex-col justify-between">
      <div>
        <div className="p-4">
          <h2 className="text-2xl font-bold text-gray-800">Admin Panel</h2>
        </div>
        <nav className="mt-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 ${
                  isActive(item.href) ? 'bg-gray-100 border-r-4 border-indigo-500' : ''
                }`}
              >
                <Icon className="w-5 h-5 mr-3" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="p-4">
        <button
          onClick={() => handleLogout('admin', router)}
          className="w-full bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
        >
          Logout
        </button>
      </div>
    </div>
  );
} 