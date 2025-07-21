import { NextResponse } from 'next/server';
import { SubscriptionService } from '@/lib/services/SubscriptionService';
import { SubscriptionPlan } from '@/lib/models/SubscriptionPlan';

const subscriptionService = new SubscriptionService();

export async function GET() {
  try {
    // Check if any subscription plans exist
    const existingPlans = await SubscriptionPlan.countDocuments();
    
    if (existingPlans === 0) {
      // Create default subscription plans
      const defaultPlans = [
        {
          name: 'Basic Plan',
          price: 299,
          duration_days: 30,
          service_discount: 10,
          helper_replacement: false,
          refund_on_cancel: 0,
          exclusive_deals: false,
          wallet_cashback: 5,
          chat_feature: true,
          video_call_feature: false
        },
        {
          name: 'Premium Plan',
          price: 599,
          duration_days: 30,
          service_discount: 20,
          helper_replacement: true,
          refund_on_cancel: 50,
          exclusive_deals: true,
          wallet_cashback: 10,
          chat_feature: true,
          video_call_feature: true
        },
        {
          name: 'Ultimate Plan',
          price: 999,
          duration_days: 30,
          service_discount: 30,
          helper_replacement: true,
          refund_on_cancel: 100,
          exclusive_deals: true,
          wallet_cashback: 15,
          chat_feature: true,
          video_call_feature: true
        }
      ];

      for (const planData of defaultPlans) {
        await subscriptionService.createSubscriptionPlan({
          name: planData.name,
          price: planData.price,
          durationDays: planData.duration_days,
          serviceDiscount: planData.service_discount,
          helperReplacement: planData.helper_replacement,
          refundOnCancel: planData.refund_on_cancel,
          exclusiveDeals: planData.exclusive_deals,
          walletCashback: planData.wallet_cashback,
          chatFeature: planData.chat_feature,
          videoCallFeature: planData.video_call_feature
        });
      }
    }

    const result = await subscriptionService.getSubscriptionPlans({});

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to fetch subscription plans' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      plans: result.plans
    });
  } catch (error: any) {
    console.error('Error fetching subscription plans:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch subscription plans' },
      { status: 500 }
    );
  }
} 