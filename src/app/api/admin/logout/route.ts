import { NextRequest, NextResponse } from 'next/server';
import { AdminAuthService } from '@/services/AdminAuthService';

export async function POST(request: NextRequest) {
  try {
    // Get tokens from cookies using NextRequest
    const accessToken = request.cookies.get('adminToken')?.value;
    const refreshToken = request.cookies.get('adminRefreshToken')?.value;

    if (!accessToken) {
      return NextResponse.json(
        { message: 'No token found' },
        { status: 401 }
      );
    }
    
    try {
      const adminAuthService = new AdminAuthService();
      const decoded = await adminAuthService.verifyToken(accessToken);
      
      if (!decoded) {
        return NextResponse.json(
          { message: 'Invalid token' },
          { status: 401 }
        );
      }

      // Remove refresh token from database if it exists
      if (refreshToken) {
        await adminAuthService.logout(decoded.adminId, refreshToken);
      }

      // Also invalidate the access token
      await adminAuthService.invalidateToken(decoded.adminId, accessToken);

      const response = NextResponse.json({ success: true });
      
      // Clear admin cookies
      response.cookies.delete('adminToken');
      response.cookies.delete('adminRefreshToken');
      
      response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      response.headers.set('Pragma', 'no-cache');
      response.headers.set('Expires', '0');
      
      return response;
    } catch (jwtError) {
      console.error('JWT verification error:', jwtError);
      return NextResponse.json(
        { message: 'Invalid token' },
        { status: 401 }
      );
    }
  } catch (error: any) {
    console.error('Admin logout error:', error);
    return NextResponse.json(
      { message: error.message || 'Failed to logout' },
      { status: 500 }
    );
  }
} 