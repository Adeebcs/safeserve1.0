import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import { Service } from '@/lib/models/Services';
import { User } from '@/lib/models/User';
import { ServiceService } from '@/lib/services/ServiceService';

const serviceService = new ServiceService();

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    console.log('Fetching service with ID:', resolvedParams.id);
    
    await connectToDatabase();
    const service = await Service.findById(resolvedParams.id)
      .populate('categoryId', 'name description')
      .lean();

    if (!service) {
      return NextResponse.json(
        { success: false, error: 'Service not found' },
        { status: 404 }
      );
    }

    // Get helpers for this service
    const helpers = await User.find({
      role: 'helper',
      services: { $in: [resolvedParams.id] }, // Match service ID in the services array
      isBlocked: false,
      isDeleted: false,
      isVerified: true // Only show verified helpers
    }).select('name rating availability').lean();

    return NextResponse.json({
      success: true,
      service,
      helpers
    });
  } catch (error) {
    console.error('Error fetching service:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch service' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const resolvedParams = await params;

    // Use ServiceService for proper validation and duplicate checking
    const result = await serviceService.updateService(resolvedParams.id, {
      name: body.name,
      description: body.description,
      unit: body.unit,
      regularPrice: body.regularPrice,
      actualPrice: body.actualPrice,
      categoryId: body.categoryId
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to update service' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, service: result.data });
  } catch (error) {
    console.error('Error updating service:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update service' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const resolvedParams = await params;

    const service = await Service.findById(resolvedParams.id);
    if (!service) {
      return NextResponse.json(
        { success: false, error: 'Service not found' },
        { status: 404 }
      );
    }

    // Update only the fields that are provided
    if (body.isDeleted !== undefined) {
      service.isDeleted = body.isDeleted;
    }

    await service.save();

    return NextResponse.json({ success: true, service });
  } catch (error) {
    console.error('Error updating service:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update service' },
      { status: 500 }
    );
  }
} 