import { NextResponse } from 'next/server';
import { OtpService } from '@/lib/services/OtpService';

const otpService = new OtpService();

export async function POST(request: Request) {
  try {
    const { email, code } = await request.json();

    const result = await otpService.verifyOtp({
      email,
      code,
      type: 'email_verification'
    });

    if (!result.success) {
      return NextResponse.json(
        { message: result.error || 'Failed to verify code' },
        { status: 400 }
      );
    }

    if (!result.verified) {
      return NextResponse.json(
        { message: 'Invalid or expired verification code' },
        { status: 400 }
      );
    }

    return NextResponse.json({ 
      message: 'Code verified successfully'
    });
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message || 'Failed to verify code' },
      { status: 400 }
    );
  }
} 