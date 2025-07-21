import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import { SubscriptionService } from '@/lib/services/SubscriptionService';

const authService = new AuthService();
const subscriptionService = new SubscriptionService();

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await authService.verifyToken(token);
    if (!payload || !payload.userId) {
      return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });
    }

    const result = await subscriptionService.checkSubscriptionStatus(payload.userId);

    if (!result.success) {
      return NextResponse.json({ 
        success: false, 
        error: result.error || 'Failed to fetch subscription status' 
      }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      subscription: result.subscription
    });
  } catch (error) {
    console.error('Error fetching subscription status:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch subscription status' }, { status: 500 });
  }
} 