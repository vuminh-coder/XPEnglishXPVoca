export default function VocabularyLoading() {
  return (
    <div className="min-h-full bg-[#fffefb] dark:bg-slate-950 flex flex-col animate-pulse">
      {/* Mobile Header Skeleton */}
      <div className="lg:hidden h-14 border-b border-slate-200/80 dark:border-slate-800 px-4 flex items-center justify-between">
        <div className="w-8 h-8 rounded-lg bg-slate-200/80 dark:bg-slate-800" />
        <div className="w-36 h-5 rounded-md bg-slate-200/80 dark:bg-slate-800" />
        <div className="w-8 h-8 rounded-lg bg-slate-200/80 dark:bg-slate-800" />
      </div>

      {/* Main Centered Unboxed Skeleton — 1:1 with VocabularyThemesClientList */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-4 sm:pt-5 lg:pt-7 pb-16 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3.5">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="h-7 w-60 rounded-md bg-slate-200/85 dark:bg-slate-800" />
              <div className="h-4 w-24 rounded bg-slate-200/70 dark:bg-slate-800" />
            </div>
            <div className="h-4 w-80 max-w-full rounded bg-slate-200/70 dark:bg-slate-800" />
          </div>
          <div className="h-9 w-32 rounded-lg bg-slate-200/85 dark:bg-slate-800 shrink-0" />
        </div>

        {/* Underline Tabs + Search Skeleton */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800 pb-2">
          <div className="flex items-center gap-5">
            {[110, 125, 76].map((w, i) => (
              <div
                key={i}
                style={{ width: w }}
                className="h-5 rounded bg-slate-200/80 dark:bg-slate-800"
              />
            ))}
          </div>
          <div className="h-9 w-full lg:w-72 rounded-lg bg-slate-200/75 dark:bg-slate-800" />
        </div>

        {/* 10 Unboxed 5-column Cover + 3-line Text Shimmers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 xl:gap-x-5 gap-y-6">
          {Array.from({ length: 10 }).map((_, idx) => (
            <div key={idx} className="space-y-2.5">
              <div className="aspect-[16/10] w-full rounded-xl bg-slate-200/80 dark:bg-slate-800" />
              <div className="space-y-1.5">
                <div className="h-3 w-24 rounded bg-slate-200/75 dark:bg-slate-800" />
                <div className="h-4 w-4/5 rounded bg-slate-200/85 dark:bg-slate-800" />
                <div className="h-3 w-2/3 rounded bg-slate-200/65 dark:bg-slate-800/70" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
