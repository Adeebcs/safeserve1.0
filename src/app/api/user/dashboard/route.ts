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
    if (!user) {
      return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });
    }

    // Check cache first
    const cacheKey = `user-dashboard-${user._id}`;
    const cachedData = cache.get(cacheKey);
    
    if (cachedData) {
      return NextResponse.json({
        success: true,
        data: cachedData,
        fromCache: true
      });
    }

    await connectToDatabase();
    
    // Fetch all user dashboard data in parallel
    const [
      userProfile,
      recentOrders,
      walletBalance,
      subscriptionStatus
    ] = await Promise.all([
      // User profile with populated data
      User.findById(user._id)
        .select('-password -refreshTokens')
        .lean(),
      
      // Recent orders (last 5)
      Order.find({ userId: user._id })
        .populate('items.serviceId', 'name unit')
        .populate('items.helperId', 'name')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      
      // Wallet balance
      WalletTransaction.aggregate([
        { $match: { userId: user._id } },
        { $group: { _id: null, balance: { $sum: '$amount' } } }
      ]),
      
      // Subscription status (if user has subscription)
      user.subscription ? 
        User.findById(user._id)
          .populate('subscription', 'name valid_until wallet_cashback')
          .select('subscription')
          .lean() : 
        Promise.resolve(null)
    ]);

    const dashboardData = {
      profile: userProfile,
      recentOrders: recentOrders || [],
      walletBalance: walletBalance[0]?.balance || 0,
      subscriptionStatus: subscriptionStatus && 'subscription' in subscriptionStatus ? subscriptionStatus.subscription : null
    };

    // Cache the data for 2 minutes
    cache.set(cacheKey, dashboardData, 2 * 60 * 1000);

    return NextResponse.json({
      success: true,
      data: dashboardData
    });
  } catch (error: any) {
    console.error('Error fetching user dashboard data:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch dashboard data' },
      { status: 500 }
    );
  }
} 