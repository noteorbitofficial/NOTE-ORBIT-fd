import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { BACKEND_SCHEMA } from '../lib/backendSchema';
import { PREVIEW_CMS_SETTINGS } from '../data/previewCms';
import type { CmsPageContent, CmsSettings } from '../types';

export const cmsService = {
  async loadSettings(): Promise<CmsSettings> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from(BACKEND_SCHEMA.tables.cmsSettings)
        .select('*')
        .limit(1)
        .maybeSingle();
      if (error || !data) {
        return PREVIEW_CMS_SETTINGS;
      }
      return {
        ...PREVIEW_CMS_SETTINGS,
        brandName: String(data.brand_name ?? PREVIEW_CMS_SETTINGS.brandName),
        tagline: String(data.tagline ?? PREVIEW_CMS_SETTINGS.tagline),
        announcement: {
          ...PREVIEW_CMS_SETTINGS.announcement,
          ...(typeof data.announcement === 'object' && data.announcement ? data.announcement : {}),
        },
        hero: {
          ...PREVIEW_CMS_SETTINGS.hero,
          ...(typeof data.hero === 'object' && data.hero ? data.hero : {}),
        },
        contact: {
          ...PREVIEW_CMS_SETTINGS.contact,
          ...(typeof data.contact === 'object' && data.contact ? data.contact : {}),
        },
      };
    }
    return PREVIEW_CMS_SETTINGS;
  },

  async getPage(slug: string): Promise<CmsPageContent | null> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from(BACKEND_SCHEMA.tables.cmsPages)
        .select('*')
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle();
      if (!error && data) {
        return {
          slug: String(data.slug),
          title: String(data.title),
          metaDescription: String(data.meta_description ?? ''),
          updatedAt: String(data.updated_at ?? new Date().toISOString()),
          sections: Array.isArray(data.sections) ? (data.sections as CmsPageContent['sections']) : [],
        };
      }
    }
    return PREVIEW_CMS_SETTINGS.pages[slug] ?? null;
  },

  async subscribeNewsletter(email: string): Promise<{ message: string }> {
    const clean = email.trim().toLowerCase();
    if (!clean.includes('@')) {
      throw new Error('Please enter a valid email address.');
    }
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from(BACKEND_SCHEMA.tables.newsletterSubscribers)
        .insert({ email: clean });
      if (error) throw new Error(error.message);
      return { message: 'Subscribed! Watch your inbox for new editions and notes.' };
    }
    return { message: 'Saved in preview. Connect Supabase to activate mailing list delivery.' };
  },

  async submitContactMessage(payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }): Promise<{ message: string }> {
    if (!payload.name.trim() || !payload.email.includes('@') || payload.message.trim().length < 10) {
      throw new Error('Please complete your name, valid email, and a short message (10+ characters).');
    }
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from(BACKEND_SCHEMA.tables.contactMessages).insert({
        name: payload.name.trim(),
        email: payload.email.trim().toLowerCase(),
        subject: payload.subject.trim(),
        message: payload.message.trim(),
      });
      if (error) throw new Error(error.message);
      return { message: 'Your message has been sent to our support team.' };
    }
    return { message: 'Message validated in preview. Connect Supabase to deliver support inquiries.' };
  },
};
