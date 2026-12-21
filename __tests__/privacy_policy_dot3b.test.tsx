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

  it("/privacy accurately states 16+ age requirement, JSON data export, hard deletion, and anonymized accounting retention", () => {
    const { container } = render(<PrivacyPolicyPage />);
    const fullText = container.textContent || "";

    // 1. Updated timestamp
    expect(fullText).toContain("Tháng 12/2026");

    // 2. Age limit >= 16
    expect(fullText).toMatch(/16 tuổi/i);
    expect(fullText).toMatch(/phụ huynh|giám hộ/i);

    // 3. Personal JSON export in Settings
    expect(fullText).toMatch(/Xuất dữ liệu/i);
    expect(fullText).toMatch(/JSON/i);
    expect(screen.getByRole("link", { name: /Cài đặt/i })).toHaveAttribute("href", "/settings");

    // 4. Hard deletion + anonymized payment records for accounting + no automatic refund warning
    expect(fullText).toMatch(/xóa vĩnh viễn|xóa cứng/i);
    expect(fullText).toMatch(/ẩn danh/i);
    expect(fullText).toMatch(/kế toán|đối soát/i);
    expect(fullText).toMatch(/hoàn tiền/i);
  });

  it("PREMIUM_PRIVACY_DOC stays synchronized without introducing banned characters", () => {
    const allText = [
      PREMIUM_PRIVACY_DOC.summary,
      ...PREMIUM_PRIVACY_DOC.sections.flatMap((s) => [
        s.heading,
        ...s.paragraphs,
        ...(s.bullets ?? []),
      ]),
    ].join(" ");

    expect(allText).toMatch(/16 tuổi/i);
    expect(allText).toMatch(/Xuất dữ liệu|JSON/i);
    expect(allText).toMatch(/ẩn danh/i);
    expect(allText).toMatch(/kế toán|đối soát/i);
    // Must stay compatible with ui/premium_page_polish.test.tsx formatting rule
    expect(allText).not.toMatch(/[·•→➔—&]/);
  });
});
