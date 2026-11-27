import { ShimmerBox, SkeletonChat } from "@/shared/components/feedback/SkeletonLoaders";

export default function AiLoading() {
  return (
    <div className="max-w-2xl mx-auto p-4 md:p-8">
      <ShimmerBox className="h-8 w-48 rounded-lg mb-6" />
      <SkeletonChat />
    </div>
  );
}
