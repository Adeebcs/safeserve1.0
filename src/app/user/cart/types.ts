export interface CartItem {
  _id: string;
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
  date: string;
  timeSlot: string;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  validFrom: string;
  validUntil: string;
  serviceIds?: string[];
  categoryIds?: string[];
}

export interface SubscriptionPlan {
  _id: string;
  name: string;
  serviceDiscount: number;
} 