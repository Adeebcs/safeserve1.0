import { NextRequest, NextResponse } from 'next/server';
import { AdminAuthService } from '@/services/AdminAuthService';
import connectToDatabase from '@/lib/db';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();

    console.log('Admin refresh attempt');
    
    // Get refresh token from cookies
    const refreshToken = request.cookies.get('adminRefreshToken')?.value;
    const userAgent = request.headers.get('user-agent') || 'unknown';

    if (!refreshToken) {
      console.log('No refresh token provided');
      return NextResponse.json(
        { message: 'No refresh token provided' },
        { status: 401 }
      );
    }

    console.log('Refresh token present:', !!refreshToken);
    console.log('Attempting to refresh admin tokens');

    const adminAuthService = new AdminAuthService();
    
    // Clean up expired tokens first
    const decoded = jwt.verify(refreshToken, JWT_SECRET) as { adminId: string; type: string };
    if (decoded && decoded.adminId) {
      await adminAuthService.cleanupExpiredTokens(decoded.adminId);
    }
    
    const { accessToken, refreshToken: newRefreshToken } = await adminAuthService.refreshTokens(refreshToken, userAgent);

    // Set new tokens in cookies
    const response = NextResponse.json(
      { 
        success: true,
        message: 'Tokens refreshed successfully',
        accessToken,
        refreshToken: newRefreshToken
      },
      { status: 200 }
    );

    response.cookies.set('adminToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 15 * 60, // 15 minutes
      path: '/',
    });

    response.cookies.set('adminRefreshToken', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/',
    });

    console.log('Admin tokens refreshed successfully');
    return response;
  } catch (error: any) {
    console.error('Admin token refresh failed:', error.message);
    return NextResponse.json(
      { message: 'Token refresh failed' },
      { status: 401 }
    );
  }
} 