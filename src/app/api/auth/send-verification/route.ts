import { NextResponse } from 'next/server';
import { OtpService } from '@/lib/services/OtpService';

const otpService = new OtpService();

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    const result = await otpService.sendOtp({
      email,
      type: 'email_verification'
    });

    if (!result.success) {
      return NextResponse.json(
        { message: result.error || 'Failed to send verification code' },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: 'Verification code sent successfully' });
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message || 'Failed to process request' },
      { status: 400 }
    );
  }
} 