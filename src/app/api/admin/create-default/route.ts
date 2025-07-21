import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Admin from '@/models/Admin';
import bcrypt from 'bcryptjs';

export async function POST() {
  try {
    await connectToDatabase();
    console.log('Database connected successfully');

    const existingAdmin = await Admin.findOne({ email: 'admin@example.com' });
    if (existingAdmin) {
      return NextResponse.json({
        message: 'Default admin already exists',
        admin: { email: existingAdmin.email, name: existingAdmin.name }
      });
    }

    const hashedPassword = await bcrypt.hash('admin123', 10);
    const admin = await Admin.create({
      name: 'Admin',
      email: 'admin@example.com',
      password: hashedPassword
    });

    console.log('Default admin created:', admin.email);

    return NextResponse.json({
      message: 'Default admin created successfully',
      admin: { email: admin.email, name: admin.name }
    });
  } catch (error: any) {
    console.error('Error creating default admin:', error.message);
    return NextResponse.json(
      { message: error.message || 'Failed to create default admin' },
      { status: 500 }
    );
  }
} 