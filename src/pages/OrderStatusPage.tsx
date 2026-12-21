import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Clock, RefreshCw, XCircle } from 'lucide-react';
import { orderService, paymentService } from '../services';
import type { Order, PaymentStatus } from '../types';
import { formatCurrency } from '../utils/commerce';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { EmptyState } from '../components/EmptyState';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const STATUS_META: Record<
  PaymentStatus,
  { label: string; description: string; colorClass: string }
> = {
  pending: {
    label: 'Payment Pending',
    description:
      'Your order record is created and awaiting payment confirmation from the configured gateway backend.',
    colorClass: 'text-amber-700 dark:text-amber-400',
  },
  processing: {
    label: 'Verifying Payment',
    description: 'Checking transaction status directly with the backend payment verifier.',
    colorClass: 'text-[#2563EB] dark:text-[#60A5FA]',
  },
  successful: {
    label: 'Payment Recorded',
    description: 'Transaction completed. Verified digital downloads unlock inside My Digital Library.',
    colorClass: 'text-[#0F766E] dark:text-[#14B8A6]',
  },
  failed: {
    label: 'Payment Failed',
    description: 'The payment transaction could not be completed. No eBooks have been released.',
    colorClass: 'text-red-600 dark:text-red-400',
  },
  cancelled: {
    label: 'Payment Cancelled',
    description: 'You cancelled this transaction before completion.',
    colorClass: 'text-[#64748B] dark:text-slate-400',
  },
};

export function OrderStatusPage() {
  const { orderId = '' } = useParams();
  const { user } = useAuth();
  const { notify } = useToast();

  useDocumentMeta({
    title: 'Order Verification Status — NOTEORBIT',
    description: 'Check your backend-verified payment status and receipt details.',
    canonicalPath: orderId ? `/orders/${orderId}` : '/account',
  });

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    let active = true;
    orderService
      .getById(orderId, user?.id)
      .then((data) => {
        if (active) setOrder(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [orderId, user?.id]);

  const handleVerify = async (previewOutcome?: Exclude<PaymentStatus, 'processing'>) => {
    if (!order) return;
    setVerifying(true);
    try {
      const updated = await paymentService.verifyPaymentStatus(order.id, previewOutcome);
      setOrder(updated);
      notify(`Order status updated: ${STATUS_META[updated.paymentStatus].label}.`, 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Verification failed.', 'error');
    } finally {
      setVerifying(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-[#64748B] dark:text-slate-400">
        Loading order status...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          title="Order not found"
          description="This order may belong to another customer account or does not exist."
          action={
            <Link
              to="/explore"
              className="rounded-md bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8]"
            >
              Return to Bookstore
            </Link>
          }
        />
      </div>
    );
  }

  const meta = STATUS_META[order.paymentStatus];
  const Icon =
    order.paymentStatus === 'successful'
      ? CheckCircle2
      : order.paymentStatus === 'failed' || order.paymentStatus === 'cancelled'
        ? XCircle
        : order.paymentStatus === 'processing'
          ? RefreshCw
          : Clock;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B33] p-8">
        <div className="flex items-start gap-4">
          <Icon className={`mt-0.5 h-7 w-7 shrink-0 ${meta.colorClass}`} aria-hidden="true" />
          <div>
            <p className="text-xs font-mono text-[#64748B] dark:text-slate-400">
              Order {order.orderNumber}
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold text-[#0F172A] dark:text-white">
              {meta.label}
            </h1>
            <p className="mt-2 text-sm text-[#64748B] dark:text-slate-300">{meta.description}</p>
          </div>
        </div>

        {!order.verifiedByBackend && order.sourceMode === 'preview' && (
          <div className="mt-6 flex items-start gap-2.5 rounded-md border border-amber-300/70 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/30 p-4 text-xs text-amber-900 dark:text-amber-200">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-2">
              <p>
                This order is running in preview mode and is <strong>not backend-verified</strong>. Connect your Supabase payment verification Edge Function before releasing real digital files.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={verifying}
                  onClick={() => handleVerify('successful')}
                  className="rounded border border-amber-500/50 bg-white dark:bg-[#0B1120] px-2.5 py-1 font-medium hover:border-[#2563EB]"
                >
                  Preview Success State
                </button>
                <button
                  type="button"
                  disabled={verifying}
                  onClick={() => handleVerify('failed')}
                  className="rounded border border-amber-500/50 bg-white dark:bg-[#0B1120] px-2.5 py-1 font-medium hover:border-red-500"
                >
                  Preview Failed State
                </button>
                <button
                  type="button"
                  disabled={verifying}
                  onClick={() => handleVerify('cancelled')}
                  className="rounded border border-amber-500/50 bg-white dark:bg-[#0B1120] px-2.5 py-1 font-medium"
                >
                  Preview Cancelled State
                </button>
              </div>
            </div>
          </div>
        )}

        <dl className="mt-8 grid gap-4 sm:grid-cols-2 border-t border-slate-200 dark:border-slate-800 pt-6 text-sm">
          <div>
            <dt className="text-xs text-[#64748B] dark:text-slate-400">Customer</dt>
            <dd className="mt-0.5 font-medium">{order.customerName}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#64748B] dark:text-slate-400">Email</dt>
            <dd className="mt-0.5">{order.customerEmail}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#64748B] dark:text-slate-400">Payment Gateway</dt>
            <dd className="mt-0.5 capitalize">{order.paymentGateway}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#64748B] dark:text-slate-400">Backend Verification</dt>
            <dd className="mt-0.5 font-medium">
              {order.verifiedByBackend ? 'Verified by server' : 'Pending live backend'}
            </dd>
          </div>
        </dl>

        <div className="mt-6 border-t border-slate-200 dark:border-slate-800 pt-6">
          <h2 className="text-sm font-semibold text-[#0F172A] dark:text-white">Items</h2>
          <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {order.items.map((item) => (
              <li key={item.ebookId} className="flex justify-between py-2.5">
                <span>
                  {item.title} <span className="text-[#64748B]">× {item.quantity}</span>
                </span>
                <span className="tabular-nums font-medium">
                  {formatCurrency(item.unitPrice * item.quantity, order.currency)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-slate-200 dark:border-slate-800 pt-3 text-base font-semibold tabular-nums">
            <span>Total</span>
            <span>{formatCurrency(order.totalAmount, order.currency)}</span>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {order.sourceMode === 'supabase' && order.paymentStatus === 'pending' && (
            <button
              type="button"
              disabled={verifying}
              onClick={() => handleVerify()}
              className="rounded-md bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-50"
            >
              {verifying ? 'Verifying...' : 'Re-Check Verification Status'}
            </button>
          )}
          <Link
            to="/account?tab=library"
            className="rounded-md bg-[#172554] dark:bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1E3A8A]"
          >
            Go to My Digital Library
          </Link>
          <Link
            to="/explore"
            className="rounded-md border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-medium hover:border-[#2563EB]"
          >
            Continue Browsing
          </Link>
        </div>
      </div>
    </div>
  );
}
