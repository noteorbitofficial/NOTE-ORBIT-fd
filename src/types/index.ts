export type PaymentGateway = 'razorpay' | 'cashfree' | 'phonepe' | 'upi';

export type PaymentStatus = 'pending' | 'processing' | 'successful' | 'failed' | 'cancelled';

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  bookCount: number;
}

export interface EbookCoverConfig {
  imageUrl?: string;
  imageScale?: number;
  textTheme: 'light' | 'dark';
  bgColor: string;
  accentColor: string;
  motif: 'orbit' | 'planes' | 'waves' | 'arches' | 'grid' | 'serif';
}

export interface SampleChapter {
  number: string;
  title: string;
  pages: string[];
}

export interface Ebook {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  author: string;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  description: string;
  highlights: string[];
  tableOfContents: string[];
  regularPrice: number;
  discountedPrice: number;
  currency: string;
  rating: number;
  reviewCount: number;
  salesCount: number;
  isPublished: boolean;
  isAvailable: boolean;
  isFeatured: boolean;
  isBestseller: boolean;
  isNewArrival: boolean;
  isRecommended: boolean;
  pages: number;
  language: string;
  format: string;
  fileSizeMb: number;
  publishedDate: string;
  isbn: string;
  edition: string;
  keywords: string[];
  cover: EbookCoverConfig;
  hasSamplePreview: boolean;
  sampleChapters: SampleChapter[];
}

export interface CartItem {
  ebook: Ebook;
  quantity: number;
  addedAt: string;
}

export interface Coupon {
  code: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  minOrderAmount: number;
  maxDiscountAmount?: number;
  expiresAt: string;
  isActive: boolean;
}

export interface AppliedCoupon {
  code: string;
  discountAmount: number;
  description: string;
}

export interface CustomerProfile {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  country: string;
  emailVerified: boolean;
  notificationsEmail: boolean;
  notificationsWhatsapp: boolean;
  createdAt: string;
}

export interface OrderItem {
  ebookId: string;
  slug: string;
  title: string;
  author: string;
  unitPrice: number;
  quantity: number;
  cover: EbookCoverConfig;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: OrderItem[];
  subtotal: number;
  couponCode?: string;
  discountAmount: number;
  totalAmount: number;
  currency: string;
  paymentGateway: PaymentGateway;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
  verifiedByBackend: boolean;
  sourceMode: 'supabase' | 'preview';
  createdAt: string;
  paidAt?: string;
}

export interface DownloadRecord {
  id: string;
  orderId: string;
  ebookId: string;
  ebookTitle: string;
  downloadedAt: string;
  format: string;
  expiresAt: string;
}

export interface Review {
  id: string;
  ebookId: string;
  ebookTitle: string;
  customerId: string;
  customerName: string;
  customerRole?: string;
  rating: number;
  title: string;
  comment: string;
  isApproved: boolean;
  isVerifiedPurchase: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface NavItem {
  label: string;
  path: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  bookTitle: string;
  rating: number;
}

export interface CmsPageContent {
  slug: string;
  title: string;
  metaDescription: string;
  updatedAt: string;
  sections: { heading: string; body: string }[];
}

export interface PromoPopupConfig {
  enabled: boolean;
  title: string;
  message: string;
  couponCode: string;
  ctaLabel: string;
  ctaPath: string;
  delaySeconds: number;
}

export interface CmsSettings {
  brandName: string;
  tagline: string;
  announcement: {
    enabled: boolean;
    text: string;
    linkText: string;
    linkPath: string;
  };
  navigation: NavItem[];
  hero: {
    kicker: string;
    headline: string;
    subheadline: string;
    primaryCtaLabel: string;
    primaryCtaPath: string;
    secondaryCtaLabel: string;
    secondaryCtaPath: string;
    imageUrl: string;
    imageAlt: string;
  };
  promoBanner: {
    kicker: string;
    title: string;
    description: string;
    couponCode: string;
    ctaLabel: string;
    ctaPath: string;
  };
  specialOffer: {
    title: string;
    subtitle: string;
    code: string;
    discountLabel: string;
    validNote: string;
  };
  contact: {
    email: string;
    phone: string;
    hours: string;
    address: string;
    social: {
      twitter: string;
      instagram: string;
      linkedin: string;
      youtube: string;
    };
  };
  footer: {
    summary: string;
    copyright: string;
  };
  faqs: FaqItem[];
  testimonials: TestimonialItem[];
  pages: Record<string, CmsPageContent>;
  popup: PromoPopupConfig;
  branding: {
    navyHex: string;
    royalHex: string;
    tealHex: string;
  };
}
