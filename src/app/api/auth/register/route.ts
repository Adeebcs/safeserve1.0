import { NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log('Registration request received:', body.email);
    
    const authService = new AuthService();
    const user = await authService.registerUser(body);
    
    return NextResponse.json({ success: true, user });
  } catch (error: any) {
    console.error('Registration error:', error.message);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
} 