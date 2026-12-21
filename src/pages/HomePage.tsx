import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronDown, Copy, Search } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { useToast } from '../context/ToastContext';
import { categoryService, cmsService, ebookService } from '../services';
import type { Category, Ebook } from '../types';
import { BookCard } from '../components/BookCard';
import { BookCardSkeleton } from '../components/Skeletons';
import { StarRating } from '../components/StarRating';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

type ShelfTab = 'featured' | 'bestseller' | 'new' | 'recommended';

export function HomePage() {
  const { settings } = useCms();
  const { notify } = useToast();
  const navigate = useNavigate();

  useDocumentMeta({
    title: `${settings.brandName} — Curated Digital Bookstore & eBook Marketplace`,
    description: settings.hero.subheadline,
    canonicalPath: '/',
  });

  const [books, setBooks] = useState<Ebook[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [heroSearch, setHeroSearch] = useState('');
  const [activeShelf, setActiveShelf] = useState<ShelfTab>('featured');
  const [openFaqId, setOpenFaqId] = useState<string | null>(settings.faqs[0]?.id ?? null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterBusy, setNewsletterBusy] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([ebookService.listPublished(), categoryService.listAll()])
      .then(([bookList, catList]) => {
        if (!active) return;
        setBooks(bookList);
        setCategories(catList);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load catalog.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroSearch.trim();
    navigate(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore');
  };

  const handleCopyCoupon = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      notify(`Coupon code ${code} copied to clipboard.`, 'success');
    } catch {
      notify(`Use code ${code} at checkout.`, 'info');
    }
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterBusy(true);
    try {
      const res = await cmsService.subscribeNewsletter(newsletterEmail);
      notify(res.message, 'success');
      setNewsletterEmail('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Subscription failed.', 'error');
    } finally {
      setNewsletterBusy(false);
    }
  };

  const shelfBooks = (() => {
    switch (activeShelf) {
      case 'bestseller':
        return books.filter((b) => b.isBestseller).slice(0, 3);
      case 'new':
        return books.filter((b) => b.isNewArrival).slice(0, 3);
      case 'recommended':
        return books.filter((b) => b.isRecommended).slice(0, 3);
      case 'featured':
      default:
        return books.filter((b) => b.isFeatured).slice(0, 3);
    }
  })();

  return (
    <div>
      {/* 1. Editorial Hero Split */}
      <section className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#0B1120]">
        <div className="mx-auto grid max-w-7xl items-stretch gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-medium tracking-[0.08em] text-[#2563EB] dark:text-[#14B8A6]">
              {settings.hero.kicker}
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.25rem,4vw,3.6rem)] font-semibold leading-[1.06] tracking-tight text-[#172554] dark:text-white">
              {settings.hero.headline}
            </h1>
            <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-[#64748B] dark:text-slate-300">
              {settings.hero.subheadline}
            </p>

            {/* Main Search Bar */}
            <form onSubmit={handleHeroSearch} className="mt-7 flex max-w-xl items-center gap-2">
              <label htmlFor="hero-search" className="sr-only">
                Search books by title, author, or category
              </label>
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="hero-search"
                  type="search"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Search title, author, or category..."
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#111B33] pl-10 pr-4 py-3 text-sm text-[#0F172A] dark:text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-md bg-[#172554] dark:bg-[#2563EB] px-5 py-3 text-sm font-medium text-white hover:bg-[#1E3A8A] dark:hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
              >
                Search
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-5">
              <Link
                to={settings.hero.primaryCtaPath}
                className="inline-flex items-center gap-2 rounded-md bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap"
              >
                {settings.hero.primaryCtaLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to={settings.hero.secondaryCtaPath}
                className="text-sm font-medium text-[#172554] dark:text-slate-200 underline underline-offset-4 decoration-slate-300 dark:decoration-slate-600 hover:decoration-[#2563EB] transition-colors whitespace-nowrap"
              >
                {settings.hero.secondaryCtaLabel}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[280px] sm:min-h-[360px] overflow-hidden rounded-lg bg-[#172554]">
              <img
                src={settings.hero.imageUrl}
                alt={settings.hero.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Curated Collections Shelf (Featured / Bestsellers / New Arrivals / Recommended) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 dark:border-slate-800 pb-6">
          <div>
            <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
              Curated Catalogue
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#0F172A] dark:text-white">
              Editions Worth Keeping
            </h2>
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 dark:bg-[#111B33] p-1"
            role="tablist"
            aria-label="Filter bookstore shelf"
          >
            {(
              [
                ['featured', 'Featured'],
                ['bestseller', 'Bestsellers'],
                ['new', 'New Arrivals'],
                ['recommended', 'Recommended'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeShelf === key}
                onClick={() => setActiveShelf(key)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  activeShelf === key
                    ? 'bg-white dark:bg-[#1E293B] text-[#0F172A] dark:text-white shadow-xs'
                    : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mt-8 rounded-md border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-4 text-sm text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 3 }).map((_, idx) => <BookCardSkeleton key={idx} />)
            : shelfBooks.map((book) => <BookCard key={book.id} ebook={book} />)}
        </div>

        <div className="mt-12 flex justify-center">
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111B33] px-6 py-2.5 text-sm font-medium text-[#0F172A] dark:text-white hover:border-[#2563EB] hover:text-[#2563EB] transition-colors"
          >
            View All {books.length} Published Editions
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 3. Popular Categories + Promotional Bundle Band */}
      <section className="border-y border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#111B33]/50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-12 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                Browse by Subject
              </p>
              <h2 className="mt-1 font-display text-3xl font-semibold text-[#0F172A] dark:text-white">
                Popular Categories
              </h2>
              <div className="mt-8 divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/explore?category=${encodeURIComponent(cat.slug)}`}
                    className="group flex items-center justify-between gap-4 py-5 transition-colors"
                  >
                    <div className="min-w-0">
                      <h3 className="font-display text-xl font-medium text-[#0F172A] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors">
                        {cat.name}
                      </h3>
                      <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
                        {cat.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                      <span>{cat.bookCount} titles</span>
                      <ArrowRight
                        className="h-4 w-4 text-slate-400 group-hover:translate-x-0.5 group-hover:text-[#2563EB] transition-transform"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-lg bg-[#172554] p-8 sm:p-10 text-white">
                <p className="text-xs font-medium text-[#5EEAD4]">
                  {settings.promoBanner.kicker}
                </p>
                <h3 className="mt-2 font-display text-2xl sm:text-3xl font-semibold leading-tight">
                  {settings.promoBanner.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-slate-300">
                  {settings.promoBanner.description}
                </p>

                <div className="mt-6 flex items-center justify-between gap-3 rounded-md border border-white/20 bg-white/10 px-4 py-3">
                  <div>
                    <p className="text-[11px] text-slate-300">Special Offer Code</p>
                    <p className="font-mono text-base font-medium tracking-wider text-white">
                      {settings.promoBanner.couponCode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyCoupon(settings.promoBanner.couponCode)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-1.5 text-xs font-medium text-[#172554] hover:bg-slate-100 transition-colors whitespace-nowrap"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy
                  </button>
                </div>

                <Link
                  to={settings.promoBanner.ctaPath}
                  className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#5EEAD4] hover:text-white transition-colors"
                >
                  {settings.promoBanner.ctaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Reader Reviews */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-xl">
          <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
            Verified Readers
          </p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#0F172A] dark:text-white">
            What Readers Are Saying
          </h2>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {settings.testimonials.map((item) => (
            <blockquote
              key={item.id}
              className="flex flex-col rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B33] p-7"
            >
              <StarRating value={item.rating} size="sm" />
              <p className="mt-4 flex-1 text-[15px] leading-relaxed text-[#0F172A] dark:text-slate-200">
                “{item.quote}”
              </p>
              <footer className="mt-6 border-t border-slate-100 dark:border-slate-800 pt-4">
                <p className="text-sm font-semibold text-[#0F172A] dark:text-white">
                  {item.name}
                </p>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  {item.role} · {item.bookTitle}
                </p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* 5. Newsletter & FAQ */}
      <section className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#0B1120]">
        <div className="mx-auto grid max-w-7xl gap-14 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#2563EB] dark:text-[#14B8A6]">
              Editorial Dispatch
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-[#0F172A] dark:text-white">
              New editions, once a month.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#64748B] dark:text-slate-300">
              Receive quiet notes on newly published handbooks, sample chapter drops, and reader coupon codes. No spam or daily blasts.
            </p>

            <form onSubmit={handleNewsletterSubmit} className="mt-6 flex flex-col sm:flex-row gap-2.5">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address for newsletter
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="you@example.com"
                className="min-w-0 flex-1 rounded-md border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#111B33] px-4 py-2.5 text-sm text-[#0F172A] dark:text-white focus:border-[#2563EB] focus:outline-none"
              />
              <button
                type="submit"
                disabled={newsletterBusy}
                className="rounded-md bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-50 whitespace-nowrap"
              >
                {newsletterBusy ? 'Subscribing...' : 'Subscribe'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl font-semibold text-[#0F172A] dark:text-white">
              Frequently Asked Questions
            </h2>
            <div className="mt-5 divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
              {settings.faqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-medium text-[#0F172A] dark:text-white hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-4 text-sm leading-relaxed text-[#64748B] dark:text-slate-300">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
