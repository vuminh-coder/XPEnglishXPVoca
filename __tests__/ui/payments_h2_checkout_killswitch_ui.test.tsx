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
import { PLANS } from "@/features/premium/constants";
import { useAuthStore } from "@/stores/authStore";

describe("H2 — Checkout Kill Switch UI & Unbacked Refund Promise Removal", () => {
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

  it("shows 'chưa mở thanh toán' and hides QR/hardcoded bank details when backend returns 503", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(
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
    expect(screen.queryByText(/Quay lại bảng giá/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Gói hội viên XP Pro/i)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Quay lại Nâng cấp Premium" })).toHaveAttribute(
      "href",
      "/premium"
    );
  });

  it("removes 'hoàn tiền 7 ngày' and '39 đề thi và gia sư AI' from checkout summary and receipt", () => {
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

    const { container: qrContainer } = render(
      <CheckoutQrTerminal
        plan={PLANS.yearly}
        timeLeft={900}
        formatTimer={() => "15:00"}
        vietQrUrl="https://img.vietqr.io/image/MB-0386766688-compact2.png"
        transferContent="XP PRO TEST"
        copiedField={null}
        onCopy={() => {}}
        isVerifying={false}
        onConfirmTransfer={() => {}}
      />
    );
    expect(qrContainer.textContent).toContain("Thanh toán qua VietQR");
    expect(qrContainer.textContent).toContain("Tôi đã chuyển khoản xong");
  });
});
