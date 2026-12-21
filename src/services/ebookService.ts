import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { BACKEND_SCHEMA } from '../lib/backendSchema';
import { PREVIEW_EBOOKS } from '../data/previewCatalog';
import type { Ebook } from '../types';

function mapRowToEbook(row: Record<string, unknown>): Ebook {
  const regularPrice = Number(row.regular_price ?? row.price ?? 0);
  const discountedPrice = Number(row.discounted_price ?? row.sale_price ?? regularPrice);
  const coverUrl = typeof row.cover_url === 'string' ? row.cover_url : undefined;
  return {
    id: String(row.id),
    slug: String(row.slug ?? row.id),
    title: String(row.title ?? 'Untitled Edition'),
    subtitle: String(row.subtitle ?? ''),
    author: String(row.author ?? 'NOTEORBIT Press'),
    categoryId: String(row.category_id ?? ''),
    categorySlug: String(row.category_slug ?? 'general'),
    categoryName: String(row.category_name ?? 'General'),
    description: String(row.description ?? ''),
    highlights: Array.isArray(row.highlights) ? (row.highlights as string[]) : [],
    tableOfContents: Array.isArray(row.table_of_contents) ? (row.table_of_contents as string[]) : [],
    regularPrice,
    discountedPrice,
    currency: String(row.currency ?? 'INR'),
    rating: Number(row.rating ?? 0),
    reviewCount: Number(row.review_count ?? 0),
    salesCount: Number(row.sales_count ?? 0),
    isPublished: Boolean(row.is_published ?? true),
    isAvailable: Boolean(row.is_available ?? true),
    isFeatured: Boolean(row.is_featured ?? false),
    isBestseller: Boolean(row.is_bestseller ?? false),
    isNewArrival: Boolean(row.is_new_arrival ?? false),
    isRecommended: Boolean(row.is_recommended ?? false),
    pages: Number(row.pages ?? 0),
    language: String(row.language ?? 'English'),
    format: String(row.format ?? 'PDF & EPUB'),
    fileSizeMb: Number(row.file_size_mb ?? 0),
    publishedDate: String(row.published_date ?? new Date().toISOString()),
    isbn: String(row.isbn ?? ''),
    edition: String(row.edition ?? 'Digital Edition'),
    keywords: Array.isArray(row.keywords) ? (row.keywords as string[]) : [],
    cover: {
      imageUrl: coverUrl,
      textTheme: 'light',
      bgColor: '#172554',
      accentColor: '#14B8A6',
      motif: 'orbit',
    },
    hasSamplePreview: Boolean(row.sample_pdf_path || row.has_sample_preview),
    sampleChapters: Array.isArray(row.sample_chapters) ? (row.sample_chapters as Ebook['sampleChapters']) : [],
  };
}

export const ebookService = {
  async listPublished(): Promise<Ebook[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from(BACKEND_SCHEMA.tables.ebooks)
        .select('*')
        .eq('is_published', true)
        .eq('is_available', true);
      if (error) throw new Error(`Could not load eBooks: ${error.message}`);
      return (data ?? []).map((row) => mapRowToEbook(row as Record<string, unknown>));
    }
    return PREVIEW_EBOOKS.filter((b) => b.isPublished && b.isAvailable);
  },

  async getBySlug(slug: string): Promise<Ebook | null> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from(BACKEND_SCHEMA.tables.ebooks)
        .select('*')
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle();
      if (error) throw new Error(`Could not load eBook: ${error.message}`);
      return data ? mapRowToEbook(data as Record<string, unknown>) : null;
    }
    return PREVIEW_EBOOKS.find((b) => b.slug === slug && b.isPublished && b.isAvailable) ?? null;
  },

  async getRelated(book: Ebook, limit = 4): Promise<Ebook[]> {
    const all = await ebookService.listPublished();
    return all
      .filter((item) => item.id !== book.id)
      .sort((a, b) => {
        const sameA = a.categorySlug === book.categorySlug ? 1 : 0;
        const sameB = b.categorySlug === book.categorySlug ? 1 : 0;
        return sameB - sameA || b.salesCount - a.salesCount;
      })
      .slice(0, limit);
  },
};
