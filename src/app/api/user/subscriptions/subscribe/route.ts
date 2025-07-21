import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import { SubscriptionService } from '@/lib/services/SubscriptionService';

const authService = new AuthService();
const subscriptionService = new SubscriptionService();

export async function POST(req: NextRequest) {
  try {
    console.log('Subscription API called');
    
    const token = req.cookies.get('token')?.value;
    if (!token) {
      console.log('No token found');
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    console.log('Token found, verifying...');
    const payload = await authService.verifyToken(token);
    if (!payload || !payload.userId) {
      console.log('Invalid token payload:', payload);
      return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });
    }

    console.log('Token verified, user ID:', payload.userId);
    const body = await req.json();
    const { planId, paymentMethod } = body as { planId: string; paymentMethod: 'wallet' | 'razorpay' };
    console.log('Request data:', { planId, paymentMethod });

    if (!planId || !paymentMethod) {
      console.log('Missing required data');
      return NextResponse.json({ 
        success: false, 
        error: 'Missing planId or paymentMethod' 
      }, { status: 400 });
    }

    console.log('Calling subscription service...');
    const result = await subscriptionService.subscribeUser({
      userId: payload.userId,
      planId,
      paymentMethod
    });

    console.log('Subscription service result:', result);

    if (!result.success) {
      return NextResponse.json({ 
        success: false, 
        error: result.error || 'Failed to process subscription' 
      }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      order: result.order,
      subscription: result.subscription
    });
  } catch (error) {
    console.error('Subscription API error:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    return NextResponse.json({ success: false, error: 'Failed to process subscription' }, { status: 500 });
  }
} 