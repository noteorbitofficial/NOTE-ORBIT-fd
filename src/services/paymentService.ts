import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { BACKEND_SCHEMA } from '../lib/backendSchema';
import { orderService } from './orderService';
import type { AppliedCoupon, CartItem, Order, PaymentGateway, PaymentStatus } from '../types';
import { calculateFinalTotal, calculateSubtotal } from '../utils/commerce';

export interface InitiatePaymentInput {
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: CartItem[];
  coupon: AppliedCoupon | null;
  gateway: PaymentGateway;
}

export interface PaymentSessionResult {
  order: Order;
  checkoutUrl?: string;
  gatewayPayload?: Record<string, unknown>;
}

/**
 * Payment service strictly delegates transaction creation and verification to
 * the backend Edge Functions when Supabase is connected. The browser never
 * marks an order as paid or releases private eBook downloads without backend verification.
 */
export const paymentService = {
  async initiatePayment(input: InitiatePaymentInput): Promise<PaymentSessionResult> {
    if (input.items.length === 0) {
      throw new Error('Your cart is empty.');
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.functions.invoke(BACKEND_SCHEMA.edgeFunctions.createPayment, {
        body: {
          customer_id: input.customerId,
          customer_name: input.customerName,
          customer_email: input.customerEmail,
          customer_phone: input.customerPhone,
          gateway: input.gateway,
          coupon_code: input.coupon?.code ?? null,
          items: input.items.map((i) => ({ ebook_id: i.ebook.id, quantity: i.quantity })),
        },
      });
      if (error || !data?.order) {
        throw new Error(error?.message ?? 'Payment backend did not return a valid order.');
      }
      return {
        order: data.order as Order,
        checkoutUrl: typeof data.checkout_url === 'string' ? data.checkout_url : undefined,
        gatewayPayload: data.gateway_payload as Record<string, unknown> | undefined,
      };
    }

    // Preview mode: creates a local pending order record clearly flagged unverified
    const subtotal = calculateSubtotal(input.items);
    const discountAmount = input.coupon?.discountAmount ?? 0;
    const totalAmount = calculateFinalTotal(subtotal, discountAmount);
    const timestamp = Date.now();
    const order: Order = {
      id: `ord-preview-${timestamp}`,
      orderNumber: `NO-2026-${String(timestamp).slice(-4)}`,
      customerId: input.customerId,
      customerName: input.customerName.trim(),
      customerEmail: input.customerEmail.trim().toLowerCase(),
      customerPhone: input.customerPhone.trim(),
      items: input.items.map((i) => ({
        ebookId: i.ebook.id,
        slug: i.ebook.slug,
        title: i.ebook.title,
        author: i.ebook.author,
        unitPrice: i.ebook.discountedPrice > 0 ? i.ebook.discountedPrice : i.ebook.regularPrice,
        quantity: i.quantity,
        cover: i.ebook.cover,
      })),
      subtotal,
      couponCode: input.coupon?.code,
      discountAmount,
      totalAmount,
      currency: 'INR',
      paymentGateway: input.gateway,
      paymentStatus: 'pending',
      verifiedByBackend: false,
      sourceMode: 'preview',
      createdAt: new Date().toISOString(),
    };

    orderService.savePreviewOrder(order);
    return { order };
  },

  async verifyPaymentStatus(
    orderId: string,
    requestedPreviewOutcome?: Exclude<PaymentStatus, 'processing'>,
  ): Promise<Order> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.functions.invoke(BACKEND_SCHEMA.edgeFunctions.verifyPayment, {
        body: { order_id: orderId },
      });
      if (error || !data?.order) {
        throw new Error(error?.message ?? 'Could not verify payment status with backend.');
      }
      return data.order as Order;
    }

    const existing = await orderService.getById(orderId);
    if (!existing) {
      throw new Error('Order could not be found.');
    }

    const nextStatus: PaymentStatus = requestedPreviewOutcome ?? existing.paymentStatus;
    const updated: Order = {
      ...existing,
      paymentStatus: nextStatus,
      // Strictly false in preview mode because no live payment backend verified it
      verifiedByBackend: false,
      paymentReference:
        nextStatus === 'successful'
          ? `preview_${existing.paymentGateway}_${existing.id.slice(-6)}`
          : existing.paymentReference,
      paidAt: nextStatus === 'successful' ? new Date().toISOString() : undefined,
    };
    orderService.savePreviewOrder(updated);
    return updated;
  },
};
