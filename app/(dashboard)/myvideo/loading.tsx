import { AppTopHeaderSkeleton } from "@/shared/components/feedback/SkeletonLoaders";
import {
  MyVideoHeaderSkeleton,
  MyVideoWorkspaceSkeleton,
  MyVideoLibrarySkeleton,
} from "@/features/myvideo/components/skeletons";

export default function MyVideoLoading() {
  return (
    <div className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none pb-24 md:pb-12">
      {/* 0. MOBILE-ONLY APP TOP HEADER (< 1024px) */}
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showGamificationStats={false}
        showMobileSearch={true}
      />

      {/* MAIN STUDIO & EDITORIAL LIBRARY */}
      <div className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-4 sm:py-6 pb-24 sm:pb-10 space-y-5 sm:space-y-6">
        <MyVideoHeaderSkeleton />
        <MyVideoWorkspaceSkeleton />
        <MyVideoLibrarySkeleton count={5} />
      </div>
    </div>
  );
}
