import { NextRequest, NextResponse } from 'next/server';
import { Order } from '@/lib/models/Order';
import { User } from '@/lib/models/User';
import { Service } from '@/lib/models/Services';
import { AuthService } from '@/lib/services/AuthService';
import dbConnect from '@/lib/db';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect();
    const token = req.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    const authService = new AuthService();
    const payload = await authService.verifyToken(token);
    if (!payload || !payload.userId) return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });

    const { itemIdx, newHelperId } = await req.json();
    if (typeof itemIdx !== 'number' || !newHelperId) {
      return NextResponse.json({ success: false, error: 'Invalid request' }, { status: 400 });
    }

    const order = await Order.findOne({ _id: params.id, userId: payload.userId });
    if (!order) return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    const item = order.items[itemIdx];
    if (!item) return NextResponse.json({ success: false, error: 'Order item not found' }, { status: 404 });

    // Check for double booking
    const doubleBooked = await Order.findOne({
      'items.helperId': newHelperId,
      'items.serviceId': item.serviceId,
      'items.date': item.date,
      'items.timeSlot': item.timeSlot,
      status: { $in: ['pending', 'confirmed', 'in_progress'] },
      _id: { $ne: order._id }
    });
    if (doubleBooked) {
      return NextResponse.json({ success: false, error: 'Selected helper is already booked for this service, date, and time slot.' }, { status: 400 });
    }

    // Update the helper
    order.items[itemIdx].helperId = newHelperId;
    await order.save();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Replace helper error:', error);
    return NextResponse.json({ success: false, error: 'Failed to replace helper' }, { status: 500 });
  }
} 