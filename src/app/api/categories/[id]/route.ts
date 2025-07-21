import { NextResponse } from 'next/server';
import { CategoryService } from '@/lib/services/CategoryService';

const categoryService = new CategoryService();

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const result = await categoryService.getCategoryById(params.id);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Category not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(result.data);
  } catch (error) {
    console.error('Error in category details API:', error);
    return NextResponse.json(
      { error: 'Failed to fetch category details' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();

    const result = await categoryService.updateCategory(params.id, {
      name: body.name,
      description: body.description
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to update category' },
        { status: 400 }
      );
    }

    return NextResponse.json(result.data);
  } catch (error) {
    console.error('Error updating category:', error);
    return NextResponse.json(
      { error: 'Failed to update category' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const resolvedParams = await params;
    console.log('PATCH /api/categories/[id] called with:', { params: resolvedParams, body });

    let result;
    if (body.isDeleted === true) {
      result = await categoryService.softDeleteCategory(resolvedParams.id);
    } else if (body.isDeleted === false) {
      result = await categoryService.restoreCategory(resolvedParams.id);
    } else {
      console.log('Invalid isDeleted value:', body.isDeleted);
      return NextResponse.json(
        { error: 'Invalid isDeleted value' },
        { status: 400 }
      );
    }

    if (!result.success) {
      console.log('CategoryService result error:', result.error);
      return NextResponse.json(
        { error: result.error || 'Failed to update category' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, category: result.data });
  } catch (error) {
    console.error('Error updating category:', error);
    return NextResponse.json(
      { error: 'Failed to update category' },
      { status: 500 }
    );
  }
} 