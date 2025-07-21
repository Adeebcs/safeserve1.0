import { NextRequest, NextResponse } from 'next/server';
import { AdminAuthService } from '@/services/AdminAuthService';
import connectToDatabase from '@/lib/db';
import Admin from '@/models/Admin';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    const userAgent = request.headers.get('user-agent') || 'unknown';
    console.log('Admin login attempt for:', email);

    if (!email || !password) {
      return NextResponse.json(
        { message: 'Email and password are required' },
        { status: 400 }
      );
    }

    await connectToDatabase();
    console.log('Database connected successfully');

    const adminExists = await Admin.findOne({ email });
    console.log('Admin exists:', !!adminExists);

    const adminAuthService = new AdminAuthService();
    const { admin, accessToken, refreshToken } = await adminAuthService.signin(email, password, userAgent);

    console.log('Admin login successful for:', email);

    const response = NextResponse.json({
      message: 'Login successful',
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
      },
    });

    // Set access token cookie (15 minutes)
    response.cookies.set({
      name: 'adminToken',
      value: accessToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // false on localhost, true in production
      sameSite: 'lax',
      path: '/',
      maxAge: 15 * 60, // 15 minutes
    });

    // Set refresh token cookie (7 days)
    response.cookies.set({
      name: 'adminRefreshToken',
      value: refreshToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // false on localhost, true in production
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    console.log('Admin login successful, tokens set in cookies');
    return response;
  } catch (error: any) {
    console.error('Admin login error:', error.message);
    return NextResponse.json(
      { message: error.message || 'Login failed' },
      { status: 401 }
    );
  }
} 