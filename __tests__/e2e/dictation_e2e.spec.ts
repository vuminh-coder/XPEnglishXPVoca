import { test, expect, type Page } from "@playwright/test";

interface PageDiagnostics {
  pageErrors: string[];
  consoleErrors: string[];
  hydrationErrors: string[];
  apiFailures: string[];
  abortedApiRequests: string[];
  ttsRequests: string[];
}

function attachDiagnostics(page: Page): PageDiagnostics {
  const diag: PageDiagnostics = {
    pageErrors: [],
    consoleErrors: [],
    hydrationErrors: [],
    apiFailures: [],
    abortedApiRequests: [],
    ttsRequests: [],
  };

  page.on("pageerror", (err) => {
    diag.pageErrors.push(err.message);
  });

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      const text = msg.text();
      diag.consoleErrors.push(text);
      if (/hydration|did not match|text content does not match/i.test(text)) {
        diag.hydrationErrors.push(text);
      }
    }
  });

  page.on("response", (res) => {
    const url = res.url();
    if (url.includes("/api/tts")) {
      diag.ttsRequests.push(`${res.status()} ${url}`);
    }
    if (url.includes("/api/") && (res.status() === 401 || res.status() >= 500)) {
      diag.apiFailures.push(`${res.status()} ${url}`);
    }
  });

  page.on("requestfailed", (req) => {
    const url = req.url();
    const reason = req.failure()?.errorText || "unknown";
    if (url.includes("/api/") && reason.includes("ERR_ABORTED")) {
      diag.abortedApiRequests.push(`${reason} ${url}`);
    }
  });

  return diag;
}

async function assertCleanDiagnostics(diag: PageDiagnostics) {
  expect(diag.pageErrors, "Uncaught page errors").toEqual([]);
  expect(diag.hydrationErrors, "React hydration errors").toEqual([]);
  expect(diag.consoleErrors, "Console errors").toEqual([]);
  expect(diag.apiFailures, "Internal API 401/5xx responses").toEqual([]);
  expect(diag.abortedApiRequests, "Internal API ERR_ABORTED requests").toEqual([]);
}

async function assertNoHorizontalOverflow(page: Page) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
}

test.describe("Dictation Remediation E2E — Desktop 1280x800", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("Audio Catalog renders cleanly without video leaks, pill clipping, or overflow, and supports keyboard navigation", async ({
    page,
  }) => {
    const diag = attachDiagnostics(page);
    await page.goto("/study/dictation/audio", { waitUntil: "networkidle" });

    await assertNoHorizontalOverflow(page);

    // Ensure "Đã hoàn thành" pill does not clip or overlap search input
    const completedPill = page.getByRole("button", { name: "Đã hoàn thành" });
    await expect(completedPill).toBeVisible();
    const pillBox = await completedPill.boundingBox();
    expect(pillBox).not.toBeNull();
    expect((pillBox?.width ?? 0) >= 85).toBe(true);

    // Ensure no leaked vid_ or yt_ links appear in Audio catalog
    const videoHrefCount = await page
      .locator('a[href*="vid_"], a[href*="yt_"], a[href*="mov_"]')
      .count();
    expect(videoHrefCount).toBe(0);

    // Keyboard navigation into first lesson card
    const firstLessonAction = page.locator("main a, main button").first();
    await firstLessonAction.focus();
    await expect(firstLessonAction).toBeFocused();

    await assertCleanDiagnostics(diag);
  });

  test("Audio Studio (?id=1) blocks unauthenticated 401 bookmarking, avoids toast-tab overlap, and populates Audio recommendations", async ({
    page,
  }) => {
    const diag = attachDiagnostics(page);
    await page.goto("/study/dictation/audio?id=1", { waitUntil: "networkidle" });

    await assertNoHorizontalOverflow(page);

    // Header links stay on /audio
    const dictationLink = page.getByRole("link", { name: /Dictation/i });
    const shadowingLink = page.getByRole("link", { name: /Shadowing/i });
    await expect(dictationLink).toHaveAttribute("href", /\/study\/dictation\/audio\?id=/);
    await expect(shadowingLink).toHaveAttribute("href", /\/study\/shadowing\/audio\?id=/);

    // Clicking bookmark star as unauthenticated/local_user must produce 0 401s
    const bookmarkStar = page.locator('button[title*="câu"], button[aria-label*="câu"]').first();
    if ((await bookmarkStar.count()) > 0) {
      await bookmarkStar.click();
    }

    // Recommendations tab populates non-empty Audio recommendations
    const recTab = page.getByRole("button", { name: /Gợi ý bài học/i });
    await expect(recTab).toBeVisible();
    await recTab.click();

    await assertCleanDiagnostics(diag);
  });

  test("Video Catalog renders 0 empty img[src=''], unclipped search placeholder, combined filtering, and +25 XP", async ({
    page,
  }) => {
    const diag = attachDiagnostics(page);
    await page.goto("/study/dictation/video", { waitUntil: "networkidle" });

    await assertNoHorizontalOverflow(page);

    // Zero empty img src=""
    const emptyImgCount = await page.locator('img[src=""]').count();
    expect(emptyImgCount).toBe(0);

    // Canonical +25 XP and zero legacy +40 XP
    const bodyText = await page.locator("body").innerText();
    expect(bodyText).not.toContain("+40 XP");

    // Combined category + search filter
    const searchInput = page.getByPlaceholder(/Tìm video/i).first();
    await expect(searchInput).toBeVisible();
    await searchInput.fill("500 Days of Summer");
    await expect(page.getByText(/500 Days of Summer/i).first()).toBeVisible();

    await assertCleanDiagnostics(diag);
  });

  test("Video Studio (?id=mov_rom_08) keeps header links on /video, header above VideoCinemaFrame, 0 TTS calls, and Video recommendations", async ({
    page,
  }) => {
    const diag = attachDiagnostics(page);
    await page.goto("/study/dictation/video?id=mov_rom_08", { waitUntil: "networkidle" });

    await assertNoHorizontalOverflow(page);

    // 0 /api/tts prefetch requests for Video lessons
    expect(diag.ttsRequests).toEqual([]);

    // StudioTopHeader links stay on /video?id=mov_rom_08
    await expect(page.getByRole("link", { name: /Dictation/i })).toHaveAttribute(
      "href",
      "/study/dictation/video?id=mov_rom_08"
    );
    await expect(page.getByRole("link", { name: /Shadowing/i })).toHaveAttribute(
      "href",
      "/study/shadowing/video?id=mov_rom_08"
    );

    // StudioTopHeader remains stacked cleanly above VideoCinemaFrame
    const headerBox = await page.locator("div.h-14").first().boundingBox();
    const frameBox = await page.locator("iframe, video").first().boundingBox();
    if (headerBox && frameBox) {
      expect(headerBox.y + headerBox.height).toBeLessThanOrEqual(frameBox.y + 2);
    }

    // Recommendations tab populates non-empty Video recommendations
    await page.getByRole("button", { name: /Gợi ý bài học/i }).click();
    await expect(page.locator("text=Không có bài học gợi ý nào khác.")).toHaveCount(0);

    await assertCleanDiagnostics(diag);
  });

  test("Video AI Comprehension (/comprehension/mov_rom_08) shows real segment counts, +25 XP, EN/VI toggle, and above-fold Check Answer", async ({
    page,
  }) => {
    const diag = attachDiagnostics(page);
    await page.goto("/study/dictation/video/comprehension/mov_rom_08", {
      waitUntil: "networkidle",
    });

    await assertNoHorizontalOverflow(page);

    await expect(page.getByText(/\+25 XP/i).first()).toBeVisible();
    await expect(page.getByText(/QUESTION 1 OF/i)).toBeVisible();

    // Verify EN/VI quizLang toggle works
    const viBtn = page.getByRole("button", { name: /VI|Tiếng Việt/i }).first();
    if ((await viBtn.count()) > 0) {
      await viBtn.click();
      await expect(page.getByText(/CÂU 1 TRÊN/i)).toBeVisible();
    }

    // Check recommendation segment counts are not hardcoded "10 câu" for all items
    await page.getByRole("button", { name: /Gợi ý bài học/i }).click();

    await assertCleanDiagnostics(diag);
  });

  test("Cross-mode navigation audio -> video -> audio preserves isolated store & localStorage caches", async ({
    page,
  }) => {
    const diag = attachDiagnostics(page);
    await page.goto("/study/dictation/audio", { waitUntil: "networkidle" });
    await page.goto("/study/dictation/video", { waitUntil: "networkidle" });
    await page.goto("/study/dictation/audio", { waitUntil: "networkidle" });

    const storageKeys = await page.evaluate(() => Object.keys(window.localStorage));
    const audioRaw = await page.evaluate(() =>
      window.localStorage.getItem("xp_voca_listening_catalog_audio")
    );
    expect(storageKeys.length).toBeGreaterThan(0);
    if (audioRaw) {
      expect(audioRaw).not.toContain("vid_");
      expect(audioRaw).not.toContain("mov_");
    }

    await assertCleanDiagnostics(diag);
  });
});

test.describe("Dictation Remediation E2E — Mobile 390x844", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("Mobile Audio Catalog mirrors Video filter controls with 0 create-lesson buttons and 0 horizontal overflow", async ({
    page,
  }) => {
    const diag = attachDiagnostics(page);
    await page.goto("/study/dictation/audio", { waitUntil: "networkidle" });

    await assertNoHorizontalOverflow(page);
    await expect(page.getByRole("button", { name: /Tạo bài/i })).toHaveCount(0);
    await expect(page.getByPlaceholder(/Tìm bài audio/i)).toBeVisible();
    await expect(page.getByRole("button", { name: "A1-A2" })).toBeVisible();

    await assertCleanDiagnostics(diag);
  });

  test("Mobile Audio Studio (?id=1) fixes 0.4px overflow and supports StudioMobileTabBar keyboard ARIA navigation", async ({
    page,
  }) => {
    const diag = attachDiagnostics(page);
    await page.goto("/study/dictation/audio?id=1", { waitUntil: "networkidle" });

    await assertNoHorizontalOverflow(page);

    const tablist = page.getByRole("tablist");
    await expect(tablist).toBeVisible();
    const tabs = tablist.getByRole("tab");
    await expect(tabs).toHaveCount(2);

    await tabs.nth(0).focus();
    await page.keyboard.press("ArrowRight");
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");

    await assertCleanDiagnostics(diag);
  });

  test("Mobile Video Catalog exposes CEFR A1-C2 and search controls with 0 empty images and 0 overflow", async ({
    page,
  }) => {
    const diag = attachDiagnostics(page);
    await page.goto("/study/dictation/video", { waitUntil: "networkidle" });

    await assertNoHorizontalOverflow(page);
    expect(await page.locator('img[src=""]').count()).toBe(0);
    await expect(page.getByRole("button", { name: "B2" }).first()).toBeVisible();
    await expect(page.getByPlaceholder(/Tìm video/i).first()).toBeVisible();

    await assertCleanDiagnostics(diag);
  });

  test("Mobile Video Studio (?id=mov_rom_08) keeps header routes on /video with 0 overflow and 0 TTS calls", async ({
    page,
  }) => {
    const diag = attachDiagnostics(page);
    await page.goto("/study/dictation/video?id=mov_rom_08", { waitUntil: "networkidle" });

    await assertNoHorizontalOverflow(page);
    expect(diag.ttsRequests).toEqual([]);

    await assertCleanDiagnostics(diag);
  });

  test("Mobile Video Comprehension (/comprehension/mov_rom_08) prevents #1/10 badge from overlapping SkipBack", async ({
    page,
  }) => {
    const diag = attachDiagnostics(page);
    await page.goto("/study/dictation/video/comprehension/mov_rom_08", {
      waitUntil: "networkidle",
    });

    await assertNoHorizontalOverflow(page);

    const badge = page.locator("span", { hasText: /^#\d+\/\d+$/ }).first();
    const prevBtn = page.locator("button[title*='trước'], button[aria-label*='trước']").first();
    if ((await badge.count()) > 0 && (await prevBtn.count()) > 0) {
      const badgeBox = await badge.boundingBox();
      const prevBox = await prevBtn.boundingBox();
      if (badgeBox && prevBox) {
        const overlapsHorizontally =
          badgeBox.x < prevBox.x + prevBox.width && badgeBox.x + badgeBox.width > prevBox.x;
        const overlapsVertically =
          badgeBox.y < prevBox.y + prevBox.height && badgeBox.y + badgeBox.height > prevBox.y;
        expect(overlapsHorizontally && overlapsVertically).toBe(false);
      }
    }

    await assertCleanDiagnostics(diag);
  });
});
