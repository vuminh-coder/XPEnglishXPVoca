"use client";

import React from "react";
import Link from "next/link";
import { Pencil, Share2 } from "lucide-react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { ProfileSuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import {
  ProfileAchievementsSection,
  ProfileEditorialSkeleton,
  ProfileEditDrawer,
  ProfileHeroCard,
  ProfileInventorySection,
  ProfileMetricsBar,
  ProfileQuickLinks,
  ProfileSkillBreakdown,
  ProfileTitleProgression,
  useProfileManager,
} from "@/features/profile";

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
            className="w-9 h-9 inline-flex items-center justify-center rounded-xl text-sub hover:text-main transition-colors"
          >
            <Share2 className="w-4 h-4" />
          </button>
        }
        mobileSubNav={
          <div className="flex items-center gap-1.5 px-3 py-1.5 overflow-x-auto scrollbar-none">
            <span className="h-9 px-3 rounded-lg bg-brand-tint text-brand-text border border-brand-subtle text-xs font-bold inline-flex items-center shrink-0 whitespace-nowrap">
              Hồ sơ
            </span>
            <Link
              href="/profile/achievements"
              className="h-9 px-3 rounded-lg bg-canvas-subtle border border-theme text-sub text-xs font-bold inline-flex items-center shrink-0 whitespace-nowrap"
            >
              Thành tích
            </Link>
            <Link
              href="/settings"
              className="h-9 px-3 rounded-lg bg-canvas-subtle border border-theme text-sub text-xs font-bold inline-flex items-center shrink-0 whitespace-nowrap"
            >
              Cài đặt
            </Link>
          </div>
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
        <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 md:pb-20 space-y-8">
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
