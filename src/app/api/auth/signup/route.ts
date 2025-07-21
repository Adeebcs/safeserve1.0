import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import { User } from '@/lib/models/User';
import { AuthService } from '@/lib/services/AuthService';

export async function POST(request: Request) {
  try {
    const { name, email, password, phoneNumber, role } = await request.json();

    await connectToDatabase();
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { message: 'User already exists' },
        { status: 400 }
      );
    }

    const authService = new AuthService();
    const user = await authService.registerUser({
      name,
      email,
      password,
      phoneNumber,
      role: role || 'user'
    });

    return NextResponse.json({ 
      message: 'User registered successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error: any) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { message: error.message || 'Failed to register user' },
      { status: 400 }
    );
  }
} 