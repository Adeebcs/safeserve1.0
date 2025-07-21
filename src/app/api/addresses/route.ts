import { NextRequest, NextResponse } from 'next/server';
import { container } from '@/lib/container';
import { AuthService } from '@/lib/services/AuthService';
import { AddressService } from '@/lib/services/AddressService';

const authService = container.get<AuthService>('AuthService');
const addressService = container.get<AddressService>('AddressService');

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await authService.verifyToken(token);
    if (!payload || !payload.userId) {
      return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });
    }

    const result = await addressService.getUserAddresses(payload.userId.toString());

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to fetch addresses' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, addresses: result.addresses });
  } catch (error) {
    console.error('Error fetching addresses:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch addresses' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await authService.verifyToken(token);
    if (!payload || !payload.userId) {
      return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });
    }

    const body = await req.json();
    const { street, city, state, pincode, phoneNumber, isDefault } = body;

    const result = await addressService.createAddress({
      userId: payload.userId.toString(),
      street,
      city,
      state,
      pincode,
      phoneNumber,
      isDefault: isDefault || false
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to create address' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, address: result.address });
  } catch (error) {
    console.error('Error creating address:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create address' },
      { status: 500 }
    );
  }
} 