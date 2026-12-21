import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  BookMarked,
  CreditCard,
  Download,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  Settings,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { deliveryService, orderService, reviewService } from '../services';
import type { DownloadRecord, Order, Review } from '../types';
import { formatCurrency } from '../utils/commerce';
import { BookCover } from '../components/BookCover';
import { StarRating } from '../components/StarRating';
import { EmptyState } from '../components/EmptyState';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

type DashboardTab =
  | 'overview'
  | 'profile'
  | 'orders'
  | 'library'
  | 'downloads'
  | 'payments'
  | 'reviews'
  | 'settings';

const TABS: { id: DashboardTab; label: string; icon: typeof User }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'library', label: 'My Digital Library', icon: BookMarked },
  { id: 'orders', label: 'My Orders', icon: Package },
  { id: 'downloads', label: 'My Downloads', icon: Download },
  { id: 'payments', label: 'Payment History', icon: CreditCard },
  { id: 'reviews', label: 'My Reviews', icon: MessageSquare },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'settings', label: 'Account Settings', icon: Settings },
];

export function DashboardPage() {
  useDocumentMeta({
    title: 'My Account & Digital Library — NOTEORBIT',
    description: 'Manage your orders, downloads, profile, and purchased digital editions.',
    canonicalPath: '/account',
  });

  const { user, logout, updateProfile } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = (searchParams.get('tab') as DashboardTab | null) ?? 'overview';
  const [activeTab, setActiveTab] = useState<DashboardTab>(
    TABS.some((t) => t.id === initialTab) ? initialTab : 'overview',
  );

  const [orders, setOrders] = useState<Order[]>([]);
  const [downloads, setDownloads] = useState<DownloadRecord[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // Profile form state
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [country, setCountry] = useState(user?.country ?? 'India');
  const [notifEmail, setNotifEmail] = useState(user?.notificationsEmail ?? true);
  const [notifWhatsapp, setNotifWhatsapp] = useState(user?.notificationsWhatsapp ?? false);
  const [savingProfile, setSavingProfile] = useState(false);

  // Inline review edit state
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editTitle, setEditTitle] = useState('');
  const [editComment, setEditComment] = useState('');

  useEffect(() => {
    const paramTab = searchParams.get('tab') as DashboardTab | null;
    if (paramTab && TABS.some((t) => t.id === paramTab)) {
      setActiveTab(paramTab);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName);
    setPhone(user.phone);
    setCountry(user.country);
    setNotifEmail(user.notificationsEmail);
    setNotifWhatsapp(user.notificationsWhatsapp);

    let active = true;
    setLoadingData(true);
    Promise.all([
      orderService.listByCustomer(user.id),
      reviewService.listByCustomer(user.id),
    ])
      .then(async ([ordList, revList]) => {
        if (!active) return;
        setOrders(ordList);
        setReviews(revList);
        const dlList = await deliveryService.listDownloadHistory(ordList.map((o) => o.id));
        if (active) setDownloads(dlList);
      })
      .finally(() => {
        if (active) setLoadingData(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const selectTab = (tab: DashboardTab) => {
    setActiveTab(tab);
    setSearchParams({ tab }, { replace: true });
  };

  const purchasedBooks = useMemo(() => {
    const list: { order: Order; item: Order['items'][number] }[] = [];
    orders
      .filter((o) => o.paymentStatus === 'successful')
      .forEach((order) => {
        order.items.forEach((item) => list.push({ order, item }));
      });
    return list;
  }, [orders]);

  const handleRequestDownload = async (order: Order, item: Order['items'][number]) => {
    setDownloadingId(`${order.id}-${item.ebookId}`);
    try {
      const response = await deliveryService.requestSecureDownload({
        orderId: order.id,
        ebookId: item.ebookId,
        ebookTitle: item.title,
        format: 'PDF & EPUB',
      });
      if (response.mode === 'signed-url' && response.signedUrl) {
        window.location.assign(response.signedUrl);
        notify('Secure download link opened (expires shortly).', 'success');
      } else {
        notify(response.message, 'info');
      }
      const dlList = await deliveryService.listDownloadHistory(orders.map((o) => o.id));
      setDownloads(dlList);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Download authorization failed.', 'error');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    try {
      await updateProfile({
        ...user,
        fullName,
        phone,
        country,
        notificationsEmail: notifEmail,
        notificationsWhatsapp: notifWhatsapp,
      });
      notify('Profile settings saved.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveReviewEdit = async (reviewId: string) => {
    if (!user) return;
    try {
      const updated = await reviewService.updateReview(reviewId, user.id, {
        rating: editRating,
        title: editTitle,
        comment: editComment,
      });
      setReviews((prev) => prev.map((r) => (r.id === reviewId ? updated : r)));
      setEditingReviewId(null);
      notify('Review updated.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not update review.', 'error');
    }
  };

  const handleLogout = async () => {
    await logout();
    notify('Signed out successfully.', 'info');
    navigate('/');
  };

  if (!user) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#2563EB] dark:text-[#14B8A6]">
            Customer Dashboard
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#172554] dark:text-white">
            Welcome, {user.fullName}
          </h1>
          <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">{user.email}</p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-md border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-medium hover:border-red-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          Sign Out
        </button>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-12 items-start">
        {/* Sidebar Navigation */}
        <nav
          aria-label="Account sections"
          className="lg:col-span-3 flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => selectTab(tab.id)}
                className={`inline-flex items-center gap-2.5 rounded-md px-3.5 py-2.5 text-left text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#172554] text-white dark:bg-[#2563EB]'
                    : 'text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Main Panel */}
        <div className="lg:col-span-9 space-y-8">
          {loadingData ? (
            <p className="text-sm text-[#64748B] dark:text-slate-400 py-10">
              Loading your account records...
            </p>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B33] p-5">
                      <p className="text-xs text-[#64748B] dark:text-slate-400">Purchased eBooks</p>
                      <p className="mt-2 font-display text-3xl font-semibold tabular-nums">
                        {purchasedBooks.length}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B33] p-5">
                      <p className="text-xs text-[#64748B] dark:text-slate-400">Total Orders</p>
                      <p className="mt-2 font-display text-3xl font-semibold tabular-nums">
                        {orders.length}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B33] p-5">
                      <p className="text-xs text-[#64748B] dark:text-slate-400">Submitted Reviews</p>
                      <p className="mt-2 font-display text-3xl font-semibold tabular-nums">
                        {reviews.length}
                      </p>
                    </div>
                  </div>

                  {purchasedBooks.length > 0 ? (
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="font-display text-2xl font-semibold">Recent Library Titles</h2>
                        <button
                          type="button"
                          onClick={() => selectTab('library')}
                          className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                        >
                          Open Full Library
                        </button>
                      </div>
                      <div className="grid gap-5 sm:grid-cols-2">
                        {purchasedBooks.slice(0, 2).map(({ order, item }) => (
                          <div
                            key={`${order.id}-${item.ebookId}`}
                            className="flex gap-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B33] p-4"
                          >
                            <div className="w-16 shrink-0">
                              <BookCover title={item.title} author={item.author} cover={item.cover} size="sm" />
                            </div>
                            <div className="flex min-w-0 flex-1 flex-col">
                              <h3 className="font-display text-lg font-semibold truncate">{item.title}</h3>
                              <p className="text-xs text-[#64748B] dark:text-slate-400">{item.author}</p>
                              <button
                                type="button"
                                onClick={() => handleRequestDownload(order, item)}
                                className="mt-auto self-start inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                              >
                                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                Secure Download
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <EmptyState
                      title="Your digital library is waiting"
                      description="Once you purchase and verify an order, your eBooks will appear right here with secure downloads."
                      action={
                        <Link
                          to="/explore"
                          className="rounded-md bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8]"
                        >
                          Browse Books
                        </Link>
                      }
                    />
                  )}
                </div>
              )}

              {activeTab === 'library' && (
                <div className="space-y-5">
                  <div>
                    <h2 className="font-display text-2xl font-semibold">My Digital Library</h2>
                    <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
                      Time-limited download links are issued strictly by the backend for paid orders.
                    </p>
                  </div>

                  {purchasedBooks.length === 0 ? (
                    <EmptyState
                      title="No purchased eBooks yet"
                      description="Explore our catalogue to build your personal reading shelf."
                      action={
                        <Link
                          to="/explore"
                          className="rounded-md bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8]"
                        >
                          Explore Catalogue
                        </Link>
                      }
                    />
                  ) : (
                    <div className="grid gap-5 sm:grid-cols-2">
                      {purchasedBooks.map(({ order, item }) => {
                        const busy = downloadingId === `${order.id}-${item.ebookId}`;
                        return (
                          <article
                            key={`${order.id}-${item.ebookId}`}
                            className="flex gap-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B33] p-5"
                          >
                            <div className="w-20 shrink-0">
                              <BookCover title={item.title} author={item.author} cover={item.cover} size="sm" />
                            </div>
                            <div className="flex min-w-0 flex-1 flex-col">
                              <Link
                                to={`/books/${item.slug}`}
                                className="font-display text-xl font-semibold hover:text-[#2563EB] dark:hover:text-[#60A5FA]"
                              >
                                {item.title}
                              </Link>
                              <p className="text-xs text-[#64748B] dark:text-slate-400">
                                {item.author}
                              </p>
                              <p className="mt-2 text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                                Order {order.orderNumber} ·{' '}
                                {new Date(order.createdAt).toLocaleDateString('en-IN')}
                              </p>
                              <p className="mt-0.5 text-xs text-[#0F766E] dark:text-[#14B8A6]">
                                {order.verifiedByBackend
                                  ? 'Verified — Ready for download'
                                  : 'Preview order — live backend link required'}
                              </p>

                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleRequestDownload(order, item)}
                                className="mt-4 self-start inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-50"
                              >
                                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                {busy ? 'Authorizing...' : 'Download PDF / EPUB'}
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {(activeTab === 'orders' || activeTab === 'payments') && (
                <div className="space-y-4">
                  <h2 className="font-display text-2xl font-semibold">
                    {activeTab === 'orders' ? 'My Orders' : 'Payment History'}
                  </h2>
                  {orders.length === 0 ? (
                    <EmptyState
                      title="No orders recorded"
                      description="Your completed and pending digital orders will appear here."
                    />
                  ) : (
                    <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B33]">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-[#64748B] dark:text-slate-400">
                          <tr>
                            <th className="px-5 py-3 font-medium">Order</th>
                            <th className="px-5 py-3 font-medium">Date</th>
                            <th className="px-5 py-3 font-medium">Gateway</th>
                            <th className="px-5 py-3 font-medium">Status</th>
                            <th className="px-5 py-3 font-medium text-right">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
                          {orders.map((order) => (
                            <tr key={order.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                              <td className="px-5 py-3.5 font-mono text-xs">
                                <Link
                                  to={`/orders/${order.id}`}
                                  className="text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                                >
                                  {order.orderNumber}
                                </Link>
                              </td>
                              <td className="px-5 py-3.5 text-xs text-[#64748B] dark:text-slate-400">
                                {new Date(order.createdAt).toLocaleDateString('en-IN')}
                              </td>
                              <td className="px-5 py-3.5 capitalize text-xs">
                                {order.paymentGateway}
                              </td>
                              <td className="px-5 py-3.5 capitalize text-xs font-medium">
                                {order.paymentStatus}
                              </td>
                              <td className="px-5 py-3.5 text-right font-medium">
                                {formatCurrency(order.totalAmount, order.currency)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'downloads' && (
                <div className="space-y-4">
                  <h2 className="font-display text-2xl font-semibold">Download History</h2>
                  {downloads.length === 0 ? (
                    <EmptyState
                      title="No download requests yet"
                      description="Secure download links requested from My Digital Library are logged here with expiration times."
                    />
                  ) : (
                    <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B33]">
                      {downloads.map((dl) => (
                        <div key={dl.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                          <div>
                            <p className="font-medium">{dl.ebookTitle}</p>
                            <p className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                              Requested {new Date(dl.downloadedAt).toLocaleString('en-IN')} · {dl.format}
                            </p>
                          </div>
                          <span className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                            Link expires {new Date(dl.expiresAt).toLocaleTimeString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-4">
                  <h2 className="font-display text-2xl font-semibold">My Reviews</h2>
                  {reviews.length === 0 ? (
                    <EmptyState
                      title="You haven't reviewed any books yet"
                      description="Open any eBook page to share your rating and notes."
                    />
                  ) : (
                    <div className="space-y-4">
                      {reviews.map((rev) => (
                        <div
                          key={rev.id}
                          className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B33] p-5"
                        >
                          {editingReviewId === rev.id ? (
                            <div className="space-y-3">
                              <StarRating value={editRating} size="md" onChange={setEditRating} />
                              <input
                                type="text"
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] px-3 py-2 text-sm"
                              />
                              <textarea
                                rows={3}
                                value={editComment}
                                onChange={(e) => setEditComment(e.target.value)}
                                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] px-3 py-2 text-sm"
                              />
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleSaveReviewEdit(rev.id)}
                                  className="rounded-md bg-[#2563EB] px-4 py-1.5 text-xs font-medium text-white"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingReviewId(null)}
                                  className="rounded-md border border-slate-300 dark:border-slate-700 px-4 py-1.5 text-xs"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA]">
                                  {rev.ebookTitle}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingReviewId(rev.id);
                                    setEditRating(rev.rating);
                                    setEditTitle(rev.title);
                                    setEditComment(rev.comment);
                                  }}
                                  className="text-xs underline text-[#64748B] hover:text-[#0F172A] dark:hover:text-white"
                                >
                                  Edit
                                </button>
                              </div>
                              <div className="mt-1">
                                <StarRating value={rev.rating} size="sm" />
                              </div>
                              <h3 className="mt-2 font-medium">{rev.title}</h3>
                              <p className="mt-1 text-sm text-[#64748B] dark:text-slate-300">
                                {rev.comment}
                              </p>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {(activeTab === 'profile' || activeTab === 'settings') && (
                <form
                  onSubmit={handleSaveProfile}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B33] p-6 space-y-5 max-w-xl"
                >
                  <h2 className="font-display text-2xl font-semibold">
                    {activeTab === 'profile' ? 'My Profile' : 'Account & Notification Settings'}
                  </h2>

                  <div>
                    <label htmlFor="prof-name" className="block text-xs font-medium mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="prof-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="prof-phone" className="block text-xs font-medium mb-1.5">
                      Phone Number
                    </label>
                    <input
                      id="prof-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="prof-country" className="block text-xs font-medium mb-1.5">
                      Country
                    </label>
                    <input
                      id="prof-country"
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div className="space-y-2.5 border-t border-slate-200 dark:border-slate-800 pt-4">
                    <p className="text-xs font-semibold">Notifications (sent by backend)</p>
                    <label className="flex items-center gap-2.5 text-sm">
                      <input
                        type="checkbox"
                        checked={notifEmail}
                        onChange={(e) => setNotifEmail(e.target.checked)}
                        className="accent-[#2563EB]"
                      />
                      Email order confirmations & delivery notices
                    </label>
                    <label className="flex items-center gap-2.5 text-sm">
                      <input
                        type="checkbox"
                        checked={notifWhatsapp}
                        onChange={(e) => setNotifWhatsapp(e.target.checked)}
                        className="accent-[#2563EB]"
                      />
                      WhatsApp order updates (where supported)
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="rounded-md bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-50"
                  >
                    {savingProfile ? 'Saving...' : 'Save Changes'}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
