import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import { Service } from '@/lib/models/Services';

export async function POST() {
  try {
    await connectToDatabase();
    console.log('Database connected successfully');

    // Update all services to have isDeleted: false
    const result = await Service.updateMany(
      {},
      { $set: { isDeleted: false } }
    );

    console.log('Update result:', result);

    return NextResponse.json({ 
      message: 'All services updated successfully',
      modifiedCount: result.modifiedCount 
    });
  } catch (error) {
    console.error('Error updating services:', error);
    return NextResponse.json(
      { error: 'Failed to update services' },
      { status: 500 }
    );
  }
} 