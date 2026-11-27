"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { ShopSuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import {
  usePremiumPlan,
  PremiumWorkspaceHeader,
  PremiumMetricsStrip,
  PremiumPlanDeck,
  PremiumBentoShowcase,
  PremiumFaqSection,
} from "@/features/premium";

export default function PremiumPage() {
  const {
    isAuthenticatedUser,
    activeTab,
    setActiveTab,
    selectedPlanKey,
    setSelectedPlanKey,
    targetExam,
    currentScore,
    setCurrentScore,
    estimatedProScore,
    handleSelectExam,
    openFaqIdx,
    toggleFaq,
    orders,
    isLoadingOrders,
    refreshOrders,
  } = usePremiumPlan();

  const pendingOrdersCount = orders.filter((o) => o.status === "pending").length;

  return (
    <div
      className="min-h-screen bg-canvas font-sans antialiased text-main"
      suppressHydrationWarning
    >
      {/* Mobile-only header matching /analytics & /community (Desktop unified header eliminates double tab bars) */}
      <AppTopHeader className="lg:hidden" showGamificationStats={false}>
        <ShopSuiteNavTabs />
      </AppTopHeader>

      <PageEntranceWrapper className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-24 sm:pb-16 space-y-5">
        <PremiumWorkspaceHeader
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          selectedPlanKey={selectedPlanKey}
          pendingOrdersCount={pendingOrdersCount}
        />

        <PremiumMetricsStrip />

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            id={`premium-panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`premium-tab-${activeTab}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.11, ease: [0.2, 0, 0, 1] }}
          >
            {activeTab === "plans" && (
              <PremiumPlanDeck
                selectedPlanKey={selectedPlanKey}
                onSelectPlan={setSelectedPlanKey}
                targetExam={targetExam}
                currentScore={currentScore}
                setCurrentScore={setCurrentScore}
                estimatedProScore={estimatedProScore}
                onSelectExam={handleSelectExam}
                onOpenComparisonTab={() => setActiveTab("comparison")}
                onOpenFaqTab={() => setActiveTab("orders")}
              />
            )}

            {activeTab === "comparison" && (
              <PremiumBentoShowcase
                selectedPlanKey={selectedPlanKey}
                onSelectPlansTab={() => setActiveTab("plans")}
              />
            )}

            {activeTab === "orders" && (
              <PremiumFaqSection
                openFaqIdx={openFaqIdx}
                onToggleFaq={toggleFaq}
                selectedPlanKey={selectedPlanKey}
                orders={orders}
                isLoadingOrders={isLoadingOrders}
                isAuthenticatedUser={isAuthenticatedUser}
                onRefreshOrders={refreshOrders}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </PageEntranceWrapper>
    </div>
  );
}
