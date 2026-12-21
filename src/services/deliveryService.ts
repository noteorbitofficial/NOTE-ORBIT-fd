import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { BACKEND_SCHEMA } from '../lib/backendSchema';
import type { DownloadRecord } from '../types';

const DOWNLOADS_KEY = 'noteorbit_preview_downloads';

function loadPreviewDownloads(): DownloadRecord[] {
  try {
    const raw = localStorage.getItem(DOWNLOADS_KEY);
    return raw ? (JSON.parse(raw) as DownloadRecord[]) : [];
  } catch {
    return [];
  }
}

function savePreviewDownloads(items: DownloadRecord[]): void {
  try {
    localStorage.setItem(DOWNLOADS_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

export interface SecureDownloadResponse {
  mode: 'signed-url' | 'preview-blocked';
  signedUrl?: string;
  expiresAt: string;
  message: string;
}

/**
 * Delivery service never exposes unrestricted private PDF storage URLs.
 * Live deployments call the backend Edge Function `get-secure-download-url`,
 * which validates verified order ownership before issuing a time-limited link.
 */
export const deliveryService = {
  async requestSecureDownload(input: {
    orderId: string;
    ebookId: string;
    ebookTitle: string;
    format?: string;
  }): Promise<SecureDownloadResponse> {
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.functions.invoke(
        BACKEND_SCHEMA.edgeFunctions.getSecureDownloadUrl,
        {
          body: {
            order_id: input.orderId,
            ebook_id: input.ebookId,
            format: input.format ?? 'pdf',
          },
        },
      );
      if (error || !data?.signed_url) {
        throw new Error(
          error?.message ?? 'Backend did not authorize a secure download link for this order.',
        );
      }
      return {
        mode: 'signed-url',
        signedUrl: String(data.signed_url),
        expiresAt: String(data.expires_at ?? expiresAt),
        message: 'Secure time-limited download link generated.',
      };
    }

    const record: DownloadRecord = {
      id: `dl-${Date.now()}`,
      orderId: input.orderId,
      ebookId: input.ebookId,
      ebookTitle: input.ebookTitle,
      downloadedAt: new Date().toISOString(),
      format: input.format ?? 'PDF & EPUB',
      expiresAt,
    };
    savePreviewDownloads([record, ...loadPreviewDownloads()]);

    return {
      mode: 'preview-blocked',
      expiresAt,
      message:
        'Connect your Supabase backend (get-secure-download-url Edge Function) to issue real signed PDF download links. No private storage URLs are exposed in preview mode.',
    };
  },

  async listDownloadHistory(orderIds: string[]): Promise<DownloadRecord[]> {
    if (orderIds.length === 0) return [];
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from(BACKEND_SCHEMA.tables.downloads)
        .select('*')
        .in('order_id', orderIds)
        .order('downloaded_at', { ascending: false });
      if (error) return [];
      return (data ?? []).map((row) => ({
        id: String(row.id),
        orderId: String(row.order_id),
        ebookId: String(row.ebook_id),
        ebookTitle: String(row.ebook_title ?? 'Purchased eBook'),
        downloadedAt: String(row.downloaded_at),
        format: String(row.format ?? 'PDF'),
        expiresAt: String(row.expires_at ?? ''),
      }));
    }
    return loadPreviewDownloads().filter((d) => orderIds.includes(d.orderId));
  },
};
