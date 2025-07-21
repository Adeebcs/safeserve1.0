import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import { User } from '@/lib/models/User';

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('token')?.value;
    
    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const authService = new AuthService();
    const decoded = await authService.verifyToken(token);
    if (!decoded || typeof decoded !== 'object' || !('userId' in decoded) || typeof decoded.userId !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    // Get query parameters
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const serviceId = searchParams.get('serviceId') || searchParams.get('service') || '';
    const limit = parseInt(searchParams.get('limit') || '50');

    // Build query
    const query: any = { 
      role: 'helper',
      isBlocked: { $ne: true }
    };

    // Add search filter
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Add service filter - helpers should have this service in their services array
    if (serviceId) {
      query.services = serviceId;
    }

    // Get helpers
    const helpers = await User.find(query)
      .select('_id name email phone services rating isOnline')
      .limit(limit)
      .sort({ rating: -1, name: 1 });

    return NextResponse.json({
      success: true,
      helpers: helpers.map(helper => ({
        _id: helper._id,
        name: helper.name,
        email: helper.email,
        phone: helper.phone || '',
        services: helper.services || [],
        rating: helper.rating || 0,
        isOnline: helper.isOnline || false
      }))
    });
  } catch (error) {
    console.error('Error fetching available helpers:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch helpers' },
      { status: 500 }
    );
  }
} 