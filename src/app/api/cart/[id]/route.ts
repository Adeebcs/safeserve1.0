import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/services/AuthService';
import connectToDatabase from '@/lib/db';
import { Cart } from '@/lib/models/Cart';
import { Document } from 'mongoose';

interface CartItem {
  _id: string;
  userId: string;
  serviceId: {
    _id: string;
    name: string;
    description: string;
    unit: string;
    regularPrice: number;
    actualPrice?: number;
  };
  helperId: {
    _id: string;
    name: string;
    rating: number;
  };
  quantity: number;
  date: Date;
  timeSlot: string;
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authService = new AuthService();
    const token = request.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const decoded = await authService.verifyToken(token);
    if (!decoded || typeof decoded !== 'object' || !('userId' in decoded) || typeof decoded.userId !== 'string') {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    await connectToDatabase();
    const cartItem = await Cart.findById(params.id)
      .populate({
        path: 'serviceId',
        select: 'name description unit regularPrice actualPrice'
      })
      .populate('helperId', 'name rating')
      .lean() as unknown as CartItem;

    if (!cartItem) {
      return NextResponse.json(
        { error: 'Cart item not found' },
        { status: 404 }
      );
    }

    if (cartItem.userId.toString() !== decoded.userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }

    return NextResponse.json(cartItem);
  } catch (error) {
    console.error('Error in cart item GET API:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cart item' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authService = new AuthService();
    const token = request.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const decoded = await authService.verifyToken(token);
    if (!decoded || typeof decoded !== 'object' || !('userId' in decoded) || typeof decoded.userId !== 'string') {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    await connectToDatabase();
    const { quantity } = await request.json();

    const cartItem = await Cart.findById(params.id);
    if (!cartItem) {
      return NextResponse.json(
        { error: 'Cart item not found' },
        { status: 404 }
      );
    }

    if (cartItem.userId.toString() !== decoded.userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }

    cartItem.quantity = quantity;
    await cartItem.save();

    return NextResponse.json(cartItem);
  } catch (error) {
    console.error('Error in cart item PATCH API:', error);
    return NextResponse.json(
      { error: 'Failed to update cart item' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authService = new AuthService();
    const token = request.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const decoded = await authService.verifyToken(token);
    if (!decoded || typeof decoded !== 'object' || !('userId' in decoded) || typeof decoded.userId !== 'string') {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    await connectToDatabase();
    const cartItem = await Cart.findById(params.id);
    if (!cartItem) {
      return NextResponse.json(
        { error: 'Cart item not found' },
        { status: 404 }
      );
    }

    if (cartItem.userId.toString() !== decoded.userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }

    await cartItem.deleteOne();
    return NextResponse.json({ message: 'Cart item deleted successfully' });
  } catch (error) {
    console.error('Error in cart item DELETE API:', error);
    return NextResponse.json(
      { error: 'Failed to delete cart item' },
      { status: 500 }
    );
  }
} 