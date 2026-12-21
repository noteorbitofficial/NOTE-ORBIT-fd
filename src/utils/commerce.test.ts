import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDiscountPercent,
  calculateFinalTotal,
  calculateSubtotal,
  evaluateCoupon,
  formatCurrency,
  validateEmail,
  validatePhone,
} from './commerce';
import type { CartItem, Coupon, Ebook } from '../types';

const sampleBook = (regular: number, discounted: number): Ebook => ({
  id: 'b1',
  slug: 'test-book',
  title: 'Test',
  subtitle: 'Sub',
  author: 'Author',
  categoryId: 'c1',
  categorySlug: 'business',
  categoryName: 'Business',
  description: 'Desc',
  highlights: [],
  tableOfContents: [],
  regularPrice: regular,
  discountedPrice: discounted,
  currency: 'INR',
  rating: 4.8,
  reviewCount: 10,
  salesCount: 100,
  isPublished: true,
  isAvailable: true,
  isFeatured: false,
  isBestseller: false,
  isNewArrival: false,
  isRecommended: false,
  pages: 100,
  language: 'English',
  format: 'PDF',
  fileSizeMb: 5,
  publishedDate: '2026-01-01',
  isbn: '123',
  edition: '1st',
  keywords: [],
  cover: { textTheme: 'light', bgColor: '#172554', accentColor: '#14B8A6', motif: 'orbit' },
  hasSamplePreview: false,
  sampleChapters: [],
});

const coupons: Coupon[] = [
  {
    code: 'ORBIT20',
    description: '20% off',
    discountType: 'percentage',
    value: 20,
    minOrderAmount: 300,
    maxDiscountAmount: 200,
    expiresAt: '2027-12-31T00:00:00Z',
    isActive: true,
  },
  {
    code: 'FLAT100',
    description: '100 off',
    discountType: 'fixed',
    value: 100,
    minOrderAmount: 500,
    expiresAt: '2027-12-31T00:00:00Z',
    isActive: true,
  },
  {
    code: 'OLD',
    description: 'Expired',
    discountType: 'percentage',
    value: 15,
    minOrderAmount: 0,
    expiresAt: '2025-01-01T00:00:00Z',
    isActive: true,
  },
];

test('calculateDiscountPercent handles regular and discounted prices', () => {
  assert.equal(calculateDiscountPercent(1000, 750), 25);
  assert.equal(calculateDiscountPercent(500, 500), 0);
  assert.equal(calculateDiscountPercent(0, 100), 0);
});

test('calculateSubtotal uses discounted price when lower', () => {
  const items: CartItem[] = [
    { ebook: sampleBook(699, 449), quantity: 1, addedAt: '2026-01-01' },
    { ebook: sampleBook(500, 0), quantity: 2, addedAt: '2026-01-01' },
  ];
  assert.equal(calculateSubtotal(items), 1449);
});

test('evaluateCoupon validates percentage cap, minimum spend, and expiry', () => {
  const now = Date.parse('2026-06-01T00:00:00Z');
  const capped = evaluateCoupon('orbit20', 1500, coupons, now);
  assert.equal(capped.ok, true);
  if (capped.ok) {
    assert.equal(capped.coupon.code, 'ORBIT20');
    assert.equal(capped.coupon.discountAmount, 200);
  }

  const belowMin = evaluateCoupon('FLAT100', 400, coupons, now);
  assert.equal(belowMin.ok, false);

  const expired = evaluateCoupon('OLD', 1000, coupons, now);
  assert.equal(expired.ok, false);

  const invalid = evaluateCoupon('NOPE', 1000, coupons, now);
  assert.equal(invalid.ok, false);
});

test('calculateFinalTotal never drops below zero', () => {
  assert.equal(calculateFinalTotal(449, 100), 349);
  assert.equal(calculateFinalTotal(200, 500), 0);
});

test('formatCurrency formats INR neatly', () => {
  assert.equal(formatCurrency(1250, 'INR'), '₹1,250');
});

test('email and phone validators accept valid inputs and reject bad ones', () => {
  assert.equal(validateEmail('reader@noteorbit.com'), true);
  assert.equal(validateEmail('not-an-email'), false);
  assert.equal(validatePhone('+91 98765 43210'), true);
  assert.equal(validatePhone('1234'), false);
});
