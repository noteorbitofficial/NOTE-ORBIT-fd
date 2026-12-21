import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/commerce';
import { BookCover } from '../components/BookCover';
import { EmptyState } from '../components/EmptyState';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function CartPage() {
  useDocumentMeta({
    title: 'Shopping Cart — NOTEORBIT',
    description: 'Review your selected digital eBooks, apply discount coupons, and proceed to secure checkout.',
    canonicalPath: '/cart',
  });

  const {
    items,
    subtotal,
    listSavings,
    appliedCoupon,
    couponError,
    couponLoading,
    total,
    removeFromCart,
    updateQuantity,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const navigate = useNavigate();

  const handleCouponSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await applyCoupon(couponInput);
    if (ok) setCouponInput('');
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Your shopping cart is empty"
          description="Add any published PDF & EPUB edition from the NOTEORBIT catalogue to continue."
          action={
            <Link
              to="/explore"
              className="rounded-md bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8]"
            >
              Continue Shopping
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#172554] dark:text-white">
        Shopping Cart
      </h1>
      <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
        All items are digital editions — no shipping address required.
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8">
          <ul className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
            {items.map(({ ebook, quantity }) => {
              const unitPrice = ebook.discountedPrice > 0 ? ebook.discountedPrice : ebook.regularPrice;
              return (
                <li key={ebook.id} className="flex gap-5 py-6">
                  <Link to={`/books/${ebook.slug}`} className="w-20 sm:w-24 shrink-0">
                    <BookCover
                      title={ebook.title}
                      author={ebook.author}
                      cover={ebook.cover}
                      size="sm"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs text-[#64748B] dark:text-slate-400">
                        {ebook.categoryName}
                      </p>
                      <Link
                        to={`/books/${ebook.slug}`}
                        className="mt-0.5 block font-display text-xl font-semibold text-[#0F172A] dark:text-white hover:text-[#2563EB] dark:hover:text-[#60A5FA]"
                      >
                        {ebook.title}
                      </Link>
                      <p className="text-sm text-[#64748B] dark:text-slate-400">
                        {ebook.author} · {ebook.format}
                      </p>

                      <div className="mt-3 flex items-center gap-4">
                        <label className="inline-flex items-center gap-2 text-xs text-[#64748B] dark:text-slate-400">
                          <span>Licenses</span>
                          <select
                            aria-label={`Quantity for ${ebook.title}`}
                            value={quantity}
                            onChange={(e) => updateQuantity(ebook.id, Number(e.target.value))}
                            className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111B33] px-2 py-1 text-xs text-[#0F172A] dark:text-white tabular-nums"
                          >
                            {[1, 2, 3, 4, 5].map((n) => (
                              <option key={n} value={n}>
                                {n}
                              </option>
                            ))}
                          </select>
                        </label>
                        <button
                          type="button"
                          onClick={() => removeFromCart(ebook.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400 hover:underline"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="text-left sm:text-right tabular-nums shrink-0">
                      <p className="text-lg font-semibold text-[#0F172A] dark:text-white">
                        {formatCurrency(unitPrice * quantity, ebook.currency)}
                      </p>
                      {ebook.discountedPrice < ebook.regularPrice && (
                        <p className="text-xs text-[#64748B] dark:text-slate-500 line-through">
                          {formatCurrency(ebook.regularPrice * quantity, ebook.currency)}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-6">
            <Link
              to="/explore"
              className="text-sm font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline"
            >
              Continue Shopping
            </Link>
          </div>
        </div>

        <aside className="lg:col-span-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B33] p-6 space-y-5">
          <h2 className="font-display text-xl font-semibold text-[#0F172A] dark:text-white">
            Order Summary
          </h2>

          <form onSubmit={handleCouponSubmit} className="flex gap-2">
            <label htmlFor="cart-coupon-input" className="sr-only">
              Discount coupon code
            </label>
            <input
              id="cart-coupon-input"
              type="text"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="Coupon code (ORBIT20)"
              className="min-w-0 flex-1 rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] px-3 py-2 text-sm uppercase placeholder:normal-case focus:border-[#2563EB] focus:outline-none"
            />
            <button
              type="submit"
              disabled={couponLoading}
              className="rounded-md border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-medium hover:border-[#2563EB] hover:text-[#2563EB] disabled:opacity-50"
            >
              {couponLoading ? 'Checking...' : 'Apply'}
            </button>
          </form>

          {couponError && (
            <p className="text-xs text-red-600 dark:text-red-400" role="alert">
              {couponError}
            </p>
          )}

          {appliedCoupon && (
            <div className="flex items-center justify-between rounded-md bg-teal-50 dark:bg-teal-950/40 px-3 py-2 text-xs text-[#0F766E] dark:text-[#5EEAD4]">
              <span>
                {appliedCoupon.code}: -{formatCurrency(appliedCoupon.discountAmount)}
              </span>
              <button type="button" onClick={removeCoupon} className="underline">
                Remove
              </button>
            </div>
          )}

          <dl className="space-y-2.5 text-sm tabular-nums border-t border-slate-200 dark:border-slate-800 pt-4">
            <div className="flex justify-between text-[#64748B] dark:text-slate-400">
              <dt>Subtotal</dt>
              <dd>{formatCurrency(subtotal)}</dd>
            </div>
            {listSavings > 0 && (
              <div className="flex justify-between text-[#0F766E] dark:text-[#14B8A6]">
                <dt>Edition Savings</dt>
                <dd>{formatCurrency(listSavings)}</dd>
              </div>
            )}
            {appliedCoupon && (
              <div className="flex justify-between text-[#0F766E] dark:text-[#14B8A6]">
                <dt>Coupon ({appliedCoupon.code})</dt>
                <dd>-{formatCurrency(appliedCoupon.discountAmount)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-3 text-base font-semibold text-[#0F172A] dark:text-white">
              <dt>Total Payable</dt>
              <dd>{formatCurrency(total)}</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#2563EB] px-5 py-3 text-sm font-medium text-white hover:bg-[#1D4ED8] transition-colors"
          >
            Proceed to Checkout
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </aside>
      </div>
    </div>
  );
}
