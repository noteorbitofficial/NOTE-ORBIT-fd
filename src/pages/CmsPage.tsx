import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { cmsService } from '../services';
import type { CmsPageContent } from '../types';
import { EmptyState } from '../components/EmptyState';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function CmsPage() {
  const { slug = 'about-us' } = useParams();
  const [page, setPage] = useState<CmsPageContent | null>(null);
  const [loading, setLoading] = useState(true);

  useDocumentMeta({
    title: page ? `${page.title} — NOTEORBIT` : 'Information — NOTEORBIT',
    description: page?.metaDescription,
    canonicalPath: `/pages/${slug}`,
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    cmsService
      .getPage(slug)
      .then((data) => {
        if (active) setPage(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-sm text-[#64748B] dark:text-slate-400">
        Loading page...
      </div>
    );
  }

  if (!page) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          title="Page not found"
          description="This page has not been published in the website CMS yet."
          action={
            <Link
              to="/"
              className="rounded-md bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8]"
            >
              Return Home
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="text-xs font-medium text-[#2563EB] dark:text-[#14B8A6]">NOTEORBIT</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-[#172554] dark:text-white">
        {page.title}
      </h1>
      <p className="mt-2 text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
        Last updated {new Date(page.updatedAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
      </p>

      <div className="mt-10 space-y-8 border-t border-slate-200 dark:border-slate-800 pt-8">
        {page.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-display text-2xl font-semibold text-[#0F172A] dark:text-white">
              {section.heading}
            </h2>
            <p className="mt-3 text-[15px] leading-[1.78] text-slate-700 dark:text-slate-300">
              {section.body}
            </p>
          </section>
        ))}
      </div>
    </article>
  );
}
