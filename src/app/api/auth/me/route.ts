import { NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import connectToDatabase from '@/lib/db';

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    
    const token = request.headers.get('cookie')?.split(';')
      .find(c => c.trim().startsWith('token='))
      ?.split('=')[1];

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'No token provided' },
        { status: 401 }
      );
    }

    const authService = new AuthService();
    const user = await authService.getUserFromToken(token);
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    if (user.isBlocked) {
      const response = NextResponse.json(
        { success: false, error: 'Account is blocked' },
        { status: 403 }
      );
      response.cookies.delete('token');
      response.cookies.delete('refreshToken');
      return response;
    }
    
    return NextResponse.json({
      success: true,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
  } catch (error: any) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to get user' },
      { status: 500 }
    );
  }
} 