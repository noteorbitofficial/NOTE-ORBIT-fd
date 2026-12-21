import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/commerce';
import { BookCover } from './BookCover';

export function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    appliedCoupon,
    couponError,
    couponLoading,
    total,
    isDrawerOpen,
    closeDrawer,
    removeFromCart,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const [couponInput, setCouponInput] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await applyCoupon(couponInput);
    if (ok) setCouponInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
      onClick={closeDrawer}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col bg-white dark:bg-[#111B33] text-[#0F172A] dark:text-slate-100 shadow-2xl border-l border-slate-200 dark:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <div>
            <h2 className="font-display text-xl font-semibold">Shopping Cart</h2>
            <p className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
              {itemCount} {itemCount === 1 ? 'digital edition' : 'digital editions'}
            </p>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close shopping cart"
            className="rounded-md p-2 text-[#64748B] hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#0F172A] dark:hover:text-white transition-colors"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="h-10 w-10 text-slate-300 dark:text-slate-600" aria-hidden="true" />
              <p className="mt-4 font-display text-lg font-medium">Your cart is empty</p>
              <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400 max-w-xs">
                Browse curated digital handbooks and add your next read to begin.
              </p>
              <button
                type="button"
                onClick={() => {
                  closeDrawer();
                  navigate('/explore');
                }}
                className="mt-6 rounded-md bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8] transition-colors"
              >
                Explore Books
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800">
              {items.map(({ ebook }) => {
                const price = ebook.discountedPrice > 0 ? ebook.discountedPrice : ebook.regularPrice;
                return (
                  <li key={ebook.id} className="flex gap-4 py-4 first:pt-0">
                    <Link
                      to={`/books/${ebook.slug}`}
                      onClick={closeDrawer}
                      className="w-16 shrink-0"
                    >
                      <BookCover
                        title={ebook.title}
                        author={ebook.author}
                        cover={ebook.cover}
                        size="sm"
                      />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/books/${ebook.slug}`}
                          onClick={closeDrawer}
                          className="font-display text-base font-semibold leading-snug hover:text-[#2563EB] dark:hover:text-[#60A5FA] line-clamp-1"
                        >
                          {ebook.title}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(ebook.id)}
                          aria-label={`Remove ${ebook.title} from cart`}
                          className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="text-xs text-[#64748B] dark:text-slate-400">
                        {ebook.author} · {ebook.format}
                      </p>
                      <div className="mt-auto pt-2 flex items-baseline gap-2 tabular-nums">
                        <span className="text-sm font-semibold">{formatCurrency(price, ebook.currency)}</span>
                        {ebook.discountedPrice < ebook.regularPrice && (
                          <span className="text-xs text-[#64748B] dark:text-slate-500 line-through">
                            {formatCurrency(ebook.regularPrice, ebook.currency)}
                          </span>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B1120] px-6 py-5 space-y-4">
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <label htmlFor="drawer-coupon" className="sr-only">
                Coupon code
              </label>
              <input
                id="drawer-coupon"
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Coupon code (e.g. ORBIT20)"
                className="min-w-0 flex-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111B33] px-3 py-2 text-sm uppercase placeholder:normal-case focus:border-[#2563EB] focus:outline-none"
              />
              <button
                type="submit"
                disabled={couponLoading}
                className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111B33] px-4 py-2 text-xs font-medium hover:border-[#2563EB] hover:text-[#2563EB] disabled:opacity-50 whitespace-nowrap"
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
              <div className="flex items-center justify-between text-xs text-[#0F766E] dark:text-[#14B8A6]">
                <span>
                  Applied {appliedCoupon.code} (-{formatCurrency(appliedCoupon.discountAmount)})
                </span>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="underline hover:text-[#0F172A] dark:hover:text-white"
                >
                  Remove
                </button>
              </div>
            )}

            <dl className="space-y-1.5 text-sm tabular-nums">
              <div className="flex justify-between text-[#64748B] dark:text-slate-400">
                <dt>Subtotal</dt>
                <dd>{formatCurrency(subtotal)}</dd>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-[#0F766E] dark:text-[#14B8A6]">
                  <dt>Discount ({appliedCoupon.code})</dt>
                  <dd>-{formatCurrency(appliedCoupon.discountAmount)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-2 text-base font-semibold text-[#0F172A] dark:text-white">
                <dt>Total</dt>
                <dd>{formatCurrency(total)}</dd>
              </div>
            </dl>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  closeDrawer();
                  navigate('/checkout');
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#2563EB] px-5 py-3 text-sm font-medium text-white hover:bg-[#1D4ED8] transition-colors"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <Link
                to="/cart"
                onClick={closeDrawer}
                className="text-center text-xs font-medium text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white py-1"
              >
                View Full Cart
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
