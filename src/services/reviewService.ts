import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { BACKEND_SCHEMA } from '../lib/backendSchema';
import { PREVIEW_REVIEWS } from '../data/previewCatalog';
import type { Review } from '../types';

const REVIEWS_KEY = 'noteorbit_preview_reviews';

function loadPreviewReviews(): Review[] {
  try {
    const raw = localStorage.getItem(REVIEWS_KEY);
    if (!raw) return PREVIEW_REVIEWS;
    const parsed = JSON.parse(raw) as Review[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : PREVIEW_REVIEWS;
  } catch {
    return PREVIEW_REVIEWS;
  }
}

function savePreviewReviews(reviews: Review[]): void {
  try {
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
  } catch {
    // ignore storage errors
  }
}

export const reviewService = {
  async listApprovedByEbook(ebookId: string): Promise<Review[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from(BACKEND_SCHEMA.tables.reviews)
        .select('*')
        .eq('ebook_id', ebookId)
        .eq('is_approved', true)
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []).map((row) => ({
        id: String(row.id),
        ebookId: String(row.ebook_id),
        ebookTitle: String(row.ebook_title ?? ''),
        customerId: String(row.customer_id),
        customerName: String(row.customer_name ?? 'Verified Reader'),
        rating: Number(row.rating ?? 5),
        title: String(row.title ?? ''),
        comment: String(row.comment ?? ''),
        isApproved: Boolean(row.is_approved),
        isVerifiedPurchase: Boolean(row.is_verified_purchase ?? true),
        createdAt: String(row.created_at),
      }));
    }
    return loadPreviewReviews().filter((r) => r.ebookId === ebookId && r.isApproved);
  },

  async listByCustomer(customerId: string): Promise<Review[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from(BACKEND_SCHEMA.tables.reviews)
        .select('*')
        .eq('customer_id', customerId)
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []).map((row) => ({
        id: String(row.id),
        ebookId: String(row.ebook_id),
        ebookTitle: String(row.ebook_title ?? ''),
        customerId: String(row.customer_id),
        customerName: String(row.customer_name ?? 'Reader'),
        rating: Number(row.rating ?? 5),
        title: String(row.title ?? ''),
        comment: String(row.comment ?? ''),
        isApproved: Boolean(row.is_approved),
        isVerifiedPurchase: Boolean(row.is_verified_purchase ?? true),
        createdAt: String(row.created_at),
      }));
    }
    return loadPreviewReviews().filter((r) => r.customerId === customerId);
  },

  async submitReview(input: {
    ebookId: string;
    ebookTitle: string;
    customerId: string;
    customerName: string;
    rating: number;
    title: string;
    comment: string;
  }): Promise<Review> {
    if (input.rating < 1 || input.rating > 5) {
      throw new Error('Please choose a star rating between 1 and 5.');
    }
    if (input.title.trim().length < 3 || input.comment.trim().length < 10) {
      throw new Error('Please enter a short headline and at least 10 characters in your review.');
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from(BACKEND_SCHEMA.tables.reviews)
        .insert({
          ebook_id: input.ebookId,
          customer_id: input.customerId,
          rating: input.rating,
          title: input.title.trim(),
          comment: input.comment.trim(),
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return {
        id: String(data.id),
        ebookId: input.ebookId,
        ebookTitle: input.ebookTitle,
        customerId: input.customerId,
        customerName: input.customerName,
        rating: input.rating,
        title: input.title.trim(),
        comment: input.comment.trim(),
        isApproved: Boolean(data.is_approved ?? false),
        isVerifiedPurchase: true,
        createdAt: String(data.created_at ?? new Date().toISOString()),
      };
    }

    const newReview: Review = {
      id: `rev-${Date.now()}`,
      ebookId: input.ebookId,
      ebookTitle: input.ebookTitle,
      customerId: input.customerId,
      customerName: input.customerName,
      rating: input.rating,
      title: input.title.trim(),
      comment: input.comment.trim(),
      isApproved: true,
      isVerifiedPurchase: true,
      createdAt: new Date().toISOString(),
    };
    const all = loadPreviewReviews();
    savePreviewReviews([newReview, ...all]);
    return newReview;
  },

  async updateReview(reviewId: string, customerId: string, patch: { rating: number; title: string; comment: string }): Promise<Review> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from(BACKEND_SCHEMA.tables.reviews)
        .update({
          rating: patch.rating,
          title: patch.title.trim(),
          comment: patch.comment.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', reviewId)
        .eq('customer_id', customerId)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return {
        id: String(data.id),
        ebookId: String(data.ebook_id),
        ebookTitle: String(data.ebook_title ?? ''),
        customerId,
        customerName: String(data.customer_name ?? 'Reader'),
        rating: patch.rating,
        title: patch.title.trim(),
        comment: patch.comment.trim(),
        isApproved: Boolean(data.is_approved ?? false),
        isVerifiedPurchase: true,
        createdAt: String(data.created_at),
        updatedAt: String(data.updated_at ?? new Date().toISOString()),
      };
    }

    const all = loadPreviewReviews();
    let updatedItem: Review | null = null;
    const next = all.map((r) => {
      if (r.id === reviewId && r.customerId === customerId) {
        updatedItem = {
          ...r,
          rating: patch.rating,
          title: patch.title.trim(),
          comment: patch.comment.trim(),
          updatedAt: new Date().toISOString(),
        };
        return updatedItem;
      }
      return r;
    });
    if (!updatedItem) throw new Error('Review not found.');
    savePreviewReviews(next);
    return updatedItem;
  },
};
