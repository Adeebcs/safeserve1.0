export interface SubscriptionPlan {
  _id: string;
  name: string;
  price: number;
  durationDays: number;
  serviceDiscount: number;
  helperReplacement: boolean;
  refundOnCancel: number;
  exclusiveDeals: boolean;
  walletCashback: number;
  chatFeature: boolean;
  videoCallFeature: boolean;
}

export interface UserSubscription {
  id: string;
  name: string;
  valid_until: string;
}

export type PaymentMethod = 'wallet' | 'razorpay'; 