import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Check, ShieldCheck, ShoppingBag } from 'lucide-react';
import { ebookService, reviewService } from '../services';
import type { Ebook, Review } from '../types';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { calculateDiscountPercent, formatCurrency } from '../utils/commerce';
import { computeAverageRating } from '../utils/catalog';
import { BookCover } from '../components/BookCover';
import { BookCard } from '../components/BookCard';
import { StarRating } from '../components/StarRating';
import { SamplePreviewModal } from '../components/SamplePreviewModal';
import { EmptyState } from '../components/EmptyState';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function BookDetailPage() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const { addToCart, hasItem } = useCart();
  const { user } = useAuth();
  const { notify } = useToast();

  const [book, setBook] = useState<Ebook | null>(null);
  const [related, setRelated] = useState<Ebook[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewOpen, setPreviewOpen] = useState(false);

  const [newRating, setNewRating] = useState(5);
  const [newTitle, setNewTitle] = useState('');
  const [newComment, setNewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useDocumentMeta({
    title: book ? `${book.title} by ${book.author} — NOTEORBIT` : 'Edition Details — NOTEORBIT',
    description: book?.subtitle,
    canonicalPath: slug ? `/books/${slug}` : '/explore',
    ogType: 'book',
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    ebookService
      .getBySlug(slug)
      .then(async (found) => {
        if (!active) return;
        setBook(found);
        if (found) {
          const [rel, revs] = await Promise.all([
            ebookService.getRelated(found, 3),
            reviewService.listApprovedByEbook(found.id),
          ]);
          if (!active) return;
          setRelated(rel);
          setReviews(revs);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 animate-pulse">
          <div className="lg:col-span-5 aspect-[3/4] rounded bg-slate-200 dark:bg-slate-800" />
          <div className="lg:col-span-7 space-y-5">
            <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-10 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-24 w-full rounded bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Edition not found"
          description="This title may have been unpublished or moved. Explore the current NOTEORBIT catalogue."
          action={
            <Link
              to="/explore"
              className="rounded-md bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8]"
            >
              Browse All Books
            </Link>
          }
        />
      </div>
    );
  }

  const inCart = hasItem(book.id);
  const discountPct = calculateDiscountPercent(book.regularPrice, book.discountedPrice);
  const activePrice = book.discountedPrice > 0 ? book.discountedPrice : book.regularPrice;
  const averageRating =
    reviews.length > 0 ? computeAverageRating(reviews.map((r) => r.rating)) : book.rating;

  const handleBuyNow = () => {
    addToCart(book, false);
    navigate('/checkout');
  };

  const handleAddToCart = () => {
    const added = addToCart(book, true);
    if (added) {
      notify(`Added "${book.title}" to your cart.`, 'success');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify('Please sign in to submit a review.', 'info');
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    try {
      const created = await reviewService.submitReview({
        ebookId: book.id,
        ebookTitle: book.title,
        customerId: user.id,
        customerName: user.fullName,
        rating: newRating,
        title: newTitle,
        comment: newComment,
      });
      setReviews((prev) => [created, ...prev]);
      setNewTitle('');
      setNewComment('');
      setNewRating(5);
      notify('Thank you — your review has been submitted.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to submit review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Catalogue
      </Link>

      {/* Contiguous Product Detail Split */}
      <div className="mt-8 grid gap-12 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="bg-[#EEF2F6] dark:bg-[#111B33] p-8 sm:p-12 rounded-lg">
            <div className="mx-auto max-w-[320px]">
              <BookCover
                title={book.title}
                author={book.author}
                cover={book.cover}
                edition={book.edition}
                size="lg"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] dark:text-slate-400">
            <Link
              to={`/explore?category=${encodeURIComponent(book.categorySlug)}`}
              className="hover:text-[#2563EB] dark:hover:text-[#60A5FA]"
            >
              {book.categoryName}
            </Link>
            {book.isBestseller && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#172554] dark:text-[#14B8A6]">Bestseller</span>
              </>
            )}
            {book.isNewArrival && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#172554] dark:text-[#14B8A6]">New Arrival</span>
              </>
            )}
          </div>

          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-[#172554] dark:text-white">
            {book.title}
          </h1>
          <p className="mt-2 text-lg leading-snug text-[#475569] dark:text-slate-300">
            {book.subtitle}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
            <span className="text-[#0F172A] dark:text-slate-100">By {book.author}</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5">
              <StarRating value={averageRating} size="sm" />
              <span className="font-medium tabular-nums">{averageRating.toFixed(1)}</span>
              <span className="text-[#64748B] dark:text-slate-400 tabular-nums">
                ({reviews.length > 0 ? reviews.length : book.reviewCount}{' '}
                {(reviews.length > 0 ? reviews.length : book.reviewCount) === 1 ? 'review' : 'reviews'})
              </span>
            </span>
          </div>

          {/* Contiguous Purchase Module */}
          <div className="mt-7 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B33] p-6">
            <div className="flex flex-wrap items-baseline gap-3 tabular-nums">
              <span className="text-3xl font-semibold text-[#0F172A] dark:text-white">
                {formatCurrency(activePrice, book.currency)}
              </span>
              {discountPct > 0 && (
                <>
                  <span className="text-base text-[#64748B] dark:text-slate-500 line-through">
                    {formatCurrency(book.regularPrice, book.currency)}
                  </span>
                  <span className="text-sm font-medium text-[#0F766E] dark:text-[#14B8A6]">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>

            <p className="mt-2 text-xs text-[#64748B] dark:text-slate-400">
              Instant digital delivery · {book.format} · No physical shipping required
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleBuyNow}
                className="flex-1 min-w-[160px] rounded-md bg-[#2563EB] px-6 py-3 text-sm font-medium text-white hover:bg-[#1D4ED8] transition-colors"
              >
                Buy Now
              </button>
              <button
                type="button"
                onClick={handleAddToCart}
                className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1120] px-6 py-3 text-sm font-medium text-[#0F172A] dark:text-white hover:border-[#2563EB] hover:text-[#2563EB] transition-colors"
              >
                {inCart ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    In Cart — View
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    Add to Cart
                  </>
                )}
              </button>
              {book.hasSamplePreview && (
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-medium text-[#172554] dark:text-[#5EEAD4] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  Preview Book
                </button>
              )}
            </div>

            <div className="mt-5 flex items-center gap-2 border-t border-slate-100 dark:border-slate-800 pt-4 text-xs text-[#64748B] dark:text-slate-400">
              <ShieldCheck className="h-4 w-4 text-[#0F766E] dark:text-[#14B8A6] shrink-0" aria-hidden="true" />
              <span>Protected download links issued only after backend payment verification.</span>
            </div>
          </div>

          {/* Description */}
          <div className="mt-10 space-y-8">
            <section>
              <h2 className="font-display text-2xl font-semibold text-[#0F172A] dark:text-white">
                About this Edition
              </h2>
              <p className="mt-3 text-[15px] leading-[1.75] text-slate-700 dark:text-slate-300">
                {book.description}
              </p>
            </section>

            {book.highlights.length > 0 && (
              <section>
                <h2 className="font-display text-xl font-semibold text-[#0F172A] dark:text-white">
                  What You Will Learn
                </h2>
                <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                  {book.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#14B8A6]"
                        aria-hidden="true"
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {book.tableOfContents.length > 0 && (
              <section>
                <h2 className="font-display text-xl font-semibold text-[#0F172A] dark:text-white">
                  Table of Contents
                </h2>
                <ol className="mt-3 divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
                  {book.tableOfContents.map((chapter) => (
                    <li
                      key={chapter}
                      className="py-3 text-sm text-slate-700 dark:text-slate-300"
                    >
                      {chapter}
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* Specifications Table */}
            <section>
              <h2 className="font-display text-xl font-semibold text-[#0F172A] dark:text-white">
                Product Information
              </h2>
              <dl className="mt-3 grid grid-cols-2 gap-x-8 gap-y-4 border-t border-slate-200 dark:border-slate-800 pt-4 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-[#64748B] dark:text-slate-400">Format</dt>
                  <dd className="mt-0.5 font-medium">{book.format}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64748B] dark:text-slate-400">Pages</dt>
                  <dd className="mt-0.5 font-medium tabular-nums">{book.pages}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64748B] dark:text-slate-400">File Size</dt>
                  <dd className="mt-0.5 font-medium tabular-nums">{book.fileSizeMb} MB</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64748B] dark:text-slate-400">Language</dt>
                  <dd className="mt-0.5 font-medium">{book.language}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64748B] dark:text-slate-400">Edition</dt>
                  <dd className="mt-0.5 font-medium">{book.edition}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64748B] dark:text-slate-400">ISBN</dt>
                  <dd className="mt-0.5 font-mono text-xs">{book.isbn}</dd>
                </div>
              </dl>
            </section>
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="mt-20 border-t border-slate-200 dark:border-slate-800 pt-14">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl font-semibold text-[#0F172A] dark:text-white">
              Reader Reviews
            </h2>
            <div className="mt-3 flex items-center gap-3">
              <span className="font-display text-4xl font-semibold tabular-nums">
                {averageRating.toFixed(1)}
              </span>
              <div>
                <StarRating value={averageRating} size="sm" />
                <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                  {reviews.length} approved {reviews.length === 1 ? 'review' : 'reviews'}
                </p>
              </div>
            </div>

            <form
              onSubmit={handleSubmitReview}
              className="mt-8 space-y-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B33] p-6"
            >
              <h3 className="text-sm font-semibold text-[#0F172A] dark:text-white">
                Write a Review
              </h3>
              <div>
                <span className="block text-xs text-[#64748B] dark:text-slate-400 mb-1.5">
                  Your Rating
                </span>
                <StarRating value={newRating} size="md" onChange={setNewRating} label="Select rating" />
              </div>
              <div>
                <label htmlFor="review-title" className="block text-xs text-[#64748B] dark:text-slate-400 mb-1">
                  Headline
                </label>
                <input
                  id="review-title"
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Sum up your takeaway"
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="review-body" className="block text-xs text-[#64748B] dark:text-slate-400 mb-1">
                  Review
                </label>
                <textarea
                  id="review-body"
                  required
                  rows={3}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="What stood out to you in this edition?"
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submittingReview}
                className="rounded-md bg-[#172554] dark:bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E3A8A] disabled:opacity-50"
              >
                {submittingReview ? 'Submitting...' : user ? 'Submit Review' : 'Sign In to Review'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-6">
            {reviews.length === 0 ? (
              <p className="text-sm text-[#64748B] dark:text-slate-400">
                No approved reviews yet. Be the first reader to share your notes on {book.title}.
              </p>
            ) : (
              reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="border-b border-slate-200 dark:border-slate-800 pb-6"
                >
                  <div className="flex items-center justify-between gap-2">
                    <StarRating value={rev.rating} size="sm" />
                    <span className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                      {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <h3 className="mt-2 font-medium text-[#0F172A] dark:text-white">{rev.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {rev.comment}
                  </p>
                  <p className="mt-3 text-xs text-[#64748B] dark:text-slate-400">
                    {rev.customerName}
                    {rev.isVerifiedPurchase ? ' · Verified Purchase' : ''}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related eBooks */}
      {related.length > 0 && (
        <section className="mt-20 border-t border-slate-200 dark:border-slate-800 pt-14">
          <h2 className="font-display text-3xl font-semibold text-[#0F172A] dark:text-white">
            Related Editions
          </h2>
          <div className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <BookCard key={item.id} ebook={item} />
            ))}
          </div>
        </section>
      )}

      <SamplePreviewModal
        ebook={book}
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        onAddToCart={handleAddToCart}
      />
    </div>
  );
}
