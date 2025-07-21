import { NextRequest, NextResponse } from 'next/server';
import { container } from '@/lib/container';
import { HelperService } from '@/lib/services/HelperService';
import { AdminAuthService } from '@/services/AdminAuthService';

const helperService = container.get<HelperService>('HelperService');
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
    const isVerified = url.searchParams.get('isVerified') === 'true' ? true : 
                      url.searchParams.get('isVerified') === 'false' ? false : undefined;
    const isBlocked = url.searchParams.get('isBlocked') === 'true' ? true : 
                     url.searchParams.get('isBlocked') === 'false' ? false : undefined;
    const serviceId = url.searchParams.get('serviceId') || undefined;
    const city = url.searchParams.get('city') || undefined;
    const rating = parseInt(url.searchParams.get('rating') || '0') || undefined;
    const sortBy = url.searchParams.get('sortBy') || 'name';
    const sortOrder = url.searchParams.get('sortOrder') as 'asc' | 'desc' || 'asc';

    const result = await helperService.getHelpers({
      page,
      limit,
      search,
      isVerified,
      isBlocked,
      serviceId,
      city,
      rating,
      sortBy,
      sortOrder
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to fetch helpers' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      helpers: result.helpers,
      pagination: result.pagination
    });
  } catch (error: any) {
    console.error('Error fetching helpers:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch helpers' },
      { status: 500 }
    );
  }
} 