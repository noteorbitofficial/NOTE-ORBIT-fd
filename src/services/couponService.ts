import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { BACKEND_SCHEMA } from '../lib/backendSchema';
import { PREVIEW_COUPONS } from '../data/previewCatalog';
import { evaluateCoupon, type CouponValidationResult } from '../utils/commerce';

export const couponService = {
  async validate(code: string, subtotal: number): Promise<CouponValidationResult> {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      return { ok: false, error: 'Enter a coupon code to apply a discount.' };
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.functions.invoke(BACKEND_SCHEMA.edgeFunctions.validateCoupon, {
        body: { code: trimmed, subtotal },
      });
      if (error) {
        return { ok: false, error: error.message || 'Unable to verify coupon with backend.' };
      }
      if (!data?.valid) {
        return { ok: false, error: data?.message || 'This coupon is invalid or expired.' };
      }
      return {
        ok: true,
        coupon: {
          code: String(data.code ?? trimmed),
          discountAmount: Number(data.discount_amount ?? 0),
          description: String(data.description ?? 'Discount applied'),
        },
      };
    }

    return evaluateCoupon(trimmed, subtotal, PREVIEW_COUPONS);
  },
};
