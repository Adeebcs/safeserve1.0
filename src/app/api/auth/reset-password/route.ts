import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import { User } from '@/lib/models/User';
import bcrypt from 'bcryptjs';
import { verifyToken } from '@/lib/config/jwt';

export async function POST(request: Request) {
  try {
    const { token, newPassword } = await request.json();

    if (!token) {
      return NextResponse.json(
        { message: 'Reset token is required' },
        { status: 400 }
      );
    }

    const decoded = verifyToken(token) as { email: string };
    const { email } = decoded;

    await connectToDatabase();
    
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    const updatedUser = await User.findOneAndUpdate(
      { email },
      { $set: { password: hashedPassword } },
      { new: true }
    );

    if (!updatedUser) {
      return NextResponse.json(
        { message: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: 'Password reset successfully' });
  } catch (error: any) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return NextResponse.json(
        { message: 'Invalid or expired reset token' },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { message: error.message || 'Failed to reset password' },
      { status: 400 }
    );
  }
} 