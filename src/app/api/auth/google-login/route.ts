import { NextResponse } from 'next/server';
import { getGoogleAuthUrl } from '@/lib/googleAuth';

export async function POST(request: Request) {
  try {
    const { role } = await request.json();
    const redirectUrl = getGoogleAuthUrl(role);
    
    return NextResponse.json({ 
      success: true,
      redirectUrl
    });
  } catch (error: any) {
    console.error('Google login error:', error.message);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 401 }
    );
  }
} 