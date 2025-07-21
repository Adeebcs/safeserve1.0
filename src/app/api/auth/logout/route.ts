import { NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';

export async function POST(request: Request) {
  try {
    const cookies = request.headers.get('cookie')?.split(';') || [];
    const token = cookies.find(c => c.trim().startsWith('token='))?.split('=')[1];
    const refreshToken = cookies.find(c => c.trim().startsWith('refreshToken='))?.split('=')[1];

    if (token && refreshToken) {
      const authService = new AuthService();
      const decoded = await authService.verifyToken(token);
      if (decoded && typeof decoded === 'object' && 'userId' in decoded && typeof decoded.userId === 'string') {
        await authService.logout(decoded.userId, refreshToken);
      }
    }

  const response = NextResponse.json({ success: true });
    
  response.cookies.delete('token');
    response.cookies.delete('refreshToken');
    
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');
    
  return response;
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to logout' },
      { status: 500 }
    );
  }
} 