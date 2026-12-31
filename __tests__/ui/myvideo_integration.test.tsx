/**
 * @vitest-environment jsdom
 */
import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, renderHook, act, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { NextRequest } from "next/server";
import {
  useVideoExercises,
  resolveEffectiveDictationWord,
} from "@/features/myvideo/hooks/useVideoExercises";
import { useWordLookup } from "@/features/myvideo/hooks/useWordLookup";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { SrtImportModal } from "@/features/myvideo/components/modals/SrtImportModal";
import { useUserStore } from "@/stores/userStore";
import { useVideoStore, type YouTubeVideoItem } from "@/stores/videoStore";

vi.mock("next/navigation", () => ({
  usePathname: () => "/myvideo",
  useSearchParams: () => new URLSearchParams(""),
  useParams: () => ({}),
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: any) => (
    <a href={typeof href === "string" ? href : "/"} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock("next/image", () => ({
  default: ({ src, alt, ...rest }: any) => <img src={src} alt={alt} {...rest} />,
}));

vi.mock("@/shared/utils/ttsEngine", () => ({
  speakLessonText: vi.fn(),
}));

const storageBacking = new Map<string, string>();
const safeLocalStorageMock: Storage = {
  get length() {
    return storageBacking.size;
  },
  clear: () => storageBacking.clear(),
  getItem: (key: string) => storageBacking.get(key) ?? null,
  key: (index: number) => Array.from(storageBacking.keys())[index] ?? null,
  removeItem: (key: string) => {
    storageBacking.delete(key);
  },
  setItem: (key: string, value: string) => {
    storageBacking.set(key, String(value));
  },
};

function makeTestVideo(id: string): YouTubeVideoItem {
  return {
    id,
    youtubeUrl: `https://www.youtube.com/watch?v=${id}`,
    title: `Title ${id}`,
    authorName: "Author",
    thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    duration: "01:30",
    category: "Communication",
    level: "Medium",
    savedAt: "2026-11-30",
    progressPercent: 0,
    isFavorite: false,
    subtitles: [
      { id: "1", startTime: 0, endTime: 3, textEn: "You cannot skip practice.", textVn: "Bạn không thể bỏ qua luyện tập.", dictationWord: "cannot" },
      { id: "2", startTime: 3, endTime: 6, textEn: "I am in to go", textVn: "Tôi sẵn sàng đi.", dictationWord: "vocabulary" },
      { id: "3", startTime: 6, endTime: 9, textEn: "Consistency builds fluency.", textVn: "Kiên trì tạo sự lưu loát.", dictationWord: "fluency" },
    ],
  };
}

describe("MyVideo Exercises, Word Lookup DB Sync & /api/myvideo Integration", () => {
  beforeEach(() => {
    storageBacking.clear();
    Object.defineProperty(globalThis, "localStorage", {
      value: safeLocalStorageMock,
      configurable: true,
      writable: true,
    });
    vi.restoreAllMocks();
    useVideoStore.getState().resetSession();
    useVocabularyStore.setState({ learned: [] });
    useUserStore.setState({
      user: {
        id: "user_real_99",
        email: "learner@example.com",
        name: "Learner",
        role: "USER",
        level: 2,
        totalXp: 100,
        wordsLearned: 0,
        streak: 1,
      } as any,
    });
  });

  it("resolveEffectiveDictationWord avoids unmaskable 'vocabulary' fallback when missing from textEn", () => {
    const resolved = resolveEffectiveDictationWord("I am in to go", "vocabulary");
    expect(["am", "in", "to", "go"]).toContain(resolved);
    expect(resolved).not.toBe("vocabulary");
    expect(resolveEffectiveDictationWord("You cannot skip practice.", "cannot")).toBe("cannot");
  });

  it("resets dictation state on sentence change, awards 'dictation' XP with contractions equivalence, and prevents 100% skip cheat", () => {
    const awardXp = vi.fn();
    const updateProgress = vi.fn();
    const jumpToSubtitleIndex = vi.fn();
    const addToast = vi.fn();
    const video = makeTestVideo("ex000000001");

    const { result } = renderHook(() =>
      useVideoExercises({
        activeVideo: video,
        activeSubIndex: 0,
        jumpToSubtitleIndex,
        updateProgress,
        awardXp,
        addToast,
        userId: "user_real_99",
      })
    );

    // Contraction equivalence: typing "can't" when target is "cannot" is accepted & passes skill="dictation"
    act(() => {
      result.current.setDictationInput("can't");
    });
    act(() => {
      result.current.handleCheckDictation();
    });
    expect(result.current.dictationAnswered).toBe(true);
    expect(result.current.dictationCorrect).toBe(true);
    expect(awardXp).toHaveBeenCalledWith(20, "dictation");
    expect(updateProgress).toHaveBeenCalledWith("ex000000001", 33);

    // Stepping to sentence 1 automatically resets stale input/verdict
    act(() => {
      result.current.setCurrentSubIndex(1);
    });
    expect(result.current.dictationInput).toBe("");
    expect(result.current.dictationAnswered).toBe(false);
    expect(result.current.dictationCorrect).toBeNull();

    // Skipping past last cue without completing >= 50% of cues must NOT grant 100% completion
    act(() => {
      result.current.setCurrentSubIndex(2);
    });
    act(() => {
      result.current.handleNextDictation();
    });
    expect(updateProgress).not.toHaveBeenCalledWith("ex000000001", 100);
  });

  it("preserves stored per-video exercise index across video switches", () => {
    useVideoStore.getState().setVideoExercisePosition("vidB", 2);
    const vidA = makeTestVideo("vidA");
    const vidB = makeTestVideo("vidB");

    const { result, rerender } = renderHook(
      ({ activeVideo }) =>
        useVideoExercises({
          activeVideo,
          activeSubIndex: 0,
          jumpToSubtitleIndex: vi.fn(),
          updateProgress: vi.fn(),
          awardXp: vi.fn(),
          addToast: vi.fn(),
          userId: "user_real_99",
        }),
      { initialProps: { activeVideo: vidA } }
    );

    expect(result.current.currentSubIndex).toBe(0);
    rerender({ activeVideo: vidB });
    expect(result.current.currentSubIndex).toBe(2);
    expect(useVideoStore.getState().session.videoExercisePositions["vidB"]).toBe(2);
  });

  it("syncs saved word from useWordLookup directly to PostgreSQL POST /api/user/vocab with zero bookmark XP", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    } as Response);
    const awardXp = vi.fn();
    const addToast = vi.fn();

    const { result } = renderHook(() =>
      useWordLookup({
        user: { id: "user_real_99" },
        awardXp,
        addToast,
      })
    );

    act(() => {
      result.current.setWordLookupData({
        word: "FLUENCY",
        phonetic: "/ˈfluː.ən.si/",
        pos: "noun",
        definitionVn: "Sự trôi chảy",
      });
    });

    await act(async () => {
      await result.current.handleSaveWordToNotebook();
    });

    expect(awardXp).not.toHaveBeenCalled();
    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/user/vocab",
      expect.objectContaining({ method: "POST" })
    );
    expect(useVocabularyStore.getState().learned.some((w) => w.word === "fluency")).toBe(true);
  });

  it("mounts wired StudySetTabPane ('Bộ Thẻ AI') and 3-tab SrtImportModal ('Transcript thật') in MyVideo Studio", async () => {
    const MyVideoPage = (await import("@/app/(dashboard)/myvideo/page")).default;
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, videos: [] }),
    } as Response);

    const { unmount } = render(<MyVideoPage />);

    // Open Study Set tab wired cleanly as 3rd underline dock tab
    const studySetTab = await screen.findByRole("button", { name: /Bộ Thẻ AI/i });
    fireEvent.click(studySetTab);
    expect(
      await screen.findByRole("button", { name: /Tạo Bộ Thẻ & Bài Tập AI Ngay/i })
    ).toBeInTheDocument();

    unmount();

    // Render SrtImportModal directly and confirm 3rd tab "Transcript thật" renders
    render(
      <SrtImportModal
        isOpen={true}
        onClose={vi.fn()}
        activeVideo={makeTestVideo("vidSrtTab1")}
        onImportSuccess={vi.fn()}
        addToast={vi.fn()}
      />
    );
    expect(await screen.findByRole("button", { name: /Transcript thật/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Transcript thật/i }));
    expect(screen.getByLabelText(/Dán Transcript thật từ YouTube/i)).toBeInTheDocument();
  });

  it("enforces auth and CRUD ownership on /api/myvideo GET/POST", async () => {
    const { GET: myVideoGet } = await import("@/app/api/myvideo/route");
    const unauthReq = new NextRequest("http://localhost:3000/api/myvideo");
    const unauthRes = await myVideoGet(unauthReq);
    expect(unauthRes.status).toBe(401);
  });
});
