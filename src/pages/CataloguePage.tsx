import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { categoryService, ebookService } from '../services';
import type { Category, Ebook } from '../types';
import {
  DEFAULT_CATALOG_FILTER,
  filterAndSortEbooks,
  paginateItems,
  type CatalogFilter,
  type SortOption,
} from '../utils/catalog';
import { BookCard } from '../components/BookCard';
import { BookCardSkeleton } from '../components/Skeletons';
import { EmptyState } from '../components/EmptyState';
import { useDebounce } from '../hooks/useDebounce';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const PAGE_SIZE = 6;

export function CataloguePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  useDocumentMeta({
    title: 'Explore eBooks — NOTEORBIT Digital Bookstore',
    description: 'Browse, search, and filter curated PDF and EPUB eBooks across strategy, design, finance, psychology, and software engineering.',
    canonicalPath: '/explore',
  });

  const [books, setBooks] = useState<Ebook[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [searchInput, setSearchInput] = useState(searchParams.get('q') ?? '');
  const debouncedQuery = useDebounce(searchInput, 180);

  const [filter, setFilter] = useState<CatalogFilter>({
    ...DEFAULT_CATALOG_FILTER,
    query: searchParams.get('q') ?? '',
    categorySlug: searchParams.get('category') ?? 'all',
    tag:
      searchParams.get('tag') === 'bestseller' ||
      searchParams.get('tag') === 'new' ||
      searchParams.get('tag') === 'featured'
        ? (searchParams.get('tag') as CatalogFilter['tag'])
        : 'all',
  });
  const [page, setPage] = useState(1);

  // Sync URL params into filter state when user clicks header/footer links
  useEffect(() => {
    const q = searchParams.get('q') ?? '';
    const cat = searchParams.get('category') ?? 'all';
    const rawTag = searchParams.get('tag');
    const tag: CatalogFilter['tag'] =
      rawTag === 'bestseller' || rawTag === 'new' || rawTag === 'featured' ? rawTag : 'all';

    setSearchInput(q);
    setFilter((prev) => ({ ...prev, query: q, categorySlug: cat, tag }));
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    setFilter((prev) => ({ ...prev, query: debouncedQuery }));
    setPage(1);
  }, [debouncedQuery]);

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
        setError(err instanceof Error ? err.message : 'Unable to load catalogue.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredBooks = useMemo(() => filterAndSortEbooks(books, filter), [books, filter]);
  const paged = useMemo(() => paginateItems(filteredBooks, page, PAGE_SIZE), [filteredBooks, page]);

  const updateCategory = (slug: string) => {
    setFilter((prev) => ({ ...prev, categorySlug: slug }));
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next, { replace: true });
  };

  const updateTag = (tag: CatalogFilter['tag']) => {
    setFilter((prev) => ({ ...prev, tag }));
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (tag === 'all') next.delete('tag');
    else next.set('tag', tag);
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearchInput('');
    setFilter(DEFAULT_CATALOG_FILTER);
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const filterPanel = (
    <div className="space-y-8">
      <div>
        <h3 className="text-xs font-semibold tracking-wide text-[#0F172A] dark:text-white">
          Categories
        </h3>
        <div className="mt-3 space-y-1">
          <button
            type="button"
            onClick={() => updateCategory('all')}
            className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors ${
              filter.categorySlug === 'all'
                ? 'bg-[#172554] text-white dark:bg-[#2563EB]'
                : 'text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span>All Categories</span>
            <span className="text-xs opacity-75 tabular-nums">{books.length}</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateCategory(cat.slug)}
              className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors ${
                filter.categorySlug === cat.slug
                  ? 'bg-[#172554] text-white dark:bg-[#2563EB]'
                  : 'text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span className="truncate">{cat.name}</span>
              <span className="text-xs opacity-75 tabular-nums">
                {books.filter((b) => b.categorySlug === cat.slug).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold tracking-wide text-[#0F172A] dark:text-white">
          Price Ceiling
        </h3>
        <div className="mt-3 space-y-1.5">
          {[
            { label: 'Any price', max: null },
            { label: 'Under ₹350', max: 350 },
            { label: 'Under ₹450', max: 450 },
            { label: 'Under ₹600', max: 600 },
          ].map((opt) => (
            <label
              key={opt.label}
              className="flex cursor-pointer items-center gap-2.5 text-sm text-[#475569] dark:text-slate-300"
            >
              <input
                type="radio"
                name="price-ceiling"
                checked={filter.maxPrice === opt.max}
                onChange={() => {
                  setFilter((prev) => ({ ...prev, maxPrice: opt.max }));
                  setPage(1);
                }}
                className="accent-[#2563EB]"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold tracking-wide text-[#0F172A] dark:text-white">
          Minimum Rating
        </h3>
        <div className="mt-3 space-y-1.5">
          {[
            { label: 'All ratings', value: 0 },
            { label: '4.8 stars & up', value: 4.8 },
            { label: '4.6 stars & up', value: 4.6 },
            { label: '4.0 stars & up', value: 4.0 },
          ].map((opt) => (
            <label
              key={opt.label}
              className="flex cursor-pointer items-center gap-2.5 text-sm text-[#475569] dark:text-slate-300"
            >
              <input
                type="radio"
                name="min-rating"
                checked={filter.minRating === opt.value}
                onChange={() => {
                  setFilter((prev) => ({ ...prev, minRating: opt.value }));
                  setPage(1);
                }}
                className="accent-[#2563EB]"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={resetFilters}
        className="w-full rounded-md border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-medium text-[#475569] dark:text-slate-300 hover:border-[#2563EB] hover:text-[#2563EB] transition-colors"
      >
        Reset All Filters
      </button>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
        <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
          NOTEORBIT Marketplace
        </p>
        <div className="mt-1 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#172554] dark:text-white">
            Explore Books
          </h1>
          <p className="text-sm text-[#64748B] dark:text-slate-400 tabular-nums">
            {filteredBooks.length} published {filteredBooks.length === 1 ? 'edition' : 'editions'}
          </p>
        </div>

        {/* Search + Tag Tabs + Sort */}
        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-lg">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="catalog-search" className="sr-only">
              Search eBooks
            </label>
            <input
              id="catalog-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search title, author, category, or keywords..."
              className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111B33] pl-10 pr-4 py-2.5 text-sm text-[#0F172A] dark:text-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-[#111B33] p-1"
              role="tablist"
              aria-label="Collection filter"
            >
              {(
                [
                  ['all', 'All'],
                  ['bestseller', 'Bestsellers'],
                  ['new', 'New'],
                  ['featured', 'Featured'],
                ] as const
              ).map(([tagKey, label]) => (
                <button
                  key={tagKey}
                  type="button"
                  role="tab"
                  aria-selected={filter.tag === tagKey}
                  onClick={() => updateTag(tagKey)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    filter.tag === tagKey
                      ? 'bg-white dark:bg-[#1E293B] text-[#0F172A] dark:text-white shadow-xs'
                      : 'text-[#64748B] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <label htmlFor="catalog-sort" className="sr-only">
              Sort eBooks
            </label>
            <select
              id="catalog-sort"
              value={filter.sort}
              onChange={(e) => {
                setFilter((prev) => ({ ...prev, sort: e.target.value as SortOption }));
                setPage(1);
              }}
              className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111B33] px-3 py-2 text-xs font-medium text-[#0F172A] dark:text-white focus:border-[#2563EB] focus:outline-none min-h-[38px]"
            >
              <option value="popular">Sort: Popularity</option>
              <option value="newest">Sort: Newest</option>
              <option value="rating">Sort: Highest Rated</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111B33] px-3 py-2 text-xs font-medium min-h-[38px]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Filters
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-8 rounded-md border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-4 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <aside className="hidden lg:block lg:col-span-3">{filterPanel}</aside>

        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <BookCardSkeleton key={idx} />
              ))}
            </div>
          ) : paged.pageItems.length === 0 ? (
            <EmptyState
              title="No matching editions found"
              description="Try widening your price ceiling, clearing your search keywords, or browsing all categories."
              action={
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-md bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8]"
                >
                  Clear Filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
                {paged.pageItems.map((book) => (
                  <BookCard key={book.id} ebook={book} />
                ))}
              </div>

              {paged.totalPages > 1 && (
                <nav
                  aria-label="Catalogue pagination"
                  className="mt-12 flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-6"
                >
                  <button
                    type="button"
                    disabled={paged.currentPage <= 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-medium disabled:opacity-40 hover:bg-white dark:hover:bg-[#111B33]"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    Previous
                  </button>

                  <span className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                    Page {paged.currentPage} of {paged.totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={paged.currentPage >= paged.totalPages}
                    onClick={() => {
                      setPage((p) => Math.min(paged.totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-medium disabled:opacity-40 hover:bg-white dark:hover:bg-[#111B33]"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Catalogue filters"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="h-full w-full max-w-xs overflow-y-auto bg-white dark:bg-[#111B33] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <h2 className="font-display text-lg font-semibold">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="rounded p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {filterPanel}
          </div>
        </div>
      )}
    </div>
  );
}
