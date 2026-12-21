import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { BACKEND_SCHEMA } from '../lib/backendSchema';
import { PREVIEW_EBOOKS } from '../data/previewCatalog';
import type { Order } from '../types';

const ORDERS_KEY = 'noteorbit_preview_orders';

function seedDemoOrders(customerId: string): Order[] {
  if (customerId !== 'preview-cust-001') return [];
  const book = PREVIEW_EBOOKS[0];
  return [
    {
      id: 'ord-preview-1001',
      orderNumber: 'NO-2026-1001',
      customerId,
      customerName: 'Aarav Kulkarni',
      customerEmail: 'reader@noteorbit.com',
      customerPhone: '+91 98450 11223',
      items: [
        {
          ebookId: book.id,
          slug: book.slug,
          title: book.title,
          author: book.author,
          unitPrice: book.discountedPrice,
          quantity: 1,
          cover: book.cover,
        },
      ],
      subtotal: book.discountedPrice,
      discountAmount: 0,
      totalAmount: book.discountedPrice,
      currency: 'INR',
      paymentGateway: 'razorpay',
      paymentStatus: 'successful',
      paymentReference: 'preview_ref_1001',
      verifiedByBackend: false,
      sourceMode: 'preview',
      createdAt: '2026-11-10T09:15:00Z',
      paidAt: '2026-11-10T09:15:40Z',
    },
  ];
}

function loadPreviewOrders(): Order[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    return raw ? (JSON.parse(raw) as Order[]) : [];
  } catch {
    return [];
  }
}

function savePreviewOrders(orders: Order[]): void {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  } catch {
    // ignore storage errors
  }
}

export const orderService = {
  async listByCustomer(customerId: string): Promise<Order[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from(BACKEND_SCHEMA.tables.orders)
        .select('*')
        .eq('customer_id', customerId)
        .order('created_at', { ascending: false });
      if (error) throw new Error(`Could not load orders: ${error.message}`);
      return (data ?? []).map((row) => ({
        id: String(row.id),
        orderNumber: String(row.order_number ?? row.id),
        customerId: String(row.customer_id),
        customerName: String(row.customer_name ?? ''),
        customerEmail: String(row.customer_email ?? ''),
        customerPhone: String(row.customer_phone ?? ''),
        items: Array.isArray(row.items) ? (row.items as Order['items']) : [],
        subtotal: Number(row.subtotal ?? 0),
        couponCode: typeof row.coupon_code === 'string' ? row.coupon_code : undefined,
        discountAmount: Number(row.discount_amount ?? 0),
        totalAmount: Number(row.total_amount ?? 0),
        currency: String(row.currency ?? 'INR'),
        paymentGateway: (row.payment_gateway as Order['paymentGateway']) ?? 'razorpay',
        paymentStatus: (row.payment_status as Order['paymentStatus']) ?? 'pending',
        paymentReference: typeof row.payment_reference === 'string' ? row.payment_reference : undefined,
        verifiedByBackend: Boolean(row.verified_by_backend ?? false),
        sourceMode: 'supabase',
        createdAt: String(row.created_at),
        paidAt: typeof row.paid_at === 'string' ? row.paid_at : undefined,
      }));
    }

    const stored = loadPreviewOrders();
    const mine = stored.filter((o) => o.customerId === customerId);
    if (mine.length === 0 && customerId === 'preview-cust-001') {
      const seeded = seedDemoOrders(customerId);
      savePreviewOrders([...stored, ...seeded]);
      return seeded;
    }
    return mine.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  },

  async getById(orderId: string, customerId?: string): Promise<Order | null> {
    if (isSupabaseConfigured && supabase) {
      let query = supabase.from(BACKEND_SCHEMA.tables.orders).select('*').eq('id', orderId);
      if (customerId) query = query.eq('customer_id', customerId);
      const { data, error } = await query.maybeSingle();
      if (error || !data) return null;
      return {
        id: String(data.id),
        orderNumber: String(data.order_number ?? data.id),
        customerId: String(data.customer_id),
        customerName: String(data.customer_name ?? ''),
        customerEmail: String(data.customer_email ?? ''),
        customerPhone: String(data.customer_phone ?? ''),
        items: Array.isArray(data.items) ? (data.items as Order['items']) : [],
        subtotal: Number(data.subtotal ?? 0),
        couponCode: typeof data.coupon_code === 'string' ? data.coupon_code : undefined,
        discountAmount: Number(data.discount_amount ?? 0),
        totalAmount: Number(data.total_amount ?? 0),
        currency: String(data.currency ?? 'INR'),
        paymentGateway: (data.payment_gateway as Order['paymentGateway']) ?? 'razorpay',
        paymentStatus: (data.payment_status as Order['paymentStatus']) ?? 'pending',
        paymentReference: typeof data.payment_reference === 'string' ? data.payment_reference : undefined,
        verifiedByBackend: Boolean(data.verified_by_backend ?? false),
        sourceMode: 'supabase',
        createdAt: String(data.created_at),
        paidAt: typeof data.paid_at === 'string' ? data.paid_at : undefined,
      };
    }
    const found = loadPreviewOrders().find((o) => o.id === orderId);
    if (!found) return null;
    if (customerId && found.customerId !== customerId) return null;
    return found;
  },

  savePreviewOrder(order: Order): void {
    const existing = loadPreviewOrders().filter((o) => o.id !== order.id);
    savePreviewOrders([order, ...existing]);
  },
};
