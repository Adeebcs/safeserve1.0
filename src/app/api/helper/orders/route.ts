import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import { HelperService } from '@/lib/services/HelperService';

const authService = new AuthService();
const helperService = new HelperService();

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const decoded = await authService.verifyToken(token);
    if (!decoded || typeof decoded !== 'object' || !('userId' in decoded) || typeof decoded.userId !== 'string') {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    const result = await helperService.getHelperOrders({ helperId: decoded.userId });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to fetch helper orders' },
        { status: 500 }
      );
    }

    return NextResponse.json(result.orders);
  } catch (error) {
    console.error('Error in helper orders API:', error);
    return NextResponse.json(
      { error: 'Failed to fetch helper orders' },
      { status: 500 }
    );
  }
} 