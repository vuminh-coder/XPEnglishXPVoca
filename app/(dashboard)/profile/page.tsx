"use client";

import React from "react";
import { Pencil, Share2 } from "lucide-react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { ProfileSuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";
import {
  ProfileAchievementsSection,
  ProfileEditDrawer,
  ProfileHeroCard,
  ProfileInventorySection,
  ProfileMetricsBar,
  ProfileQuickLinks,
  ProfileSkillBreakdown,
  ProfileTitleProgression,
  useProfileManager,
} from "@/features/profile";

function ProfileEditorialSkeleton() {
  return (
    <div className="min-h-screen bg-canvas pb-20">
      <div className="h-14 border-b border-theme px-6 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <ShimmerBox className="h-4 w-16 rounded" />
          <ShimmerBox className="h-4 w-20 rounded" />
          <ShimmerBox className="h-4 w-16 rounded" />
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <ShimmerBox className="h-8 w-20 rounded-xl" />
          <ShimmerBox className="h-8 w-28 rounded-xl" />
        </div>
      </div>

      <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        {/* Hero strip */}
        <div className="pb-6 border-b border-theme flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <ShimmerBox className="w-20 h-20 rounded-2xl shrink-0" />
            <div className="space-y-2.5">
              <ShimmerBox className="h-7 w-52 rounded-lg" />
              <ShimmerBox className="h-4 w-64 rounded" />
              <ShimmerBox className="h-4 w-48 rounded" />
            </div>
          </div>
          <div className="lg:w-72 space-y-2">
            <ShimmerBox className="h-3.5 w-36 rounded" />
            <ShimmerBox className="h-2 w-full rounded-full" />
          </div>
        </div>

        {/* 4-column metric bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pb-6 border-b border-theme">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-2">
              <ShimmerBox className="h-3.5 w-24 rounded" />
              <ShimmerBox className="h-7 w-28 rounded" />
              <ShimmerBox className="h-3 w-32 rounded" />
            </div>
          ))}
        </div>

        {/* 8 / 4 grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            <ShimmerBox className="h-60 rounded-xl border border-theme" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[1, 2, 3, 4].map((i) => (
                <ShimmerBox
                  key={i}
                  className="h-28 rounded-xl border border-theme"
                />
              ))}
            </div>
          </div>
          <div className="lg:col-span-4 space-y-6">
            <ShimmerBox className="h-48 rounded-xl border border-theme" />
            <ShimmerBox className="h-56 rounded-xl border border-theme" />
          </div>
        </div>
      </main>
    </div>
  );
}

export default function ProfilePage() {
  const {
    user,
    isMounted,
    isEditing,
    setIsEditing,
    openEditor,
    isSaving,
    saveError,
    equippingItemId,
    equipCosmetic,
    equippedHat,
    fullName,
    setFullName,
    username,
    setUsername,
    bio,
    setBio,
    selectedEmoji,
    setSelectedEmoji,
    useEmojiAvatar,
    setUseEmojiAvatar,
    achievementFilter,
    setAchievementFilter,
    skillMinutes,
    totalFromSkills,
    totalMinutesStudied,
    xpProgress,
    userTitle,
    level,
    totalXp,
    wordsLearned,
    stats,
    achievements,
    unlockedCount,
    filteredAchievements,
    titleProgression,
    inventory,
    studyGoal,
    handleSaveProfile,
    handleShareProfile,
  } = useProfileManager();

  if (!isMounted || !user) {
    return <ProfileEditorialSkeleton />;
  }

  const equippedCosmetic = inventory.find((item) => item.equipped && item.equippable);

  return (
    <div className="min-h-screen bg-canvas text-main font-sans antialiased">
      <AppTopHeader
        hideMobileSearch={true}
        customMobileSearchReplacement={
          <button
            type="button"
            onClick={handleShareProfile}
            aria-label="Chia sẻ hồ sơ"
            className="p-2 rounded-xl text-sub hover:text-main transition-colors"
          >
            <Share2 className="w-4 h-4" />
          </button>
        }
        rightDesktopContent={
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleShareProfile}
              className="h-8 px-3 rounded-lg text-xs font-semibold text-sub hover:text-main hover:bg-surface-hover inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              Chia sẻ
            </button>
            <button
              type="button"
              onClick={() => (isEditing ? setIsEditing(false) : openEditor())}
              className="h-8 px-3.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              {isEditing ? "Đóng" : "Chỉnh sửa"}
            </button>
          </div>
        }
      >
        <ProfileSuiteNavTabs />
      </AppTopHeader>

      <PageEntranceWrapper>
        <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20 space-y-8">
          {/* 1. Open Editorial Identity Hero */}
          <ProfileHeroCard
            user={user}
            level={level}
            totalXp={totalXp}
            xpProgress={xpProgress}
            userTitle={userTitle}
            selectedEmoji={selectedEmoji}
            equippedHat={equippedHat}
            equippedCosmeticName={equippedCosmetic?.name || null}
            studyGoal={studyGoal}
            onEditClick={() => (isEditing ? setIsEditing(false) : openEditor())}
          />

          {/* Expandable Profile Editor */}
          <ProfileEditDrawer
            isEditing={isEditing}
            isSaving={isSaving}
            saveError={saveError}
            fullName={fullName}
            setFullName={setFullName}
            username={username}
            setUsername={setUsername}
            bio={bio}
            setBio={setBio}
            selectedEmoji={selectedEmoji}
            setSelectedEmoji={setSelectedEmoji}
            useEmojiAvatar={useEmojiAvatar}
            setUseEmojiAvatar={setUseEmojiAvatar}
            hasPhotoAvatar={Boolean(user?.avatarUrl || user?.imageUrl)}
            onSave={handleSaveProfile}
            onCancel={() => setIsEditing(false)}
          />

          {/* 2. 4-Column Unboxed Metrics Strip */}
          <ProfileMetricsBar
            wordsLearned={wordsLearned}
            currentStreak={user.currentStreak || 0}
            longestStreak={user.longestStreak || 0}
            totalMinutesStudied={totalMinutesStudied}
            coins={user.coins || 0}
            streakFreezes={user.streakFreezes || 0}
            unlockedCount={unlockedCount}
            totalAchievements={achievements.length}
            stats={stats}
          />

          {/* 3. Asymmetric Editorial Grid (Visible on Mobile & Desktop) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Primary Column: Real Skill Time + Achievements */}
            <div className="lg:col-span-8 space-y-10 min-w-0">
              <ProfileSkillBreakdown
                skillMinutes={skillMinutes}
                totalFromSkills={totalFromSkills}
              />

              <ProfileAchievementsSection
                achievements={achievements}
                filteredAchievements={filteredAchievements}
                unlockedCount={unlockedCount}
                achievementFilter={achievementFilter}
                setAchievementFilter={setAchievementFilter}
              />
            </div>

            {/* Secondary Column: Shop Cosmetics & Inventory + Real Title Timeline + Shortcuts */}
            <div className="lg:col-span-4 space-y-7 min-w-0">
              <ProfileInventorySection
                streakFreezes={user.streakFreezes || 0}
                inventory={inventory}
                equippingItemId={equippingItemId}
                onEquipItem={equipCosmetic}
              />

              <ProfileTitleProgression titleProgression={titleProgression} />

              <ProfileQuickLinks />
            </div>
          </div>
        </main>
      </PageEntranceWrapper>
    </div>
  );
}
