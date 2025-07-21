import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import { WalletService } from '@/lib/services/WalletService';

const authService = new AuthService();
const walletService = new WalletService();

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'No token provided' },
        { status: 401 }
      );
    }

    const user = await authService.getUserFromToken(token);
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    const result = await walletService.getBalance({ userId: user._id.toString() });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to get wallet balance' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      balance: result.balance
    });
  } catch (error: any) {
    console.error('Get wallet balance error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to get wallet balance' },
      { status: 500 }
    );
  }
} 