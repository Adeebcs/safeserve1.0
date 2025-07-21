import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import { PaymentService } from '@/lib/services/PaymentService';
import { User } from '@/lib/models/User';

const authService = new AuthService();
const paymentService = new PaymentService();

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    
    const payload = await authService.verifyToken(token);
    if (!payload || !payload.userId) {
      return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });
    }
    
    const { orderId, paymentId, signature, amount } = await req.json();

    const result = await paymentService.verifyWalletPayment({
      orderId,
      paymentId,
      signature,
      amount,
      userId: payload.userId.toString()
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to verify payment' },
        { status: 400 }
      );
    }

    // Get updated user balance
    const user = await User.findById(payload.userId);
    const newBalance = user ? user.wallet : 0;

    return NextResponse.json({ 
      success: true, 
      newBalance,
      payment: result.payment 
    });
  } catch (error) {
    console.error('[WALLET VERIFY] Error:', error);
    return NextResponse.json({ success: false, error: 'Failed to verify payment' }, { status: 500 });
  }
} 