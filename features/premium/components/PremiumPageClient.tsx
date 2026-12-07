"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { ShopSuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { usePremiumPlan } from "../hooks/usePremiumPlan";
import { PremiumWorkspaceHeader } from "./header/PremiumWorkspaceHeader";
import { PremiumMetricsStrip } from "./header/PremiumMetricsStrip";
import { PremiumPlanDeck } from "./plans/PremiumPlanDeck";
import { PremiumBentoShowcase } from "./features/PremiumBentoShowcase";
import { PremiumFaqSection } from "./faq/PremiumFaqSection";

export interface PremiumPageClientProps {
  paymentsEnabled?: boolean;
}

export function PremiumPageClient({ paymentsEnabled = false }: PremiumPageClientProps) {
  const {
    isAuthenticatedUser,
    activeTab,
    setActiveTab,
    selectedPlanKey,
    setSelectedPlanKey,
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
      <AppTopHeader className="lg:hidden" showGamificationStats={false}>
        <ShopSuiteNavTabs />
      </AppTopHeader>

      <PageEntranceWrapper className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-24 sm:pb-16 space-y-5">
        <PremiumWorkspaceHeader
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          selectedPlanKey={selectedPlanKey}
          pendingOrdersCount={pendingOrdersCount}
          paymentsEnabled={paymentsEnabled}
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
                paymentsEnabled={paymentsEnabled}
              />
            )}

            {activeTab === "comparison" && (
              <PremiumBentoShowcase
                selectedPlanKey={selectedPlanKey}
                onSelectPlansTab={() => setActiveTab("plans")}
                paymentsEnabled={paymentsEnabled}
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
                paymentsEnabled={paymentsEnabled}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </PageEntranceWrapper>
    </div>
  );
}
