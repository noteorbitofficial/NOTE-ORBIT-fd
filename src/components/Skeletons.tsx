export function BookCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="bg-slate-200/80 dark:bg-slate-800 p-7">
        <div className="mx-auto aspect-[3/4] max-w-[220px] rounded bg-slate-300/70 dark:bg-slate-700" />
      </div>
      <div className="pt-4 space-y-2.5">
        <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-3 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="pt-3 flex items-center justify-between border-t border-slate-200/70 dark:border-slate-800">
          <div className="h-5 w-20 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-8 w-16 rounded bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    </div>
  );
}
