import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useCms } from '../context/CmsContext';

const POPUP_DISMISSED_KEY = 'noteorbit_popup_dismissed';

export function PromoPopup() {
  const { settings } = useCms();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!settings.popup.enabled) return;
    try {
      if (sessionStorage.getItem(POPUP_DISMISSED_KEY)) return;
    } catch {
      return;
    }
    const delayMs = Math.max(12000, settings.popup.delaySeconds * 1000);
    const timer = window.setTimeout(() => {
      setOpen(true);
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [settings.popup.enabled, settings.popup.delaySeconds]);

  const dismiss = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(POPUP_DISMISSED_KEY, '1');
    } catch {
      // ignore
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="promo-popup-title"
      onClick={dismiss}
    >
      <div
        className="relative w-full max-w-md rounded-lg bg-white dark:bg-[#111B33] p-8 text-[#0F172A] dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close promotional notice"
          className="absolute right-4 top-4 rounded-md p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#0F172A] dark:hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
        <p className="text-xs font-medium text-[#2563EB] dark:text-[#14B8A6]">Limited Offer</p>
        <h2 id="promo-popup-title" className="mt-2 font-display text-2xl font-semibold">
          {settings.popup.title}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#64748B] dark:text-slate-300">
          {settings.popup.message}
        </p>
        {settings.popup.couponCode && (
          <p className="mt-4 rounded-md border border-dashed border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1120] px-4 py-2.5 text-center font-mono text-sm font-medium tracking-wider">
            {settings.popup.couponCode}
          </p>
        )}
        <div className="mt-6 flex items-center gap-3">
          <Link
            to={settings.popup.ctaPath}
            onClick={dismiss}
            className="flex-1 rounded-md bg-[#2563EB] px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-[#1D4ED8] transition-colors"
          >
            {settings.popup.ctaLabel}
          </Link>
          <button
            type="button"
            onClick={dismiss}
            className="rounded-md px-4 py-2.5 text-sm font-medium text-[#64748B] hover:text-[#0F172A] dark:hover:text-white"
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
}
