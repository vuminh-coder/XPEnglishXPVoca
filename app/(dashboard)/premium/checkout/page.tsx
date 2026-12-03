"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { ShopSuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { PremiumCheckoutSkeleton } from "@/features/premium/components/checkout/PremiumCheckoutSkeleton";
import {
  PageEntranceWrapper,
  MotionItem,
} from "@/shared/components/feedback/PageEntranceAnimation";
import {
  useCheckoutPayment,
  CheckoutOrderSummary,
  CheckoutQrTerminal,
  CheckoutSuccessReceipt,
} from "@/features/premium";

function CheckoutContent() {
  const {
    selectedKey,
    setSelectedKey,
    plan,
    timeLeft,
    formatTimer,
    transferContent,
    vietQrUrl,
    copiedField,
    handleCopy,
    isVerifying,
    isSuccess,
    receiptData,
    handleConfirmTransfer,
  } = useCheckoutPayment();

  return (
    <div
      className="min-h-screen bg-canvas space-y-5 pb-28 font-sans antialiased text-main"
      suppressHydrationWarning
    >
      {/* Top header aligned with ShopSuiteNavTabs underline links */}
      <AppTopHeader
        showGamificationStats={false}
        hideMobileSearch={true}
        rightMobileContent={
          <Link
            href="/premium"
            aria-label="Quay lại bảng giá"
            className="h-9 px-2.5 rounded-lg bg-canvas-subtle hover:bg-surface-hover border border-theme text-sub text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden min-[360px]:inline">Bảng giá</span>
          </Link>
        }
        rightDesktopContent={
          <Link
            href="/premium"
            className="h-8 px-3 rounded-lg bg-canvas-subtle hover:bg-surface-hover border border-theme text-sub hover:text-brand-text text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại bảng giá</span>
          </Link>
        }
      >
        <ShopSuiteNavTabs />
      </AppTopHeader>

      <PageEntranceWrapper className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-theme">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-sub">
            <Link href="/dashboard" className="hover:text-main transition-colors">
              Trang chủ
            </Link>
            <span>/</span>
            <Link href="/premium" className="hover:text-main transition-colors">
              Gói hội viên XP Pro
            </Link>
            <span>/</span>
            <span className="text-brand-text font-bold">
              Thanh toán VietQR Napas
            </span>
          </div>

          <Link
            href="/premium?tab=orders"
            className="text-xs font-semibold text-sub hover:text-brand-text transition-colors"
          >
            Xem lịch sử giao dịch →
          </Link>
        </div>

        {isSuccess ? (
          <MotionItem>
            <CheckoutSuccessReceipt plan={plan} receiptData={receiptData} />
          </MotionItem>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
            <div className="lg:col-span-5">
              <MotionItem>
                <CheckoutOrderSummary
                  selectedKey={selectedKey}
                  onSelectPlan={setSelectedKey}
                  plan={plan}
                />
              </MotionItem>
            </div>

            <div className="lg:col-span-7">
              <MotionItem>
                <CheckoutQrTerminal
                  plan={plan}
                  timeLeft={timeLeft}
                  formatTimer={formatTimer}
                  vietQrUrl={vietQrUrl}
                  transferContent={transferContent}
                  copiedField={copiedField}
                  onCopy={handleCopy}
                  isVerifying={isVerifying}
                  onConfirmTransfer={handleConfirmTransfer}
                />
              </MotionItem>
            </div>
          </div>
        )}
      </PageEntranceWrapper>
    </div>
  );
}

export default function PremiumCheckoutPage() {
  return (
    <Suspense fallback={<PremiumCheckoutSkeleton />}>
      <CheckoutContent />
    </Suspense>
  );
}
