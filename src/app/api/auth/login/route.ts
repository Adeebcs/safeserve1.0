import { NextResponse } from 'next/server';
import { container } from '@/lib/container';
import { AuthService } from '@/lib/services/AuthService';
import connectToDatabase from '@/lib/db';

export async function POST(request: Request) {
  try {
    await connectToDatabase();

    const { email, password } = await request.json();
    const userAgent = request.headers.get('user-agent') || 'unknown';
    console.log('User login attempt for:', email);
    console.log('User login User-Agent:', userAgent);
    
    const authService = container.get<AuthService>('AuthService');
    const { user, accessToken, refreshToken } = await authService.loginUser(email, password, userAgent);
    
    console.log('User login successful, setting cookies for:', user.email);
    
    const response = NextResponse.json({ 
      success: true, 
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });

    console.log('Setting user access token cookie (20 minutes)');
    response.cookies.set({
      name: 'token',
      value: accessToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 20 * 60, // 20 minutes
      domain: process.env.NODE_ENV === 'production' ? process.env.COOKIE_DOMAIN : undefined
    });

    console.log('Setting user refresh token cookie (7 days)');
    response.cookies.set({
      name: 'refreshToken',
      value: refreshToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      domain: process.env.NODE_ENV === 'production' ? process.env.COOKIE_DOMAIN : undefined
    });
    
    console.log('User login successful, tokens set in cookies for:', user.email);
    return response;
  } catch (error: any) {
    console.error('User login error:', error);
    
    if (error.name === 'MongoServerError') {
      return NextResponse.json(
        { success: false, error: 'Database connection error. Please try again later.' },
        { status: 503 }
      );
    }
    
    return NextResponse.json(
      { success: false, error: error.message || 'Authentication failed' },
      { status: 401 }
    );
  }
} 