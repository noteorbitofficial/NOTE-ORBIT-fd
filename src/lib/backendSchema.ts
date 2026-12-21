/**
 * Central mapping between the NOTEORBIT frontend service layer and an existing
 * Supabase backend. When connecting your live Supabase project, adjust table,
 * storage bucket, and Edge Function names here instead of editing UI components.
 */
export const BACKEND_SCHEMA = {
  tables: {
    ebooks: 'ebooks',
    categories: 'categories',
    cartItems: 'cart_items',
    orders: 'orders',
    orderItems: 'order_items',
    coupons: 'coupons',
    reviews: 'reviews',
    profiles: 'profiles',
    downloads: 'ebook_downloads',
    cmsSettings: 'website_settings',
    cmsPages: 'cms_pages',
    contactMessages: 'contact_messages',
    newsletterSubscribers: 'newsletter_subscribers',
  },
  storage: {
    coversBucket: 'ebook-covers',
    samplesBucket: 'ebook-samples',
    privateEbooksBucket: 'private-ebooks',
  },
  edgeFunctions: {
    createPayment: 'create-payment',
    verifyPayment: 'verify-payment',
    validateCoupon: 'validate-coupon',
    getSecureDownloadUrl: 'get-secure-download-url',
    sendNotification: 'send-notification',
  },
} as const;
