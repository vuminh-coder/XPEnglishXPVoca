export default function GrammarDetailLoading() {
  return (
    <div className="min-h-full bg-[#fffefb] dark:bg-slate-950 flex flex-col animate-pulse">
      {/* Mobile Header Skeleton */}
      <div className="lg:hidden h-14 border-b border-slate-200/80 dark:border-slate-800 px-4 flex items-center justify-between">
        <div className="w-8 h-8 rounded-lg bg-slate-200/80 dark:bg-slate-800" />
        <div className="w-40 h-5 rounded-md bg-slate-200/80 dark:bg-slate-800" />
        <div className="w-8 h-8 rounded-lg bg-slate-200/80 dark:bg-slate-800" />
      </div>

      {/* Main Centered Editorial Skeleton */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-4 sm:pt-5 lg:pt-7 pb-12 space-y-6">
        {/* Editorial Hero Header Skeleton */}
        <div className="border-b border-slate-200/80 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="h-4 w-28 rounded bg-slate-200/80 dark:bg-slate-800" />
            <div className="hidden lg:block h-8 w-28 rounded-lg bg-slate-200/75 dark:bg-slate-800" />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-slate-200/80 dark:bg-slate-800 shrink-0" />
              <div className="space-y-2">
                <div className="h-3.5 w-44 rounded bg-slate-200/75 dark:bg-slate-800" />
                <div className="h-7 w-72 max-w-full rounded-md bg-slate-200/85 dark:bg-slate-800" />
                <div className="h-4 w-96 max-w-full rounded bg-slate-200/70 dark:bg-slate-800" />
              </div>
            </div>
            <div className="h-9 w-36 rounded-lg bg-slate-200/85 dark:bg-slate-800 shrink-0" />
          </div>

          <div className="flex items-center gap-6 pt-1 pb-2.5">
            <div className="h-5 w-32 rounded bg-slate-200/85 dark:bg-slate-800" />
            <div className="h-5 w-36 rounded bg-slate-200/75 dark:bg-slate-800" />
          </div>
        </div>

        {/* 8/12 Content + 4/12 Hairline AI Rail Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
          <div className="lg:col-span-8 space-y-7">
            <div className="border-l-2 border-slate-300 dark:border-slate-700 pl-4 py-1 space-y-2">
              <div className="h-3 w-28 rounded bg-slate-200/80 dark:bg-slate-800" />
              <div className="h-4 w-11/12 rounded bg-slate-200/75 dark:bg-slate-800" />
            </div>

            <div className="space-y-3">
              <div className="h-5 w-36 rounded bg-slate-200/85 dark:bg-slate-800" />
              <div className="border-y border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-900">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="py-3 flex gap-4">
                    <div className="h-4 w-24 rounded bg-slate-200/75 dark:bg-slate-800" />
                    <div className="h-4 w-64 rounded bg-slate-200/85 dark:bg-slate-800" />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="h-5 w-44 rounded bg-slate-200/85 dark:bg-slate-800" />
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="h-7 w-20 rounded-lg bg-slate-200/75 dark:bg-slate-800"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 lg:border-l lg:border-slate-200/80 lg:dark:border-slate-800 lg:pl-7 space-y-4">
            <div className="h-10 w-full rounded bg-slate-200/80 dark:bg-slate-800" />
            <div className="space-y-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-9 w-full rounded-lg bg-slate-200/70 dark:bg-slate-800"
                />
              ))}
            </div>
            <div className="h-20 w-full rounded-lg bg-slate-200/75 dark:bg-slate-800" />
          </div>
        </div>
      </div>
    </div>
  );
}
