import { ShimmerBox, ShimmerText } from "./ShimmerSkeleton";

export default function LoadingSpinner() {
  return (
    <div
      aria-busy="true"
      className="flex flex-col gap-3 p-6 w-full max-w-md mx-auto"
    >
      <ShimmerText className="h-5 w-2/3" />
      <div className="rounded-xl border border-theme bg-surface p-3.5 space-y-2">
        <ShimmerText className="h-3.5 w-full" />
        <ShimmerText className="h-3.5 w-11/12" />
        <ShimmerText className="h-3.5 w-3/4" />
      </div>
      <div className="flex items-center justify-between pt-1">
        <ShimmerText className="h-3.5 w-1/3" />
        <ShimmerBox className="h-7 w-20 rounded-lg" />
      </div>
    </div>
  );
}
