"use client";

import React from "react";
import { RefreshCw } from "lucide-react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { ProfileSuiteNavTabs } from "@/shared/components/layout/nav-tabs/ProfileSuiteNavTabs";
import { topDown } from "@/shared/lib/topDown";
import {
  ProfileAchievementsSection,
  ProfileDeskSplitSkeletonSection,
  ProfileEditDrawer,
  ProfileHeroCard,
  ProfileHeroSkeletonSection,
  ProfileInventorySection,
  ProfileMetricsBar,
  ProfileMetricsSkeletonSection,
  ProfileSkillBreakdown,
  ProfileWorkspaceHeader,
  useProfileManager,
} from "@/features/profile";

export default function ProfilePage() {
  const {
    user,
    hasClientHydrated,
    isAuthPending,
    isAuthenticatedUser,
    isMounted,
    overview,
    overviewError,
    isLoadingOverview,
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
    inventory,
    studyGoal,
    handleSaveProfile,
    retryOverview,
  } = useProfileManager();

  const isWaitingProfileOverview =
    !isMounted ||
    !hasClientHydrated ||
    isAuthPending ||
    !user ||
    (isAuthenticatedUser && isLoadingOverview && !overview && !overviewError);

  const canShowSection = topDown([
    isWaitingProfileOverview,
    isWaitingProfileOverview,
    isWaitingProfileOverview,
  ]);

  const showHero = canShowSection(0) && Boolean(user);
  const showMetrics = canShowSection(1) && Boolean(user);
  const showDesk = canShowSection(2) && Boolean(user);
  const equippedCosmetic = inventory.find((item) => item.equipped && item.equippable);

  return (
    <div className="w-full min-h-screen bg-canvas text-main font-sans antialiased">
      <AppTopHeader className="lg:hidden" hideMobileSearch={true} />

      <PageEntranceWrapper>
        <main className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 sm:pb-14 space-y-4 sm:space-y-5">
          {showHero ? (
            <ProfileWorkspaceHeader title="Hồ sơ cá nhân" />
          ) : (
            <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-theme">
              <div
                aria-hidden="true"
                className="font-display text-xl sm:text-2xl font-black text-main leading-tight tracking-tight pb-1 sm:pb-3"
              >
                Hồ sơ cá nhân
              </div>
              <div className="-mb-px shrink-0 overflow-x-auto no-scrollbar">
                <ProfileSuiteNavTabs />
              </div>
            </header>
          )}

          {showHero && overviewError && (
            <div
              role="alert"
              className="rounded-2xl border border-amber-accent/40 bg-amber-tint px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 animate-section-reveal"
            >
              <div className="space-y-0.5 min-w-0">
                <p className="text-xs sm:text-sm font-bold text-main">
                  {overview
                    ? "Đang hiển thị bản lưu tạm gần nhất"
                    : "Chưa tải được dữ liệu hồ sơ từ máy chủ"}
                </p>
                <p className="text-xs text-sub">{overviewError}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  void retryOverview();
                }}
                className="h-9 px-4 rounded-full bg-surface border border-theme hover:border-brand/40 text-xs font-semibold text-main inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-center transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Thử lại</span>
              </button>
            </div>
          )}

          {/* 1. Flat Identity Hero + XP Level */}
          {showHero ? (
            <div className="animate-section-reveal">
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
                isEditing={isEditing}
                onEditClick={() => (isEditing ? setIsEditing(false) : openEditor())}
              />

              {/* Inline Unboxed Folio Profile Editor */}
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
            </div>
          ) : (
            <ProfileHeroSkeletonSection />
          )}

          {/* 2. Flat 4-Column Metrics Bar */}
          {showMetrics ? (
            <div className="animate-section-reveal">
              <ProfileMetricsBar
                wordsLearned={wordsLearned}
                currentStreak={user?.currentStreak || 0}
                longestStreak={user?.longestStreak || 0}
                totalMinutesStudied={totalMinutesStudied}
                unlockedCount={unlockedCount}
                totalAchievements={achievements.length}
                stats={stats}
              />
            </div>
          ) : (
            <ProfileMetricsSkeletonSection />
          )}

          {/* 3. Unboxed Hairline Desk Split */}
          {showDesk ? (
            <div className="-mx-3 sm:-mx-6 lg:mx-0 border-t lg:border-b border-theme grid grid-cols-1 lg:grid-cols-12 items-stretch animate-section-reveal">
              <div className="lg:col-span-8 flex flex-col divide-y divide-[var(--xp-border)] bg-canvas min-w-0">
                <div className="px-4 sm:px-6 py-5 sm:py-6">
                  <ProfileSkillBreakdown
                    skillMinutes={skillMinutes}
                    totalFromSkills={totalFromSkills}
                  />
                </div>

                <div className="px-4 sm:px-6 py-5 sm:py-6 flex-1">
                  <ProfileAchievementsSection
                    achievements={achievements}
                    unlockedCount={unlockedCount}
                  />
                </div>
              </div>

              <div className="lg:col-span-4 lg:border-l border-t lg:border-t-0 border-theme px-4 sm:px-6 py-5 sm:py-6 bg-canvas min-w-0">
                <ProfileInventorySection
                  streakFreezes={user?.streakFreezes || 0}
                  inventory={inventory}
                  equippingItemId={equippingItemId}
                  onEquipItem={equipCosmetic}
                />
              </div>
            </div>
          ) : (
            <ProfileDeskSplitSkeletonSection />
          )}
        </main>
      </PageEntranceWrapper>
    </div>
  );
}
