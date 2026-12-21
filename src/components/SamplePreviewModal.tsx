import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Ebook } from '../types';

interface SamplePreviewModalProps {
  ebook: Ebook;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: () => void;
}

export function SamplePreviewModal({
  ebook,
  isOpen,
  onClose,
  onAddToCart,
}: SamplePreviewModalProps) {
  const [chapterIndex, setChapterIndex] = useState(0);

  useEffect(() => {
    setChapterIndex(0);
  }, [ebook.id]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const chapters = ebook.sampleChapters;
  const current = chapters[chapterIndex];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sample-reader-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-2xl flex-col rounded-lg bg-white dark:bg-[#111B33] text-[#0F172A] dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <div className="min-w-0">
            <p className="text-xs text-[#64748B] dark:text-slate-400">Sample Excerpt</p>
            <h2 id="sample-reader-title" className="font-display text-xl font-semibold truncate">
              {ebook.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close book preview"
            className="rounded-md p-2 text-[#64748B] hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#0F172A] dark:hover:text-white transition-colors"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-7 sm:px-10">
          {current ? (
            <article className="mx-auto max-w-prose">
              <p className="text-xs font-medium tracking-wide text-[#2563EB] dark:text-[#60A5FA]">
                {current.number}
              </p>
              <h3 className="mt-1 font-display text-2xl font-semibold text-[#0F172A] dark:text-white">
                {current.title}
              </h3>
              <div className="mt-6 space-y-5 text-[15px] leading-[1.78] text-slate-700 dark:text-slate-300">
                {current.pages.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
              <p className="mt-8 border-t border-slate-200 dark:border-slate-800 pt-4 text-xs text-[#64748B] dark:text-slate-400">
                End of preview excerpt · Full edition includes {ebook.pages} pages in {ebook.format}.
              </p>
            </article>
          ) : (
            <p className="text-sm text-[#64748B] dark:text-slate-400">
              No sample pages have been attached to this edition yet.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={chapterIndex <= 0}
              onClick={() => setChapterIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Previous
            </button>
            <span className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums px-1">
              {chapters.length > 0 ? `${chapterIndex + 1} / ${chapters.length}` : '0 / 0'}
            </span>
            <button
              type="button"
              disabled={chapterIndex >= chapters.length - 1}
              onClick={() => setChapterIndex((i) => Math.min(chapters.length - 1, i + 1))}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onAddToCart();
              onClose();
            }}
            className="rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap"
          >
            Add Full Edition to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
