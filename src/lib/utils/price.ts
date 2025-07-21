import { IOffer } from '../models/Offer';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calculateActualPrice(regularPrice: number, offers: IOffer[]): number | null {
  const now = new Date();

  if (!offers || offers.length === 0) {
    return null;
  }

  // Filter valid offers (current date is between valid_from and valid_until)
  const validOffers = offers.filter(offer => {
    const validFrom = new Date(offer.valid_from);
    const validUntil = new Date(offer.valid_until);
    const isValid = now >= validFrom && now <= validUntil;
    return isValid;
  });

  if (validOffers.length === 0) {
    return null;
  }

  // Calculate the maximum discount
  let maxDiscount = 0;
  for (const offer of validOffers) {
    let discount = 0;
    if (offer.discount_type === 'percentage') {
      discount = (regularPrice * offer.discount_value) / 100;
    } else {
      discount = offer.discount_value;
    }
    maxDiscount = Math.max(maxDiscount, discount);
  }

  // Calculate actual price
  const actualPrice = Math.max(0, regularPrice - maxDiscount);
  
  return actualPrice;
} 