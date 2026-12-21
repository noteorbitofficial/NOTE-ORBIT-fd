import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAverageRating,
  DEFAULT_CATALOG_FILTER,
  filterAndSortEbooks,
  paginateItems,
} from './catalog';
import type { Ebook } from '../types';

const makeBook = (overrides: Partial<Ebook>): Ebook => ({
  id: 'id-1',
  slug: 'slug-1',
  title: 'Alpha Guide',
  subtitle: 'Subtitle',
  author: 'Author One',
  categoryId: 'cat-a',
  categorySlug: 'strategy',
  categoryName: 'Strategy',
  description: 'A calm guide to strategy.',
  highlights: [],
  tableOfContents: [],
  regularPrice: 500,
  discountedPrice: 400,
  currency: 'INR',
  rating: 4.5,
  reviewCount: 10,
  salesCount: 100,
  isPublished: true,
  isAvailable: true,
  isFeatured: false,
  isBestseller: false,
  isNewArrival: false,
  isRecommended: false,
  pages: 150,
  language: 'English',
  format: 'PDF & EPUB',
  fileSizeMb: 4,
  publishedDate: '2026-06-01',
  isbn: '000',
  edition: '1st',
  keywords: ['strategy'],
  cover: { textTheme: 'light', bgColor: '#172554', accentColor: '#14B8A6', motif: 'orbit' },
  hasSamplePreview: false,
  sampleChapters: [],
  ...overrides,
});

const dataset: Ebook[] = [
  makeBook({ id: '1', title: 'Systems Map', categorySlug: 'strategy', discountedPrice: 300, rating: 4.9, salesCount: 500, publishedDate: '2026-01-01', isBestseller: true }),
  makeBook({ id: '2', title: 'Grid Book', author: 'Henrik', categorySlug: 'design', discountedPrice: 600, rating: 4.2, salesCount: 200, publishedDate: '2026-11-01', isNewArrival: true }),
  makeBook({ id: '3', title: 'Hidden Draft', categorySlug: 'strategy', isPublished: false, salesCount: 9999 }),
  makeBook({ id: '4', title: 'Out of Stock', categorySlug: 'design', isAvailable: false }),
];

test('filterAndSortEbooks excludes unpublished and unavailable books', () => {
  const res = filterAndSortEbooks(dataset, DEFAULT_CATALOG_FILTER);
  assert.deepEqual(res.map((b) => b.id), ['1', '2']);
});

test('filterAndSortEbooks filters by query, category, tag, and rating', () => {
  const byQuery = filterAndSortEbooks(dataset, { ...DEFAULT_CATALOG_FILTER, query: 'henrik' });
  assert.deepEqual(byQuery.map((b) => b.id), ['2']);

  const byTag = filterAndSortEbooks(dataset, { ...DEFAULT_CATALOG_FILTER, tag: 'bestseller' });
  assert.deepEqual(byTag.map((b) => b.id), ['1']);

  const byRating = filterAndSortEbooks(dataset, { ...DEFAULT_CATALOG_FILTER, minRating: 4.5 });
  assert.deepEqual(byRating.map((b) => b.id), ['1']);
});

test('filterAndSortEbooks sorts by price and newest', () => {
  const asc = filterAndSortEbooks(dataset, { ...DEFAULT_CATALOG_FILTER, sort: 'price-asc' });
  assert.deepEqual(asc.map((b) => b.id), ['1', '2']);

  const desc = filterAndSortEbooks(dataset, { ...DEFAULT_CATALOG_FILTER, sort: 'price-desc' });
  assert.deepEqual(desc.map((b) => b.id), ['2', '1']);

  const newest = filterAndSortEbooks(dataset, { ...DEFAULT_CATALOG_FILTER, sort: 'newest' });
  assert.deepEqual(newest.map((b) => b.id), ['2', '1']);
});

test('paginateItems clamps page numbers cleanly', () => {
  const paged = paginateItems(['a', 'b', 'c', 'd', 'e'], 99, 2);
  assert.equal(paged.currentPage, 3);
  assert.equal(paged.totalPages, 3);
  assert.deepEqual(paged.pageItems, ['e']);
});

test('computeAverageRating rounds to one decimal place', () => {
  assert.equal(computeAverageRating([5, 4, 5]), 4.7);
  assert.equal(computeAverageRating([]), 0);
});
