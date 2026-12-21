import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { paymentService } from '../services';
import { getBackendConnectionStatus } from '../lib/supabase';
import { formatCurrency, validateEmail, validatePhone } from '../utils/commerce';
import type { PaymentGateway } from '../types';
import { EmptyState } from '../components/EmptyState';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const GATEWAYS: { id: PaymentGateway; name: string; subtitle: string }[] = [
  { id: 'razorpay', name: 'Razorpay', subtitle: 'Cards, UPI, Netbanking & Wallets' },
  { id: 'cashfree', name: 'Cashfree', subtitle: 'Instant UPI, Cards & Bank Transfer' },
  { id: 'phonepe', name: 'PhonePe Payment Gateway', subtitle: 'PhonePe App, UPI & Cards' },
  { id: 'upi', name: 'Direct UPI', subtitle: 'GPay, BHIM, Paytm & Any UPI App' },
];

export function CheckoutPage() {
  useDocumentMeta({
    title: 'Checkout — NOTEORBIT',
    description: 'Complete your digital eBook order through backend-verified payment gateways.',
    canonicalPath: '/checkout',
  });

  const {
    items,
    subtotal,
    appliedCoupon,
    couponError,
    couponLoading,
    total,
    applyCoupon,
    removeCoupon,
    clearCart,
  } = useCart();
  const { user } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const backendStatus = getBackendConnectionStatus();

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [gateway, setGateway] = useState<PaymentGateway>('razorpay');
  const [couponInput, setCouponInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="No eBooks selected for checkout"
          description="Add one or more editions to your cart before starting checkout."
          action={
            <Link
              to="/explore"
              className="rounded-md bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8]"
            >
              Browse Catalogue
            </Link>
          }
        />
      </div>
    );
  }

  const handleCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await applyCoupon(couponInput);
    if (ok) setCouponInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (fullName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!validateEmail(email)) {
      setFormError('Please enter a valid email address for order delivery.');
      return;
    }
    if (phone.trim() && !validatePhone(phone)) {
      setFormError('Please enter a valid 10–15 digit phone number or leave it blank.');
      return;
    }

    setSubmitting(true);
    try {
      const session = await paymentService.initiatePayment({
        customerId: user?.id ?? 'guest-preview',
        customerName: fullName,
        customerEmail: email,
        customerPhone: phone,
        items,
        coupon: appliedCoupon,
        gateway,
      });

      clearCart();

      if (session.checkoutUrl) {
        window.location.assign(session.checkoutUrl);
        return;
      }

      navigate(`/orders/${session.order.id}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to initiate payment.';
      setFormError(msg);
      notify(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#172554] dark:text-white">
        Checkout
      </h1>
      <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
        Instant digital delivery — no physical shipping details needed.
      </p>

      {!backendStatus.configured && (
        <div className="mt-6 rounded-md border border-amber-300/70 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
          Preview mode: live Supabase payment gateways are not connected yet ({backendStatus.missingVars.join(', ')} unset). Orders created here remain flagged unverified until your backend Edge Functions confirm payment.
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 grid gap-10 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-8">
          <section className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B33] p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#0F172A] dark:text-white">
              Customer Information
            </h2>

            <div>
              <label htmlFor="chk-name" className="block text-xs font-medium text-[#475569] dark:text-slate-300 mb-1.5">
                Full Name
              </label>
              <input
                id="chk-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="chk-email" className="block text-xs font-medium text-[#475569] dark:text-slate-300 mb-1.5">
                  Email Address
                </label>
                <input
                  id="chk-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="chk-phone" className="block text-xs font-medium text-[#475569] dark:text-slate-300 mb-1.5">
                  Phone Number (Optional, for WhatsApp alerts)
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B33] p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#0F172A] dark:text-white">
              Payment Gateway
            </h2>
            <div className="space-y-2.5" role="radiogroup" aria-label="Select payment gateway">
              {GATEWAYS.map((option) => (
                <label
                  key={option.id}
                  className={`flex cursor-pointer items-center justify-between gap-4 rounded-md border px-4 py-3.5 transition-colors ${
                    gateway === option.id
                      ? 'border-[#2563EB] bg-blue-50/50 dark:bg-blue-950/30'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="gateway"
                      value={option.id}
                      checked={gateway === option.id}
                      onChange={() => setGateway(option.id)}
                      className="accent-[#2563EB]"
                    />
                    <div>
                      <p className="text-sm font-medium text-[#0F172A] dark:text-white">
                        {option.name}
                      </p>
                      <p className="text-xs text-[#64748B] dark:text-slate-400">
                        {option.subtitle}
                      </p>
                    </div>
                  </div>
                </label>
              ))}
            </div>
            <p className="flex items-center gap-2 text-xs text-[#64748B] dark:text-slate-400 pt-2">
              <ShieldCheck className="h-4 w-4 text-[#0F766E] dark:text-[#14B8A6] shrink-0" aria-hidden="true" />
              Payment credentials remain strictly on your backend. Orders unlock only after server verification.
            </p>
          </section>

          {formError && (
            <p className="text-sm text-red-600 dark:text-red-400" role="alert">
              {formError}
            </p>
          )}
        </div>

        <aside className="lg:col-span-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B33] p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-display text-xl font-semibold text-[#0F172A] dark:text-white">
            Order Summary
          </h2>

          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {items.map(({ ebook, quantity }) => {
              const price = ebook.discountedPrice > 0 ? ebook.discountedPrice : ebook.regularPrice;
              return (
                <li key={ebook.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{ebook.title}</p>
                    <p className="text-xs text-[#64748B] dark:text-slate-400">
                      {ebook.author} · Qty {quantity}
                    </p>
                  </div>
                  <span className="tabular-nums font-medium shrink-0">
                    {formatCurrency(price * quantity, ebook.currency)}
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="flex gap-2">
            <label htmlFor="checkout-coupon" className="sr-only">
              Coupon code
            </label>
            <input
              id="checkout-coupon"
              type="text"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="Coupon code (ORBIT20)"
              className="min-w-0 flex-1 rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] px-3 py-2 text-sm uppercase placeholder:normal-case focus:border-[#2563EB] focus:outline-none"
            />
            <button
              type="button"
              disabled={couponLoading}
              onClick={handleCoupon}
              className="rounded-md border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-medium hover:border-[#2563EB]"
            >
              {couponLoading ? 'Checking...' : 'Apply'}
            </button>
          </div>

          {couponError && (
            <p className="text-xs text-red-600 dark:text-red-400" role="alert">
              {couponError}
            </p>
          )}
          {appliedCoupon && (
            <div className="flex items-center justify-between text-xs text-[#0F766E] dark:text-[#14B8A6]">
              <span>Applied {appliedCoupon.code}</span>
              <button type="button" onClick={removeCoupon} className="underline">
                Remove
              </button>
            </div>
          )}

          <dl className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-4 text-sm tabular-nums">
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
            <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-3 text-lg font-semibold text-[#0F172A] dark:text-white">
              <dt>Final Payable</dt>
              <dd>{formatCurrency(total)}</dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#2563EB] px-5 py-3 text-sm font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-50 transition-colors"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            {submitting ? 'Initiating Payment...' : `Pay ${formatCurrency(total)}`}
          </button>
        </aside>
      </form>
    </div>
  );
}
