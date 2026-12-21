import type { AppliedCoupon, CartItem, Coupon } from '../types';

export function calculateDiscountPercent(regularPrice: number, discountedPrice: number): number {
  if (regularPrice <= 0 || discountedPrice >= regularPrice) {
    return 0;
  }
  return Math.round(((regularPrice - discountedPrice) / regularPrice) * 100);
}

export function formatCurrency(amount: number, currency = 'INR'): string {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  if (currency === 'INR') {
    return `₹${Math.round(safeAmount).toLocaleString('en-IN')}`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(safeAmount);
}

export function calculateSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => {
    const unit = item.ebook.discountedPrice > 0 ? item.ebook.discountedPrice : item.ebook.regularPrice;
    return sum + unit * Math.max(1, item.quantity);
  }, 0);
}

export function calculateSavingsFromList(items: CartItem[]): number {
  return items.reduce((sum, item) => {
    const regular = item.ebook.regularPrice;
    const effective = item.ebook.discountedPrice > 0 ? item.ebook.discountedPrice : regular;
    const diff = Math.max(0, regular - effective);
    return sum + diff * Math.max(1, item.quantity);
  }, 0);
}

export type CouponValidationResult =
  | { ok: true; coupon: AppliedCoupon }
  | { ok: false; error: string };

export function evaluateCoupon(
  rawCode: string,
  subtotal: number,
  coupons: Coupon[],
  nowMs: number = Date.now(),
): CouponValidationResult {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) {
    return { ok: false, error: 'Enter a coupon code to apply a discount.' };
  }
  const found = coupons.find((c) => c.code.toUpperCase() === normalized);
  if (!found || !found.isActive) {
    return { ok: false, error: `Coupon "${normalized}" is not valid or is no longer active.` };
  }
  const expiresMs = Date.parse(found.expiresAt);
  if (Number.isFinite(expiresMs) && expiresMs < nowMs) {
    return { ok: false, error: `Coupon "${normalized}" has expired.` };
  }
  if (subtotal < found.minOrderAmount) {
    return {
      ok: false,
      error: `Minimum order of ${formatCurrency(found.minOrderAmount)} required for ${found.code}.`,
    };
  }

  let discountAmount = 0;
  if (found.discountType === 'percentage') {
    discountAmount = Math.round((subtotal * found.value) / 100);
    if (found.maxDiscountAmount && discountAmount > found.maxDiscountAmount) {
      discountAmount = found.maxDiscountAmount;
    }
  } else {
    discountAmount = Math.round(found.value);
  }
  discountAmount = Math.min(discountAmount, subtotal);

  return {
    ok: true,
    coupon: {
      code: found.code,
      discountAmount,
      description: found.description,
    },
  };
}

export function calculateFinalTotal(subtotal: number, discountAmount: number): number {
  return Math.max(0, Math.round(subtotal - Math.max(0, discountAmount)));
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validatePhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}
