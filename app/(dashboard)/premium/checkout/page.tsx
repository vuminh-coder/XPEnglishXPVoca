"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  MailCheck,
  PauseCircle,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
  LogIn,
} from "lucide-react";
import { isSyntheticOAuthEmail } from "@/infrastructure/auth/emailVerificationClient";
import { useResendVerificationEmail } from "@/features/auth/lib/useResendVerificationEmail";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { ShopSuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { Button } from "@/shared/components/ui/Button";
import {
  CheckoutBodySkeleton,
  PremiumCheckoutSkeleton,
} from "@/features/premium/components/checkout/PremiumCheckoutSkeleton";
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
    uiVersion,
    selectedKey,
    setSelectedKey,
    plan,
    timeLeft,
    formatTimer,
    transferContent,
    vietQrUrl,
    qrRawData,
    checkoutUrl,
    providerOrderCode,
    orderStatus,
    bankName,
    bankCopyValue,
    accountNo,
    copiedField,
    handleCopy,
    isVerifying,
    isCancelling,
    isCreatingOrder,
    isRecheckingVerification,
    userEmail,
    isSuccess,
    paymentAvailability,
    checkoutGate,
    receiptData,
    handleConfirmTransfer,
    handleCancelOrder,
    handleCreateOrder,
    handleCreateFreshOrder,
    retryCheckoutInit,
    recheckEmailVerification,
    hasActiveOrder,
    adultOrGuardianConfirmed,
    setAdultOrGuardianConfirmed,
    consentError,
  } = useCheckoutPayment();

  const {
    resending: resendingVerify,
    cooldown: verifyResendCooldown,
    statusMessage: verifyStatus,
    errorMessage: verifyError,
    resend: handleResendVerification,
  } = useResendVerificationEmail();

  const hasRealEmail = Boolean(userEmail && !isSyntheticOAuthEmail(userEmail));
  const verifyEmailHref = `/verify-email?redirect=${encodeURIComponent(
    `/premium/checkout?plan=${selectedKey}`
  )}`;

  return (
    <div
      className="min-h-screen bg-canvas space-y-5 pb-28 font-sans antialiased text-main"
      suppressHydrationWarning
    >
      {/* Mobile/tablet header aligned with /premium */}
      <AppTopHeader
        className="lg:hidden"
        showGamificationStats={false}
        hideMobileSearch={true}
      >
        <ShopSuiteNavTabs />
      </AppTopHeader>

      <PageEntranceWrapper className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-theme">
          <Link
            href="/premium"
            className="inline-flex items-center gap-1.5 min-h-[36px] text-sm font-medium text-brand-text hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded-md"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Quay lại Nâng cấp Premium</span>
          </Link>

          <Link
            href="/premium?tab=orders"
            className="inline-flex items-center min-h-[36px] text-xs font-medium text-sub hover:text-main hover:underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded-md"
          >
            Lịch sử giao dịch
          </Link>
        </div>

        {paymentAvailability === "checking" ? (
          <CheckoutBodySkeleton />
        ) : paymentAvailability === "disabled" ? (
          <MotionItem>
            <section
              role="status"
              aria-live="polite"
              className="max-w-xl mx-auto p-6 sm:p-8 rounded-2xl bg-surface border border-theme shadow-2xs text-center space-y-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-tint text-amber-text flex items-center justify-center mx-auto border border-amber-accent/30">
                <PauseCircle className="w-6 h-6" strokeWidth={2} />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-lg sm:text-xl font-bold text-main font-display">
                  Hệ thống chưa mở thanh toán
                </h1>
                <p className="text-sm text-sub leading-relaxed">
                  Tính năng thanh toán Premium hiện đang tạm đóng để nâng cấp hệ thống cổng thanh toán. Bạn vẫn có thể học tập bình thường và quay lại sau.
                </p>
              </div>
              <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/premium"
                  className="py-2.5 px-5 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-semibold transition-colors"
                >
                  Về trang Nâng cấp Premium
                </Link>
                <Link
                  href="/dashboard"
                  className="py-2.5 px-5 rounded-xl bg-canvas-subtle hover:bg-surface-hover border border-theme text-sub text-sm font-semibold transition-colors"
                >
                  Về trang học tập
                </Link>
              </div>
            </section>
          </MotionItem>
        ) : isSuccess ? (
          <MotionItem>
            <CheckoutSuccessReceipt plan={plan} receiptData={receiptData} />
          </MotionItem>
        ) : checkoutGate?.type === "PLAN_RETIRED" ? (
          <MotionItem>
            <section
              role="status"
              className="max-w-xl mx-auto p-6 sm:p-8 rounded-2xl bg-surface border border-theme shadow-2xs text-center space-y-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-tint text-amber-text flex items-center justify-center mx-auto border border-amber-accent/30">
                <AlertCircle className="w-6 h-6" strokeWidth={2} />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-lg sm:text-xl font-bold text-main font-display">
                  Gói trọn đời đã ngừng mở bán mới
                </h1>
                <p className="text-sm text-sub leading-relaxed">
                  {checkoutGate.message}
                </p>
              </div>
              <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={() => setSelectedKey("yearly")}
                >
                  Chọn Gói 1 năm
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => setSelectedKey("monthly")}
                >
                  Chọn Gói 1 tháng
                </Button>
              </div>
            </section>
          </MotionItem>
        ) : checkoutGate?.type === "ALREADY_LIFETIME" ? (
          <MotionItem>
            <section
              role="status"
              className="max-w-xl mx-auto p-6 sm:p-8 rounded-2xl bg-surface border border-theme shadow-2xs text-center space-y-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-emerald-tint text-emerald-text flex items-center justify-center mx-auto border border-emerald-accent/30">
                <ShieldCheck className="w-6 h-6" strokeWidth={2} />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-lg sm:text-xl font-bold text-main font-display">
                  Bạn đã sở hữu gói Trọn đời
                </h1>
                <p className="text-sm text-sub leading-relaxed">
                  {checkoutGate.message}
                </p>
              </div>
              <div className="pt-2 flex justify-center">
                <Link
                  href="/dashboard"
                  className="py-2.5 px-5 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-semibold transition-colors"
                >
                  Quay về học tập
                </Link>
              </div>
            </section>
          </MotionItem>
        ) : checkoutGate?.type === "EMAIL_NOT_VERIFIED" ? (
          <MotionItem>
            <section
              role="region"
              aria-label="Xác minh email để nâng cấp tài khoản"
              className="max-w-xl mx-auto p-6 sm:p-8 rounded-3xl bg-surface border border-theme text-center space-y-5"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-tint text-amber-text flex items-center justify-center mx-auto">
                <MailCheck className="w-6 h-6" strokeWidth={2} aria-hidden="true" />
              </div>

              <div className="space-y-2">
                <h1 className="text-lg sm:text-xl font-bold text-main font-display">
                  Xác minh email để nâng cấp Premium
                </h1>
                <p className="text-sm text-sub leading-relaxed">
                  {checkoutGate.message}
                </p>
                {hasRealEmail && userEmail && (
                  <p className="text-xs font-medium text-sub">
                    Email tài khoản:{" "}
                    <strong className="font-semibold text-main">{userEmail}</strong>
                  </p>
                )}
              </div>

              {verifyStatus && (
                <p
                  role="status"
                  className="px-4 py-2.5 rounded-2xl bg-emerald-tint text-emerald-text text-xs font-semibold text-left leading-relaxed"
                >
                  {verifyStatus}
                </p>
              )}

              {verifyError && (
                <p
                  role="alert"
                  className="px-4 py-2.5 rounded-2xl bg-crimson-tint text-crimson-text text-xs font-medium text-left leading-relaxed"
                >
                  {verifyError}
                </p>
              )}

              <div className="pt-1 flex flex-col sm:flex-row flex-wrap gap-2.5 justify-center">
                {hasRealEmail ? (
                  <>
                    <button
                      type="button"
                      onClick={() => void handleResendVerification()}
                      disabled={resendingVerify || verifyResendCooldown > 0}
                      className="h-11 sm:h-10 px-5 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw
                        className={`w-4 h-4 ${resendingVerify ? "animate-spin" : ""}`}
                        aria-hidden="true"
                      />
                      <span>
                        {resendingVerify
                          ? "Đang gửi..."
                          : verifyResendCooldown > 0
                            ? `Gửi lại (${verifyResendCooldown}s)`
                            : "Gửi email xác minh"}
                      </span>
                    </button>

                    <Link
                      href={verifyEmailHref}
                      className="h-11 sm:h-10 px-5 rounded-full border border-theme bg-surface hover:bg-surface-hover text-main text-sm font-semibold inline-flex items-center justify-center transition-colors"
                    >
                      Nhập mã xác minh
                    </Link>
                  </>
                ) : (
                  <Link
                    href="/settings"
                    className="h-11 sm:h-10 px-5 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-sm font-semibold inline-flex items-center justify-center transition-colors"
                  >
                    Cập nhật email ở Cài đặt
                  </Link>
                )}

                <button
                  type="button"
                  onClick={() => void recheckEmailVerification()}
                  disabled={isRecheckingVerification}
                  className="h-11 sm:h-10 px-4 rounded-full text-sm font-semibold text-brand-text hover:bg-brand-tint inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isRecheckingVerification
                    ? "Đang kiểm tra..."
                    : "Tôi đã xác minh — kiểm tra lại"}
                </button>
              </div>
            </section>
          </MotionItem>
        ) : checkoutGate?.type === "UNAUTHENTICATED" ? (
          <MotionItem>
            <section
              role="status"
              className="max-w-xl mx-auto p-6 sm:p-8 rounded-2xl bg-surface border border-theme shadow-2xs text-center space-y-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-brand-tint text-brand-text flex items-center justify-center mx-auto border border-brand-subtle">
                <LogIn className="w-6 h-6" strokeWidth={2} />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-lg sm:text-xl font-bold text-main font-display">
                  Đăng nhập để tiếp tục thanh toán
                </h1>
                <p className="text-sm text-sub leading-relaxed">
                  {checkoutGate.message}
                </p>
              </div>
              <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/login"
                  className="py-2.5 px-5 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-semibold transition-colors"
                >
                  Đăng nhập ngay
                </Link>
                <Link
                  href="/premium"
                  className="py-2.5 px-5 rounded-xl bg-canvas-subtle hover:bg-surface-hover border border-theme text-sub text-sm font-semibold transition-colors"
                >
                  Xem bảng gói
                </Link>
              </div>
            </section>
          </MotionItem>
        ) : checkoutGate?.type === "ORDER_ERROR" ? (
          <MotionItem>
            <section
              role="alert"
              className="max-w-xl mx-auto p-6 sm:p-8 rounded-2xl bg-surface border border-crimson-accent/40 shadow-2xs text-center space-y-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-crimson-tint text-crimson-text flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" strokeWidth={2} />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-lg sm:text-xl font-bold text-main font-display">
                  Không thể khởi tạo đơn thanh toán
                </h1>
                <p className="text-sm text-sub leading-relaxed">
                  {checkoutGate.message}
                </p>
              </div>
              <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  isLoading={isCreatingOrder}
                  onClick={retryCheckoutInit}
                >
                  Thử lại
                </Button>
                <Link
                  href="/premium?tab=orders"
                  className="py-2.5 px-5 rounded-xl bg-canvas-subtle hover:bg-surface-hover border border-theme text-main text-sm font-semibold transition-colors inline-flex items-center justify-center"
                >
                  Xem lịch sử đơn
                </Link>
              </div>
            </section>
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
                  qrRawData={qrRawData}
                  checkoutUrl={checkoutUrl}
                  providerOrderCode={providerOrderCode}
                  orderStatus={orderStatus}
                  bankName={bankName}
                  bankCopyValue={bankCopyValue}
                  accountNo={accountNo}
                  transferContent={transferContent}
                  copiedField={copiedField}
                  onCopy={handleCopy}
                  isVerifying={isVerifying}
                  isCancelling={isCancelling}
                  isCreatingOrder={isCreatingOrder}
                  needsPurchaseConsent={uiVersion === "v2" && !hasActiveOrder}
                  adultOrGuardianConfirmed={adultOrGuardianConfirmed}
                  onToggleAdultOrGuardian={setAdultOrGuardianConfirmed}
                  consentError={consentError}
                  onCreateOrder={handleCreateOrder}
                  onConfirmTransfer={handleConfirmTransfer}
                  onCancelOrder={uiVersion === "v2" ? handleCancelOrder : undefined}
                  onCreateFreshOrder={uiVersion === "v2" ? handleCreateFreshOrder : undefined}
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
