import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import { User } from '@/lib/models/User';
import { Order } from '@/lib/models/Order';
import { WalletTransaction } from '@/lib/models/WalletTransaction';
import cache from '@/lib/utils/cache';
import { AuthService } from '@/lib/services/AuthService';

const authService = new AuthService();

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const user = await authService.getUserFromToken(token);
    if (!user || user.role !== 'helper') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Check cache first
    const cacheKey = `helper-dashboard-${user._id}`;
    const cachedData = cache.get(cacheKey);
    
    if (cachedData) {
      return NextResponse.json({
        success: true,
        data: cachedData,
        fromCache: true
      });
    }

    await connectToDatabase();
    
    // Fetch all helper dashboard data in parallel
    const [
      helperProfile,
      recentOrders,
      walletBalance,
      earningsStats
    ] = await Promise.all([
      // Helper profile with populated data
      User.findById(user._id)
        .select('-password -refreshTokens')
        .lean(),
      
      // Recent orders assigned to this helper (last 5)
      Order.find({ 'items.helperId': user._id })
        .populate('userId', 'name email')
        .populate('items.serviceId', 'name unit')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      
      // Wallet balance
      WalletTransaction.aggregate([
        { $match: { userId: user._id } },
        { $group: { _id: null, balance: { $sum: '$amount' } } }
      ]),
      
      // Earnings statistics (last 30 days)
      Order.aggregate([
        {
          $match: {
            'items.helperId': user._id,
            status: { $in: ['completed', 'confirmed'] },
            createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
          }
        },
        {
          $group: {
            _id: null,
            totalEarnings: { $sum: '$totalAmount' },
            orderCount: { $sum: 1 }
          }
        }
      ])
    ]);

    const dashboardData = {
      profile: helperProfile,
      recentOrders: recentOrders || [],
      walletBalance: walletBalance[0]?.balance || 0,
      earningsStats: earningsStats[0] || { totalEarnings: 0, orderCount: 0 }
    };

    // Cache the data for 2 minutes
    cache.set(cacheKey, dashboardData, 2 * 60 * 1000);

    return NextResponse.json({
      success: true,
      data: dashboardData
    });
  } catch (error: any) {
    console.error('Error fetching helper dashboard data:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch dashboard data' },
      { status: 500 }
    );
  }
} 