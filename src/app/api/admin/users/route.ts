import { NextRequest, NextResponse } from 'next/server';
import { container } from '@/lib/container';
import { UserService } from '@/lib/services/UserService';
import { AdminAuthService } from '@/services/AdminAuthService';

const userService = container.get<UserService>('UserService');
const adminAuthService = new AdminAuthService();

export async function GET(request: NextRequest) {
  try {
    // Get token from cookies
    const token = request.headers.get('cookie')?.split(';')
      .find(c => c.trim().startsWith('adminToken='))
      ?.split('=')[1];

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'No token provided' },
        { status: 401 }
      );
    }

    const decoded = await adminAuthService.verifyToken(token);
    
    if (!decoded) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    // Get query parameters
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const search = url.searchParams.get('search') || '';
    const role = url.searchParams.get('role') as 'user' | 'helper' | 'admin' | undefined;
    const status = url.searchParams.get('status') as 'active' | 'blocked' | 'deleted' | undefined;
    const isVerified = url.searchParams.get('isVerified') === 'true' ? true : 
                      url.searchParams.get('isVerified') === 'false' ? false : undefined;

    // Default to 'user' role if not specified to only show regular users
    const finalRole = role || 'user';

    const result = await userService.getUsers({
      page,
      limit,
      search,
      role: finalRole,
      status,
      isVerified
    });

    console.log('UserService result:', result); // Debug log

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to fetch users' },
        { status: 500 }
      );
    }

    const response = {
      success: true,
      users: result.users,
      pagination: result.pagination
    };
    
    console.log('API Response:', response); // Debug log

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch users' },
      { status: 500 }
    );
  }
} 