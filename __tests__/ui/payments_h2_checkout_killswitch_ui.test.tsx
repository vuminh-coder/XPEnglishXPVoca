// @vitest-environment jsdom
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => "/premium/checkout",
  useSearchParams: () => new URLSearchParams("plan=yearly"),
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    [key: string]: unknown;
  }) => (
    <a href={href} {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
      {children}
    </a>
  ),
}));

import PremiumCheckoutPage from "@/app/(dashboard)/premium/checkout/page";
import { CheckoutOrderSummary } from "@/features/premium/components/checkout/CheckoutOrderSummary";
import { CheckoutQrTerminal } from "@/features/premium/components/checkout/CheckoutQrTerminal";
import { CheckoutSuccessReceipt } from "@/features/premium/components/checkout/CheckoutSuccessReceipt";
import { PremiumMetricsStrip } from "@/features/premium/components/header/PremiumMetricsStrip";
import { PremiumWorkspaceHeader } from "@/features/premium/components/header/PremiumWorkspaceHeader";
import { PremiumPlanPerksSpotlight } from "@/features/premium/components/plans/PremiumPlanPerksSpotlight";
import { PLANS } from "@/features/premium/constants";
import { useAuthStore } from "@/stores/authStore";

describe("H2 — Checkout Kill Switch UI & Unbacked Promises Removal", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAuthStore.setState({
      user: {
        id: "usr_test_1",
        username: "learner",
        email: "learner@xpenglish.com",
        isPremium: false,
      } as never,
    });
  });

  afterEach(() => {
    cleanup();
  });

  it("shows 'chưa mở thanh toán' and hides QR/hardcoded bank details for authenticated user when backend returns 503", async () => {
    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          paymentsEnabled: false,
          code: "PAYMENTS_DISABLED",
        }),
        { status: 503, headers: { "Content-Type": "application/json" } }
      )
    );

    render(<PremiumCheckoutPage />);

    await waitFor(() => {
      expect(screen.getByText(/chưa mở thanh toán/i)).toBeInTheDocument();
    });

    expect(screen.queryByAltText(/Mã QR Chuyển Khoản/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/0386766688/)).not.toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/subscription/checkout",
      expect.objectContaining({ method: "POST" })
    );
  });

  it("shows 'chưa mở thanh toán' for guest user via legacy /api/subscription/checkout endpoint", async () => {
    useAuthStore.setState({ user: null });
    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          paymentsEnabled: false,
          code: "PAYMENTS_DISABLED",
        }),
        { status: 503, headers: { "Content-Type": "application/json" } }
      )
    );

    render(<PremiumCheckoutPage />);

    await waitFor(() => {
      expect(screen.getByText(/chưa mở thanh toán/i)).toBeInTheDocument();
    });

    expect(screen.queryByAltText(/Mã QR Chuyển Khoản/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/0386766688/)).not.toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy).toHaveBeenCalledWith("/api/subscription/checkout", { cache: "no-store" });
  });

  it("removes 'hoàn tiền 7 ngày' and '39 đề thi và gia sư AI' across checkout & premium overview components", () => {
    const { container: summaryContainer } = render(
      <CheckoutOrderSummary
        selectedKey="yearly"
        onSelectPlan={() => {}}
        plan={PLANS.yearly}
      />
    );
    expect(summaryContainer.textContent).not.toMatch(/hoàn tiền/i);
    expect(summaryContainer.textContent).not.toMatch(/7 ngày/i);

    const { container: receiptContainer } = render(
      <CheckoutSuccessReceipt
        plan={PLANS.yearly}
        receiptData={{ orderId: "ORD-123", expiresAt: "01/01/2028" }}
      />
    );
    expect(receiptContainer.textContent).not.toMatch(/39 đề thi/i);

    const { container: metricsContainer } = render(<PremiumMetricsStrip />);
    expect(metricsContainer.textContent).not.toMatch(/39 đề thi/i);
    expect(metricsContainer.textContent).not.toMatch(/Hoàn tiền 7 ngày/i);

    const { container: headerContainer } = render(
      <PremiumWorkspaceHeader
        activeTab="plans"
        onChangeTab={() => {}}
        selectedPlanKey="yearly"
      />
    );
    expect(headerContainer.textContent).not.toMatch(/39 đề thi/i);
  });

  it("renders disabled 'Chưa mở bán' CTA with aria-describedby when paymentsEnabled is false on Spotlight and Header", () => {
    const { container } = render(
      <PremiumPlanPerksSpotlight
        selectedPlan={PLANS.yearly}
        selectedPlanKey="yearly"
        paymentsEnabled={false}
      />
    );

    const btn = screen.getByRole("button", { name: "Chưa mở bán" });
    expect(btn).toBeDisabled();
    expect(btn.className).not.toMatch(/rose|red|crimson/i);
    const descId = btn.getAttribute("aria-describedby");
    expect(descId).toBeTruthy();
    expect(document.getElementById(descId!)?.textContent).toMatch(/tạm đóng/i);
    expect(container.querySelector('a[href*="/premium/checkout"]')).toBeNull();
    expect(container.querySelector('input[type="email"]')).toBeNull();
  });

  it("contains zero hardcoded bank account, bank name, account holder, VietQR, or XP PRO transfer prefix in CheckoutQrTerminal without server order", () => {
    const { container, rerender } = render(
      <CheckoutQrTerminal
        plan={PLANS.yearly}
        timeLeft={900}
        formatTimer={() => "15:00"}
        qrImageUrl=""
        bankName=""
        bankCopyValue=""
        accountNo=""
        accountName=""
        transferContent=""
        copiedField={null}
        onCopy={() => {}}
        isVerifying={false}
        onConfirmTransfer={() => {}}
      />
    );

    const text = (container.textContent || "").toLowerCase();
    for (const leaked of ["0386766688", "mb bank", "xp english vip", "vietqr", "xp pro"]) {
      expect(text).not.toContain(leaked);
    }

    rerender(
      <CheckoutQrTerminal
        plan={PLANS.yearly}
        timeLeft={900}
        formatTimer={() => "15:00"}
        qrImageUrl="https://example.test/qr.png"
        bankName="Ngân hàng đối tác"
        bankCopyValue="Ngân hàng đối tác"
        accountNo="99998888"
        accountName="TEST HOLDER"
        transferContent="XP TEST 001"
        copiedField={null}
        onCopy={() => {}}
        isVerifying={false}
        onConfirmTransfer={() => {}}
      />
    );

    expect(screen.getByText("99998888")).toBeInTheDocument();
    expect(screen.getByText("Ngân hàng đối tác")).toBeInTheDocument();
    expect(screen.getByText("TEST HOLDER")).toBeInTheDocument();
  });
});
