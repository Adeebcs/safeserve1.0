import { NextResponse } from 'next/server';
import { container } from '@/lib/container';
import { CategoryService } from '@/lib/services/CategoryService';

const categoryService = container.get<CategoryService>('CategoryService');

export async function GET() {
  try {
    const result = await categoryService.getAllCategories();
    
    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to fetch categories' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, categories: result.data || [] });
  } catch (error) {
    console.error('Error in categories API:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const categoryData = await request.json();
    
    const result = await categoryService.createCategory({
      name: categoryData.name,
      description: categoryData.description,
      icon: categoryData.icon
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to create category' },
        { status: 400 }
      );
    }

    return NextResponse.json(result.data);
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json(
      { error: 'Failed to create category' },
      { status: 500 }
    );
  }
} 