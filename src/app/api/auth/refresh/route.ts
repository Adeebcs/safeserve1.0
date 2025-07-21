import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import connectToDatabase from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();

    // Get refresh token from cookies
    const refreshToken = request.cookies.get('refreshToken')?.value;
    const userAgent = request.headers.get('user-agent') || 'unknown';

    console.log('User refresh attempt - User-Agent:', userAgent);
    console.log('User refresh token present:', !!refreshToken);
    console.log('User refresh token length:', refreshToken?.length);

    if (!refreshToken) {
      console.log('No user refresh token found in cookies');
      return NextResponse.json(
        { success: false, message: 'No refresh token provided' },
        { status: 401 }
      );
    }

    const authService = new AuthService();
    
    try {
      console.log('Attempting to refresh user tokens');
      const result = await authService.refreshUserTokens(refreshToken, userAgent || '');

      if (!result) {
        console.log('Token refresh failed');
        return NextResponse.json({ error: 'Invalid refresh token' }, { status: 401 });
      }

      const { accessToken, refreshToken: newRefreshToken } = result;

      console.log('User tokens refreshed successfully');

      const response = NextResponse.json({ 
        success: true,
        message: 'Tokens refreshed successfully',
        accessToken,
        refreshToken: newRefreshToken
      });

      // Set HTTP-only cookies
      response.cookies.set('token', accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 20 * 60 // 20 minutes
      });

      response.cookies.set('refreshToken', newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 // 7 days
      });

      console.log('User tokens refreshed successfully, cookies set');
      return response;
    } catch (error: any) {
      console.error('User token refresh failed:', error.message);
      console.error('User token refresh error details:', {
        message: error.message,
        stack: error.stack,
        userAgent,
        refreshTokenLength: refreshToken?.length
      });
      return NextResponse.json(
        { success: false, message: error.message || 'Invalid refresh token' },
        { status: 401 }
      );
    }
  } catch (error: any) {
    console.error('User refresh endpoint error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
} 