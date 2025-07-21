import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import { AddressService } from '@/lib/services/AddressService';

const authService = new AuthService();
const addressService = new AddressService();

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = req.headers.get('authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await authService.verifyToken(token);
    if (!payload || !payload.userId) {
      return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });
    }

    const result = await addressService.getAddress({
      addressId: params.id,
      userId: payload.userId.toString()
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to fetch address' },
        { status: result.error === 'Address not found' ? 404 : 500 }
      );
    }

    return NextResponse.json({ success: true, address: result.address });
  } catch (error) {
    console.error('Error fetching address:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch address' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = req.headers.get('authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await authService.verifyToken(token);
    if (!payload || !payload.userId) {
      return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });
    }

    const body = await req.json();
    const { street, city, state, pincode, phoneNumber, isDefault } = body;

    const result = await addressService.updateAddress({
      addressId: params.id,
      userId: payload.userId.toString(),
      addressData: {
        street,
        city,
        state,
        pincode,
        phoneNumber,
        isDefault
      }
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to update address' },
        { status: result.error === 'Address not found' ? 404 : 400 }
      );
    }

    return NextResponse.json({ success: true, address: result.address });
  } catch (error) {
    console.error('Error updating address:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update address' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = req.headers.get('authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await authService.verifyToken(token);
    if (!payload || !payload.userId) {
      return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });
    }

    const result = await addressService.deleteAddress({
      addressId: params.id,
      userId: payload.userId.toString()
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to delete address' },
        { status: result.error === 'Address not found' ? 404 : 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting address:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete address' },
      { status: 500 }
    );
  }
} 