import { NextResponse } from 'next/server';
import { container } from '@/lib/container';
import { AuthService } from '@/lib/services/AuthService';
import { CartService } from '@/lib/services/CartService';

const authService = container.get<AuthService>('AuthService');
const cartService = container.get<CartService>('CartService');

export async function GET(request: Request) {
  try {
    const token = request.headers.get('cookie')?.split(';')
      .find(c => c.trim().startsWith('token='))
      ?.split('=')[1];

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

    const result = await cartService.getCartItems(decoded.userId);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to fetch cart items' },
        { status: 500 }
      );
    }

    return NextResponse.json(result.cartItems);
  } catch (error) {
    console.error('Error in cart GET API:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cart items' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const token = request.headers.get('cookie')?.split(';')
      .find(c => c.trim().startsWith('token='))
      ?.split('=')[1];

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

    const cartData = await request.json();

    const result = await cartService.addToCart({
      userId: decoded.userId,
      serviceId: cartData.serviceId,
      helperId: cartData.helperId,
      date: new Date(cartData.date),
      timeSlot: cartData.timeSlot,
      quantity: cartData.quantity || 1
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to add item to cart' },
        { status: 400 }
      );
    }

    return NextResponse.json(result.cartItem);
  } catch (error) {
    console.error('Error in cart POST API:', error);
    return NextResponse.json(
      { error: 'Failed to add item to cart' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const token = request.headers.get('cookie')?.split(';')
      .find(c => c.trim().startsWith('token='))
      ?.split('=')[1];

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

    const result = await cartService.clearCart({ userId: decoded.userId });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to clear cart' },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Cart cleared successfully'
    });
  } catch (error) {
    console.error('Error in cart DELETE API:', error);
    return NextResponse.json(
      { error: 'Failed to clear cart' },
      { status: 500 }
    );
  }
} 