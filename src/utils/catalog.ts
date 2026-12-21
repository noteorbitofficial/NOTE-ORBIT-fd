import type { Ebook } from '../types';

export type SortOption = 'popular' | 'newest' | 'rating' | 'price-asc' | 'price-desc';

export interface CatalogFilter {
  query: string;
  categorySlug: string;
  minPrice: number | null;
  maxPrice: number | null;
  minRating: number;
  tag: 'all' | 'bestseller' | 'new' | 'featured';
  sort: SortOption;
}

export const DEFAULT_CATALOG_FILTER: CatalogFilter = {
  query: '',
  categorySlug: 'all',
  minPrice: null,
  maxPrice: null,
  minRating: 0,
  tag: 'all',
  sort: 'popular',
};

export function filterAndSortEbooks(books: Ebook[], filter: CatalogFilter): Ebook[] {
  const q = filter.query.trim().toLowerCase();

  const filtered = books.filter((book) => {
    if (!book.isPublished || !book.isAvailable) return false;

    if (filter.categorySlug !== 'all' && book.categorySlug !== filter.categorySlug) {
      return false;
    }

    if (filter.tag === 'bestseller' && !book.isBestseller) return false;
    if (filter.tag === 'new' && !book.isNewArrival) return false;
    if (filter.tag === 'featured' && !book.isFeatured) return false;

    const price = book.discountedPrice > 0 ? book.discountedPrice : book.regularPrice;
    if (filter.minPrice !== null && price < filter.minPrice) return false;
    if (filter.maxPrice !== null && price > filter.maxPrice) return false;

    if (filter.minRating > 0 && book.rating < filter.minRating) return false;

    if (q) {
      const haystack = [
        book.title,
        book.subtitle,
        book.author,
        book.categoryName,
        book.description,
        ...book.keywords,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    const priceA = a.discountedPrice > 0 ? a.discountedPrice : a.regularPrice;
    const priceB = b.discountedPrice > 0 ? b.discountedPrice : b.regularPrice;
    switch (filter.sort) {
      case 'price-asc':
        return priceA - priceB;
      case 'price-desc':
        return priceB - priceA;
      case 'rating':
        return b.rating - a.rating || b.reviewCount - a.reviewCount;
      case 'newest':
        return Date.parse(b.publishedDate) - Date.parse(a.publishedDate);
      case 'popular':
      default:
        return b.salesCount - a.salesCount;
    }
  });

  return sorted;
}

export function paginateItems<T>(
  items: T[],
  page: number,
  pageSize: number,
): { pageItems: T[]; totalPages: number; currentPage: number; totalCount: number } {
  const safePageSize = Math.max(1, pageSize);
  const totalCount = items.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / safePageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * safePageSize;
  return {
    pageItems: items.slice(start, start + safePageSize),
    totalPages,
    currentPage,
    totalCount,
  };
}

export function computeAverageRating(ratings: number[]): number {
  if (ratings.length === 0) return 0;
  const sum = ratings.reduce((acc, r) => acc + r, 0);
  return Math.round((sum / ratings.length) * 10) / 10;
}
