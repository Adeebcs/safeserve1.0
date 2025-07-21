export interface CartItem {
  _id: string;
  serviceId: {
    _id: string;
    name: string;
    description: string;
    unit: string;
    regularPrice: number;
    actualPrice?: number | null;
  };
  helperId: {
    _id: string;
    name: string;
    rating: number;
  };
  quantity: number;
  date: string;
  timeSlot: string;
}

export interface Address {
  _id: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  phoneNumber: string;
  isDefault: boolean;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
}

export interface SubscriptionPlan {
  _id: string;
  name: string;
  serviceDiscount: number;
  wallet_cashback: number;
} 