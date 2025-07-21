import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Admin from '@/models/Admin';

export async function GET() {
  try {
    await connectToDatabase();
    console.log('Database connected successfully');

    const admins = await Admin.find({});
    console.log('Found admins:', admins.map(a => ({ email: a.email, name: a.name })));

    return NextResponse.json({
      count: admins.length,
      admins: admins.map(a => ({ email: a.email, name: a.name }))
    });
  } catch (error: any) {
    console.error('Error checking admins:', error.message);
    return NextResponse.json(
      { message: error.message || 'Failed to check admins' },
      { status: 500 }
    );
  }
} 