import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import { User } from '@/lib/models/User';
import { NextRequest } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    await connectToDatabase();
    console.log('Database connected successfully');

    const helpers = await User.find({
      role: 'helper',
      services: { $in: [resolvedParams.id] }, // Match service ID in the services array
      isBlocked: false,
      isDeleted: false,
      isVerified: true
    }).select('name rating totalRatings availability').lean();

    console.log('Fetched helpers:', JSON.stringify(helpers, null, 2));

    return NextResponse.json({
      success: true,
      helpers
    });
  } catch (error) {
    console.error('Error fetching helpers:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch helpers' },
      { status: 500 }
    );
  }
} 