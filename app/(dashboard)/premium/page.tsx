"use client";

import React from "react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { ShopSuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import {
  usePremiumPlan,
  PremiumWorkspaceHeader,
  PremiumOrdersPanel,
  PremiumPlanDeck,
  PremiumFaqSection,
} from "@/features/premium";

export default function PremiumPage() {
  const {
    user,
    isAuthenticatedUser,
    selectedPlanKey,
    setSelectedPlanKey,
    invalidPlanNotice,
    showComparison,
    toggleComparison,
    showOrders,
    toggleOrders,
    openFaqIdx,
    toggleFaq,
    orders,
    isLoadingOrders,
    ordersError,
    refreshOrders,
  } = usePremiumPlan();

  return (
    <div
      className="min-h-screen bg-canvas font-sans antialiased text-main"
      suppressHydrationWarning
    >
      <AppTopHeader className="lg:hidden" showGamificationStats={false}>
        <ShopSuiteNavTabs />
      </AppTopHeader>

      <PageEntranceWrapper className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 sm:pb-16 space-y-6">
        <PremiumWorkspaceHeader
          showOrders={showOrders}
          onToggleOrders={toggleOrders}
          isPremium={Boolean(user?.isPremium)}
          premiumTier={user?.premiumTier}
          premiumExpiresAt={user?.premiumExpiresAt}
        />

        <PremiumOrdersPanel
          showOrders={showOrders}
          isAuthenticatedUser={isAuthenticatedUser}
          orders={orders}
          isLoadingOrders={isLoadingOrders}
          ordersError={ordersError}
          onRefreshOrders={refreshOrders}
        />

        <PremiumPlanDeck
          selectedPlanKey={selectedPlanKey}
          onSelectPlan={setSelectedPlanKey}
          invalidPlanNotice={invalidPlanNotice}
          showComparison={showComparison}
          onToggleComparison={toggleComparison}
        />

        <PremiumFaqSection
          openFaqIdx={openFaqIdx}
          onToggleFaq={toggleFaq}
        />
      </PageEntranceWrapper>
    </div>
  );
}
