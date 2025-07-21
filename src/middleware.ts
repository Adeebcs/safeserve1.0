import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

// Add paths that don't require authentication
const publicPaths = [
  '/',
  '/login',
  '/signup',
  '/register',
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/google-login',
  '/api/auth/signup',
  '/api/auth/error',
  '/api/auth/me',
  '/api/auth/logout',
  '/api/auth/refresh',
  '/api/admin/login',
  '/api/admin/refresh',
];

// Use the same secret key as in AuthService
const JWT_SECRET = 'your-secret-key';
const secret = new TextEncoder().encode(JWT_SECRET);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public paths
  if (publicPaths.some(path => pathname === path || pathname.startsWith(path))) {
    return NextResponse.next();
  }

  // Check for admin tokens in cookies
  const adminToken = request.cookies.get('adminToken')?.value;
  const adminRefreshToken = request.cookies.get('adminRefreshToken')?.value;

  // Check for user tokens in cookies
  const token = request.cookies.get('token')?.value;
  const refreshToken = request.cookies.get('refreshToken')?.value;

  console.log('Middleware - User tokens check:', {
    hasToken: !!token,
    hasRefreshToken: !!refreshToken,
    pathname,
    userAgent: request.headers.get('user-agent')
  });

  // Handle admin routes
  if (pathname.startsWith('/admin/') || pathname.startsWith('/api/admin/')) {
    if (!adminToken) {
      console.log('No admin token found in cookies, redirecting to admin login');
      const url = new URL('/admin/login', request.url);
      url.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(url);
    }

    try {
      // Verify admin access token
      const result = await jwtVerify(adminToken, secret);
      const payload = result.payload;
      console.log('Admin token verified in middleware:', payload);

      // Add admin info to request headers for API routes
      if (pathname.startsWith('/api/admin/')) {
        const requestHeaders = new Headers(request.headers);
        requestHeaders.set('x-admin-id', payload.adminId as string);
        requestHeaders.set('x-user-role', 'admin');

        return NextResponse.next({
          request: {
            headers: requestHeaders,
          },
        });
      }

      return NextResponse.next();
    } catch (error) {
      console.error('Admin token verification failed in middleware:', error);
      
      // If token is invalid, redirect to admin login (let client handle refresh)
      const response = NextResponse.redirect(new URL('/admin/login', request.url));
      response.cookies.delete('adminToken');
      response.cookies.delete('adminRefreshToken');
      return response;
    }
  }

  // Handle user routes (existing logic)
  if (!token) {
    console.log('No user token found in cookies, redirecting to login');
    // Redirect to login if no token is present
    const url = new URL('/login', request.url);
    url.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(url);
  }

  try {
    // Verify access token
    console.log('Middleware - Verifying user token');
    const result = await jwtVerify(token, secret);
    const payload = result.payload;
    console.log('User token verified in middleware:', payload);

    // Add user info to request headers for API routes
    if (pathname.startsWith('/api/')) {
      const requestHeaders = new Headers(request.headers);
      requestHeaders.set('x-user-id', payload.userId as string);
      requestHeaders.set('x-user-role', payload.role as string);

      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });
    }

    // For non-API routes, check if the user has access to the requested path
    console.log('Middleware - Checking route access:', {
      pathname,
      userRole: payload.role,
      isUserRoute: pathname.startsWith('/user/'),
      isHelperRoute: pathname.startsWith('/helper/')
    });
    
    if (pathname.startsWith('/user/') && payload.role !== 'user') {
      console.log('User role mismatch, redirecting to appropriate dashboard');
      if (payload.role === 'helper') {
        return NextResponse.redirect(new URL('/helper/dashboard', request.url));
      }
      return NextResponse.redirect(new URL('/login', request.url));
    }

    if (pathname.startsWith('/helper/') && payload.role !== 'helper') {
      console.log('Helper role mismatch, redirecting to appropriate dashboard');
      if (payload.role === 'user') {
        return NextResponse.redirect(new URL('/user/dashboard', request.url));
      }
      return NextResponse.redirect(new URL('/login', request.url));
    }

    return NextResponse.next();
  } catch (error) {
    console.error('User token verification failed in middleware:', error);
    
    // If token is invalid, redirect to login (let client handle refresh)
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete('token');
    response.cookies.delete('refreshToken');
    return response;
  }
}

export const config = {
  matcher: [
    
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}; 