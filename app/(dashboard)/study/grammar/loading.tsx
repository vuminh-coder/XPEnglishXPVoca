import { AppTopHeaderSkeleton } from "@/shared/components/feedback/SkeletonLoaders";
import {
  GrammarHeaderSkeleton,
  GrammarToolbarSkeleton,
  GrammarRowsSkeleton,
} from "@/features/grammar/components/skeletons";

export default function GrammarLoading() {
  return (
    <div className="min-h-full bg-canvas flex flex-col select-none">
      {/* Mobile Header (< 1024px) */}
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showGamificationStats={false}
        showMobileSearch={true}
      />

      {/* Main Content — exact 1:1 framed skeletons matching GrammarCatalogPage */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-4 sm:pt-5 lg:pt-7 pb-24 md:pb-16 space-y-5">
        <GrammarHeaderSkeleton />
        <GrammarToolbarSkeleton />
        <GrammarRowsSkeleton />
      </div>
    </div>
  );
}
