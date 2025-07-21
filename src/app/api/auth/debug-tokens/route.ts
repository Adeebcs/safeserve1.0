import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import connectToDatabase from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const token = request.cookies.get('token')?.value;
    const refreshToken = request.cookies.get('refreshToken')?.value;
    const userAgent = request.headers.get('user-agent') || 'unknown';

    if (!token) {
      return NextResponse.json({
        success: false,
        message: 'No access token found'
      }, { status: 401 });
    }

    const authService = new AuthService();
    
    try {
      // Verify access token
      const decoded = await authService.verifyToken(token);
      
      if (!decoded || typeof decoded !== 'object' || !('userId' in decoded)) {
        return NextResponse.json({
          success: false,
          message: 'Invalid access token'
        }, { status: 401 });
      }

      const userId = decoded.userId as string;
      
      // Get user and their refresh tokens
      const user = await authService.getUserFromToken(token);
      
      if (!user) {
        return NextResponse.json({
          success: false,
          message: 'User not found'
        }, { status: 404 });
      }

      // Clean up expired tokens
      const now = new Date();
      const validTokens = user.refreshTokens.filter((token: any) => 
        token.expiresAt > now && token.isValid
      );

      return NextResponse.json({
        success: true,
        debug: {
          userId: user._id,
          userEmail: user.email,
          accessTokenPresent: !!token,
          refreshTokenPresent: !!refreshToken,
          refreshTokenLength: refreshToken?.length,
          userAgent,
          totalRefreshTokens: user.refreshTokens.length,
          validRefreshTokens: validTokens.length,
          expiredTokens: user.refreshTokens.length - validTokens.length,
          refreshTokens: validTokens.map((t: any) => ({
            tokenLength: t.token.length,
            userAgent: t.userAgent,
            isValid: t.isValid,
            expiresAt: t.expiresAt,
            createdAt: t.createdAt,
            timeUntilExpiry: t.expiresAt.getTime() - now.getTime()
          }))
        }
      });
    } catch (error: any) {
      return NextResponse.json({
        success: false,
        message: 'Error debugging tokens',
        error: error.message
      }, { status: 500 });
    }
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: 'Internal server error',
      error: error.message
    }, { status: 500 });
  }
} 