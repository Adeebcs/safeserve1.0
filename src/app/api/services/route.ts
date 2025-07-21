import { NextResponse } from 'next/server';
import { container } from '@/lib/container';
import { ServiceService } from '@/lib/services/ServiceService';

const serviceService = container.get<ServiceService>('ServiceService');

export async function GET(request: Request) {
  try {
    // Get pagination and filter parameters from URL
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const search = url.searchParams.get('search') || '';
    const category = url.searchParams.get('category') || '';
    const limit = 9;

    const result = await serviceService.getServicesWithPagination(page, limit, search, category !== 'all' ? category : undefined);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to fetch services' },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      services: result.data?.services || [],
      pagination: result.data?.pagination
    });
  } catch (error) {
    console.error('Error in services API:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch services' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const serviceData = await request.json();

    const result = await serviceService.createService({
      name: serviceData.name,
      description: serviceData.description,
      unit: serviceData.unit,
      regularPrice: serviceData.regularPrice,
      actualPrice: serviceData.actualPrice,
      categoryId: serviceData.categoryId
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to create service' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, service: result.data });
  } catch (error) {
    console.error('Error creating service:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create service' },
      { status: 500 }
    );
  }
} 