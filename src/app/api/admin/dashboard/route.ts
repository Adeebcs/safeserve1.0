import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import { Service } from '@/lib/models/Services';
import { Category } from '@/lib/models/Category';
import { Order } from '@/lib/models/Order';
import { User } from '@/lib/models/User';
import cache from '@/lib/utils/cache';

export async function GET(request: NextRequest) {
  try {
    // Check cache first
    const cacheKey = 'admin-dashboard-data';
    const cachedData = cache.get(cacheKey);
    
    if (cachedData) {
      return NextResponse.json({
        success: true,
        data: cachedData,
        fromCache: true
      });
    }

    await connectToDatabase();
    
    // Fetch all dashboard data in parallel
    const [
      servicesCount,
      categoriesCount,
      ordersCount,
      usersCount,
      helpersCount,
      recentSales
    ] = await Promise.all([
      // Services count
      Service.countDocuments({}),
      
      // Categories count
      Category.countDocuments({}),
      
      // Orders count
      Order.countDocuments({}),
      
      // Users count (excluding helpers and admins)
      User.countDocuments({ role: 'user' }),
      
      // Helpers count
      User.countDocuments({ role: 'helper' }),
      
      // Recent sales data for chart (last 30 days)
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
            status: { $in: ['completed', 'confirmed'] }
          }
        },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            totalSales: { $sum: "$totalAmount" },
            orderCount: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } },
        { $limit: 30 }
      ])
    ]);

    // Transform sales data for chart
    const salesData = recentSales.map(item => ({
      date: item._id,
      totalSales: item.totalSales,
      orderCount: item.orderCount
    }));

    const dashboardData = {
      counts: {
        services: servicesCount,
        categories: categoriesCount,
        orders: ordersCount,
        users: usersCount,
        helpers: helpersCount
      },
      salesData
    };

    // Cache the data for 2 minutes
    cache.set(cacheKey, dashboardData, 2 * 60 * 1000);

    return NextResponse.json({
      success: true,
      data: dashboardData
    });
  } catch (error: any) {
    console.error('Error fetching dashboard data:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch dashboard data' },
      { status: 500 }
    );
  }
} 