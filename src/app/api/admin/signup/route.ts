import { NextResponse } from 'next/server';
import { AdminAuthService } from '@/services/AdminAuthService';

export async function POST(request: Request) {
  try {
    const { name, email, password } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { message: 'Name, email, and password are required' },
        { status: 400 }
      );
    }

    const adminAuthService = new AdminAuthService();
    const { admin, token } = await adminAuthService.signup(name, email, password);

    return NextResponse.json({
      message: 'Signup successful',
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
      },
      token,
    });
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message || 'Signup failed' },
      { status: 400 }
    );
  }
} 