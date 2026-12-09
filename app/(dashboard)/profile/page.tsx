"use client";

import React from "react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import {
  ProfileAchievementsSection,
  ProfileEditorialSkeleton,
  ProfileEditDrawer,
  ProfileHeroCard,
  ProfileInventorySection,
  ProfileMetricsBar,
  ProfileSkillBreakdown,
  ProfileWorkspaceHeader,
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
  } = useProfileManager();

  if (!isMounted || !user) {
    return <ProfileEditorialSkeleton />;
  }

  const equippedCosmetic = inventory.find((item) => item.equipped && item.equippable);

  return (
    <div className="w-full min-h-screen bg-canvas text-main font-sans antialiased">
      <AppTopHeader className="lg:hidden" hideMobileSearch={true} />

      <PageEntranceWrapper>
        <main className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 sm:pb-14 space-y-4 sm:space-y-5">
          <ProfileWorkspaceHeader title="Hồ sơ cá nhân" />

          {/* 1. Flat Identity Hero + XP Level */}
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

          {/* 2. Flat 4-Column Metrics Bar */}
          <ProfileMetricsBar
            wordsLearned={wordsLearned}
            currentStreak={user.currentStreak || 0}
            longestStreak={user.longestStreak || 0}
            totalMinutesStudied={totalMinutesStudied}
            unlockedCount={unlockedCount}
            totalAchievements={achievements.length}
            stats={stats}
          />

          {/* 3. Unboxed Hairline Desk Split */}
          <div className="-mx-3 sm:-mx-6 lg:mx-0 border-t lg:border-b border-theme grid grid-cols-1 lg:grid-cols-12 items-stretch">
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
                streakFreezes={user.streakFreezes || 0}
                inventory={inventory}
                equippingItemId={equippingItemId}
                onEquipItem={equipCosmetic}
              />
            </div>
          </div>
        </main>
      </PageEntranceWrapper>
    </div>
  );
}
