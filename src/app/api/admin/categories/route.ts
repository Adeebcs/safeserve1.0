import { NextRequest, NextResponse } from 'next/server';
import { CategoryService } from '@/lib/services/CategoryService';
import { AdminAuthService } from '@/services/AdminAuthService';

const categoryService = new CategoryService();
const adminAuthService = new AdminAuthService();

export async function GET(request: NextRequest) {
  try {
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

    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const search = url.searchParams.get('search') || '';
    const sortBy = url.searchParams.get('sortBy') || 'name';
    const sortOrder = url.searchParams.get('sortOrder') as 'asc' | 'desc' || 'asc';

    const result = await categoryService.getCategoriesWithPagination(page, limit, search);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to fetch categories' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      categories: result.data?.categories,
      pagination: result.data?.pagination
    });
  } catch (error: any) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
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

    const { name, description } = await request.json();

    if (!name) {
      return NextResponse.json(
        { success: false, error: 'Name is required' },
        { status: 400 }
      );
    }

    const result = await categoryService.createCategory({
      name,
      description
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to create category' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      category: result.data
    });
  } catch (error: any) {
    console.error('Error creating category:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create category' },
      { status: 500 }
    );
  }
} 