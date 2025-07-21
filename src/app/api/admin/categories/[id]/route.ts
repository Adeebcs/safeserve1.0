import { NextRequest, NextResponse } from 'next/server';
import { CategoryService } from '@/lib/services/CategoryService';
import { AdminAuthService } from '@/services/AdminAuthService';

const categoryService = new CategoryService();
const adminAuthService = new AdminAuthService();

async function authenticate(request: NextRequest) {
  const token = request.headers.get('cookie')?.split(';')
    .find(c => c.trim().startsWith('adminToken='))
    ?.split('=')[1];
  if (!token) {
    return null;
  }
  const decoded = await adminAuthService.verifyToken(token);
  return decoded;
}

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const decoded = await authenticate(request);
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    await connectToDatabase();
    const category = await Category.findById(params.id).select('_id name description isDeleted').lean();
    if (!category) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }
    return NextResponse.json(category);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch category details' }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const decoded = await authenticate(request);
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    await connectToDatabase();
    const body = await request.json();
    const category = await Category.findById(params.id);
    if (!category) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }
    if (typeof body.isDeleted === 'boolean') {
      category.isDeleted = body.isDeleted;
    }
    await category.save();
    return NextResponse.json(category);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update category' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const decoded = await authenticate(request);
    if (!decoded) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    await connectToDatabase();
    const body = await request.json();
    const category = await Category.findById(params.id);
    if (!category) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }
    if (body.name) category.name = body.name;
    if (body.description !== undefined) category.description = body.description;
    await category.save();
    return NextResponse.json(category);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update category' }, { status: 500 });
  }
} 