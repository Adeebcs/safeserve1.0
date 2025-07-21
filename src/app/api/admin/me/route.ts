import { NextRequest, NextResponse } from 'next/server';
import { AdminAuthService } from '@/services/AdminAuthService';

export async function GET(request: NextRequest) {
  try {
    
    const token = request.cookies.get('adminToken')?.value;

    if (!token) {
      return NextResponse.json(
        { message: 'No token provided' },
        { status: 401 }
      );
    }

    const adminAuthService = new AdminAuthService();
    const decoded = await adminAuthService.verifyToken(token);
    
    if (!decoded) {
      return NextResponse.json(
        { message: 'Invalid token' },
        { status: 401 }
      );
    }

    const admin = await adminAuthService.getAdminById(decoded.adminId);

    if (!admin) {
      return NextResponse.json(
        { message: 'Admin not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      id: admin._id,
      name: admin.name,
      email: admin.email,
    });
  } catch (error: any) {
    console.error('Admin me endpoint error:', error);
    return NextResponse.json(
      { message: error.message || 'Unauthorized' },
      { status: 401 }
    );
  }
} 