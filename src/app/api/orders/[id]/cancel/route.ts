import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import { AuthService } from '@/lib/services/AuthService';
import { Order } from '@/lib/models/Order';
import { User } from '@/lib/models/User';
import { WalletTransactionRepository } from '@/lib/repositories/WalletTransactionRepository';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const authService = new AuthService();
    const payload = await authService.verifyToken(token);
    if (!payload || !payload.userId) {
      return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });
    }

    await connectToDatabase();

    // Find the order
    const order = await Order.findOne({
      _id: params.id,
      userId: payload.userId
    });

    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }

    // Check if order can be cancelled
    if (order.status === 'cancelled') {
      return NextResponse.json({ success: false, error: 'Order is already cancelled' }, { status: 400 });
    }

    if (order.status === 'completed') {
      return NextResponse.json({ success: false, error: 'Cannot cancel completed order' }, { status: 400 });
    }

    // Check if payment was completed
    if (order.paymentStatus === 'completed') {
      // Find user and refund to wallet
      const user = await User.findById(payload.userId);
      if (!user) {
        return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
      }

      // Determine refund percentage based on user's subscription
      let refundPercent = 50;
      let subscriptionId = null;
      let subscriptionName = null;
      if (user.subscription) {
        const SubscriptionPlan = require('@/lib/models/SubscriptionPlan').SubscriptionPlan;
        const plan = await SubscriptionPlan.findById(user.subscription);
        if (plan) {
          refundPercent = plan.refund_on_cancel || 50;
          subscriptionId = plan._id?.toString();
          subscriptionName = plan.name;
        }
      }
      const refundAmount = order.totalAmount * (refundPercent / 100);
      console.log('[Order Cancel Debug]', {
        userSubscription: user.subscription || null,
        subscriptionId,
        subscriptionName,
        refundPercent,
        refundAmount,
        orderId: order._id.toString(),
        userId: user._id.toString()
      });

      // Add refund to wallet
      user.wallet = (user.wallet || 0) + refundAmount;
      await user.save();

      // Record wallet transaction
      const walletTransactionRepository = new WalletTransactionRepository();
      await walletTransactionRepository.create({
        userId: user._id,
        amount: refundAmount,
        type: 'credit',
        status: 'success',
        createdAt: new Date(),
        orderId: order._id,
        description: `Order cancellation refund (${refundPercent}%)`
      });

      // Reverse cashback if it exists
      let cashbackTxRaw = await walletTransactionRepository.findOne({
        orderId: order._id,
        type: 'credit',
        description: /Cashback/
      });
      // If findOne ever returns an array, use the first element
      if (Array.isArray(cashbackTxRaw)) cashbackTxRaw = cashbackTxRaw[0];
      const cashbackTx = cashbackTxRaw as { amount?: number } | null;
      if (cashbackTx && typeof cashbackTx.amount === 'number') {
        user.wallet = (user.wallet || 0) - cashbackTx.amount;
        await user.save();
        await walletTransactionRepository.create({
          userId: user._id,
          amount: cashbackTx.amount,
          type: 'debit',
          status: 'success',
          createdAt: new Date(),
          orderId: order._id,
          description: 'Reversal of cashback for cancelled order'
        });
        console.log('[Order Cancel Debug] Cashback reversed:', {
          cashbackAmount: cashbackTx.amount,
          orderId: order._id.toString(),
          userId: user._id.toString()
        });
      }
    }

    // Update order status
    order.status = 'cancelled';
    await order.save();

    return NextResponse.json({
      success: true,
      message: 'Order cancelled successfully',
      refunded: order.paymentStatus === 'completed',
      refundAmount: order.paymentStatus === 'completed' ? order.totalAmount * 0.5 : 0
    });
  } catch (error) {
    console.error('Error cancelling order:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to cancel order' },
      { status: 500 }
    );
  }
} 