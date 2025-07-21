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

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    const result = await walletService.getTransactionHistory(user._id.toString(), {
      page,
      limit
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to get wallet transactions' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      transactions: result.transactions,
      total: result.pagination?.total,
      page: result.pagination?.page,
      limit: result.pagination?.limit,
      totalPages: result.pagination?.totalPages
    });
  } catch (error: any) {
    console.error('Get wallet transactions error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to get wallet transactions' },
      { status: 500 }
    );
  }
} 