import { BookOpen } from 'lucide-react';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B33] px-6 py-14 text-center">
      <BookOpen className="h-9 w-9 text-slate-300 dark:text-slate-600" aria-hidden="true" />
      <h3 className="mt-4 font-display text-xl font-semibold text-[#0F172A] dark:text-white">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm text-[#64748B] dark:text-slate-400">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
