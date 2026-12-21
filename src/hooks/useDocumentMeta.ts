import { useEffect } from 'react';

interface DocumentMetaOptions {
  title: string;
  description?: string;
  canonicalPath?: string;
  ogType?: 'website' | 'book';
}

export function useDocumentMeta({
  title,
  description,
  canonicalPath,
  ogType = 'website',
}: DocumentMetaOptions): void {
  useEffect(() => {
    document.title = title;

    const setMeta = (selector: string, attribute: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attribute, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    if (description) {
      setMeta('meta[name="description"]', 'name', 'description', description);
      setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    }
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:type"]', 'property', 'og:type', ogType);

    if (canonicalPath) {
      const siteOrigin =
        (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, '') ||
        window.location.origin;
      let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.appendChild(link);
      }
      link.href = `${siteOrigin}${canonicalPath}`;
    }
  }, [title, description, canonicalPath, ogType]);
}
