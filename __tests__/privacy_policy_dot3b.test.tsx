// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import PrivacyPolicyPage from "@/app/privacy/page";
import { PREMIUM_PRIVACY_DOC } from "@/features/premium/constants/legal";

describe("Đợt 3B-4: /privacy & Legal Policy Alignment", () => {
  afterEach(() => {
    cleanup();
  });

  it("/privacy removes 16+ restriction, explains under-16 handling, 18+ payment confirmation, export, and deletion", () => {
    const { container } = render(<PrivacyPolicyPage />);
    const fullText = container.textContent || "";

    // 1. Updated timestamp
    expect(fullText).toContain("Tháng 12/2026");

    // 2. Open to all learners (NO 16+ age block; NO stale checkout email-block claim)
    expect(fullText).not.toMatch(/từ 16 tuổi trở lên/i);
    expect(fullText).not.toMatch(/Giới Hạn Độ Tuổi/i);
    expect(fullText).not.toMatch(/đều yêu cầu email đã xác minh/i);

    // 3. Explains under-16 learner handling & parent/guardian approval on registration and checkout
    expect(fullText).toMatch(/mọi độ tuổi|mọi người/i);
    expect(fullText).toMatch(/dưới 16 tuổi/i);
    expect(fullText).toMatch(/cha mẹ|phụ huynh|người giám hộ/i);
    expect(fullText).toMatch(/18 tuổi.*(thanh toán|mua gói)|thanh toán.*18 tuổi/i);

    // 4. Personal JSON export in Settings
    expect(fullText).toMatch(/Xuất dữ liệu/i);
    expect(fullText).toMatch(/JSON/i);
    expect(screen.getByRole("link", { name: /Cài đặt/i })).toHaveAttribute("href", "/settings");

    // 5. Hard deletion + anonymized payment records for accounting + no automatic refund warning
    expect(fullText).toMatch(/xóa vĩnh viễn|xóa cứng/i);
    expect(fullText).toMatch(/ẩn danh/i);
    expect(fullText).toMatch(/kế toán|đối soát/i);
    expect(fullText).toMatch(/hoàn tiền/i);
  });

  it("PREMIUM_PRIVACY_DOC aligns with open-age policy, under-16 handling, and 18+ checkout consent without banned characters", () => {
    const allText = [
      PREMIUM_PRIVACY_DOC.summary,
      ...PREMIUM_PRIVACY_DOC.sections.flatMap((s) => [
        s.heading,
        ...s.paragraphs,
        ...(s.bullets ?? []),
      ]),
    ].join(" ");

    expect(allText).not.toMatch(/từ 16 tuổi trở lên|16\+/i);
    expect(allText).toMatch(/dưới 16 tuổi/i);
    expect(allText).toMatch(/cha mẹ|phụ huynh|người giám hộ/i);
    expect(allText).toMatch(/18 tuổi/i);
    expect(allText).toMatch(/Xuất dữ liệu|JSON/i);
    expect(allText).toMatch(/ẩn danh/i);
    expect(allText).toMatch(/kế toán|đối soát/i);
    // Must stay compatible with ui/premium_page_polish.test.tsx formatting rule
    expect(allText).not.toMatch(/[·•→➔—&]/);
  });
});
