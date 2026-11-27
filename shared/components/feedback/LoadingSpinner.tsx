import { ShimmerBox } from "./ShimmerSkeleton";

export default function LoadingSpinner() {
  return (
    <div className="flex flex-col gap-3 p-6 w-full max-w-md mx-auto">
      <ShimmerBox className="h-5 w-2/3 rounded-lg" />
      <ShimmerBox className="h-20 w-full rounded-xl" />
      <ShimmerBox className="h-4 w-1/2 rounded-lg" />
    </div>
  );
}
