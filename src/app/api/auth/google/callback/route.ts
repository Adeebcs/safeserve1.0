import { NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import { GOOGLE_CONFIG } from '@/lib/googleAuth';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state'); // This contains our role
    const error = url.searchParams.get('error');

    if (error) {
      throw new Error(`Google OAuth error: ${error}`);
    }

    if (!code) {
      throw new Error('No code provided by Google');
    }

    // Exchange code for tokens
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        code,
        client_id: GOOGLE_CONFIG.clientId,
        client_secret: GOOGLE_CONFIG.clientSecret,
        redirect_uri: GOOGLE_CONFIG.redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    const tokens = await tokenResponse.json();

    if (!tokenResponse.ok) {
      throw new Error('Failed to get tokens from Google');
    }

    // Get user info from Google
    const userResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        Authorization: `Bearer ${tokens.access_token}`,
      },
    });

    const userData = await userResponse.json();

    if (!userResponse.ok) {
      throw new Error('Failed to get user info from Google');
    }

    // Handle the authentication with our service
    const authService = new AuthService();
    const { user, token } = await authService.handleGoogleAuth({
      email: userData.email,
      name: userData.name,
      picture: userData.picture,
      googleId: userData.id,
      role: state || 'user',
    });

    // Determine redirect URL based on user role
    let redirectUrl = '/user/dashboard';
    if (user.role === 'helper') {
      redirectUrl = '/helper/dashboard';
    } else if (user.role === 'admin') {
      redirectUrl = '/admin/dashboard';
    }

    // Create response with redirect
    const response = NextResponse.redirect(new URL(redirectUrl, request.url));
    
    // Set the auth cookie
    response.cookies.set({
      name: 'token',
      value: token,
      secure: false, // Set to false for local development
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 // 1 day
    });

    return response;
  } catch (error: any) {
    console.error('Google callback error:', error);
    return NextResponse.redirect(new URL(`/login?error=${encodeURIComponent(error.message)}`, request.url));
  }
} 