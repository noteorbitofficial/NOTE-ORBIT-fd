import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export function ToastContainer() {
  const { toasts, dismiss } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-[60] flex max-w-sm flex-col gap-2"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.tone === 'success'
            ? CheckCircle2
            : toast.tone === 'error'
              ? AlertCircle
              : Info;
        const borderClass =
          toast.tone === 'success'
            ? 'border-[#14B8A6]/40 text-[#0F172A] dark:text-slate-100'
            : toast.tone === 'error'
              ? 'border-red-300 dark:border-red-800 text-red-900 dark:text-red-100'
              : 'border-slate-200 dark:border-slate-700 text-[#0F172A] dark:text-slate-100';

        return (
          <div
            key={toast.id}
            role="status"
            className={`flex items-start gap-3 rounded-lg border bg-white dark:bg-[#111B33] px-4 py-3 shadow-lg ${borderClass}`}
          >
            <Icon
              className={`mt-0.5 h-4 w-4 shrink-0 ${
                toast.tone === 'success'
                  ? 'text-[#0F766E] dark:text-[#14B8A6]'
                  : toast.tone === 'error'
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-[#2563EB]'
              }`}
              aria-hidden="true"
            />
            <p className="text-sm leading-snug flex-1">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-slate-400 hover:text-[#0F172A] dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
