import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { BACKEND_SCHEMA } from '../lib/backendSchema';
import { PREVIEW_CATEGORIES } from '../data/previewCatalog';
import type { Category } from '../types';

export const categoryService = {
  async listAll(): Promise<Category[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from(BACKEND_SCHEMA.tables.categories)
        .select('*')
        .order('name', { ascending: true });
      if (error) throw new Error(`Could not load categories: ${error.message}`);
      return (data ?? []).map((row) => ({
        id: String(row.id),
        slug: String(row.slug ?? row.id),
        name: String(row.name ?? 'Category'),
        description: String(row.description ?? ''),
        bookCount: Number(row.book_count ?? 0),
      }));
    }
    return PREVIEW_CATEGORIES;
  },
};
