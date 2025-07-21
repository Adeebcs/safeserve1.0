import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';

const razorpay = new Razorpay({
  key_id: 'rzp_test_i9izUUefx8Qaog',
  key_secret: 'n9lKsQsltI1L7M2vW6aypFQI',
});

export async function POST(req: NextRequest) {
  try {
    const { amount } = await req.json();
    if (!amount || amount < 1) {
      return NextResponse.json({ success: false, error: 'Invalid amount' }, { status: 400 });
    }
    const options = {
      amount: amount * 100, // Razorpay expects paise
      currency: 'INR',
      payment_capture: 1,
      notes: { purpose: 'wallet_topup' },
    };
    const order = await razorpay.orders.create(options);
    return NextResponse.json({ success: true, order });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to create Razorpay order' }, { status: 500 });
  }
} 