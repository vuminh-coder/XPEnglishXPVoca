// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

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

vi.mock("next/navigation", () => ({
  usePathname: () => "/ai/conversation",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
}));

vi.mock("framer-motion", () => {
  const MOTION_KEYS = new Set(["initial", "animate", "exit", "transition", "whileTap", "whileHover", "layoutId", "layout"]);
  const strip = (props: Record<string, unknown>) =>
    Object.fromEntries(Object.entries(props).filter(([k]) => !MOTION_KEYS.has(k)));
  const motion = new Proxy(
    {},
    {
      get: (_t, tag: string) =>
        React.forwardRef<HTMLElement, Record<string, unknown>>(function MockMotion(
          { children, ...rest },
          ref
        ) {
          return React.createElement(tag, { ...strip(rest), ref }, children as React.ReactNode);
        }),
    }
  );
  return {
    motion,
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  };
});

import { AiConversationTopBar } from "@/features/ai/conversation/components/AiConversationTopBar";
import { AiConversationChatStream } from "@/features/ai/conversation/components/AiConversationChatStream";
import { AiConversationShareModal } from "@/features/ai/conversation/components/AiConversationShareModal";
import { AiConversationScoreCard } from "@/features/ai/conversation/components/AiConversationScoreCard";
import { AiConversationHistoryDrawer } from "@/features/ai/conversation/components/AiConversationHistoryDrawer";
import {
  AI_CONVERSATION_DAILY_QUOTA_TOAST_MESSAGE,
  AI_CONVERSATION_INSUFFICIENT_XP_MESSAGE,
  AI_CONVERSATION_PRE_START_XP_NOTICE,
  MAX_DAILY_AI_SESSION_XP,
} from "@/shared/constants/aiConversationXp";
import { DEFAULT_FREE_TALK_TOPIC, aiTopics } from "@/features/ai/conversation/data/aiTopics";
import { DEFAULT_AI_PERSONA } from "@/features/ai/conversation/data/aiPersonas";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { useUserStore } from "@/stores/userStore";

describe("Stage 7 UI, UX & Cross-Module Remediation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const store = new Map<string, string>();
    Object.defineProperty(window, "localStorage", {
      writable: true,
      value: {
        get length() {
          return store.size;
        },
        clear: () => store.clear(),
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, String(v)),
        removeItem: (k: string) => store.delete(k),
        key: (i: number) => Array.from(store.keys())[i] ?? null,
      },
    });
    useVocabularyStore.setState({ learned: [] });
    useUserStore.setState({ user: { id: "u_ui_1" } as any });
  });

  afterEach(() => {
    cleanup();
  });

  it("AC-UX-02 + AGENTS #14: TopBar renders desktop speechSpeed (0.75x/1.0x/1.25x) and direct Difficulty options", () => {
    const onChangeSpeed = vi.fn();
    const onSelectDiff = vi.fn();

    render(
      <AiConversationTopBar
        currentTopic={DEFAULT_FREE_TALK_TOPIC}
        allTopics={aiTopics}
        currentPersona={DEFAULT_AI_PERSONA}
        currentDifficulty="Beginner"
        onSelectDifficulty={onSelectDiff}
        speechSpeed={1.0}
        onChangeSpeechSpeed={onChangeSpeed}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "1.25x" }));
    expect(onChangeSpeed).toHaveBeenCalledWith(1.25);

    fireEvent.click(screen.getByRole("button", { name: "Khó" }));
    expect(onSelectDiff).toHaveBeenCalledWith("Advanced");
  });

  it("AC-UX-05 + AI-CONV-13: ShareModal sets role='dialog', >=40px close button, and copies public invite link", () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      writable: true,
      value: { writeText: writeTextMock },
    });

    render(
      <AiConversationShareModal
        isOpen={true}
        onClose={vi.fn()}
        currentTopic={DEFAULT_FREE_TALK_TOPIC}
        sessionEvaluation={{
          overallScore: 92,
          grade: "S",
          label: "Xuất sắc",
          color: "",
          xpAward: 45,
          goalsScore: 100,
          grammarScore: 95,
          interactionScore: 90,
          vocabScore: 85,
        }}
        completedGoalsCount={3}
        userTurnsCount={4}
        elapsedTime={120}
        formatElapsedTime={(s) => `${s}s`}
      />
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();

    const closeBtn = screen.getByRole("button", { name: "Đóng thẻ chứng nhận" });
    expect(closeBtn.className).toContain("w-10");
    expect(closeBtn.className).toContain("h-10");

    fireEvent.click(screen.getByRole("button", { name: /Sao chép liên kết luyện tập/i }));
    expect(writeTextMock).toHaveBeenCalledWith(expect.stringMatching(/\/ai\/conversation$/));
    expect(writeTextMock).not.toHaveBeenCalledWith(expect.stringContaining("sessionId="));
  });

  it("AC-B7 (ScoreCard SM-2 honesty): avoids false SM-2 sync claim when sm2SyncedCount is 0 and displays verified count when synced", () => {
    const baseEval = {
      overallScore: 85,
      grade: "A" as const,
      label: "Thành thạo",
      color: "",
      xpAward: 35,
      goalsScore: 80,
      grammarScore: 85,
      interactionScore: 90,
      vocabScore: 85,
    };
    const fixes = [
      { original: "I go yesterday", corrected: "I went yesterday", explanation: "Use past tense" },
      { original: "I am go home", corrected: "I am going home", explanation: "Use V-ing" },
    ];

    const { rerender } = render(
      <AiConversationScoreCard
        currentTopic={DEFAULT_FREE_TALK_TOPIC}
        sessionEvaluation={baseEval}
        completedGoalsCount={2}
        userTurnsCount={3}
        elapsedTime={90}
        formatElapsedTime={(s) => `${s}s`}
        grammarCorrections={fixes}
        messages={[]}
        onRestartNewSession={vi.fn()}
        sm2SyncedCount={0}
      />
    );

    expect(screen.queryByText(/Đã lưu .* câu vào Ôn tập SM-2/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Đăng nhập để lưu mẫu câu vào Ôn tập SM-2/i)).toBeInTheDocument();

    rerender(
      <AiConversationScoreCard
        currentTopic={DEFAULT_FREE_TALK_TOPIC}
        sessionEvaluation={baseEval}
        completedGoalsCount={2}
        userTurnsCount={3}
        elapsedTime={90}
        formatElapsedTime={(s) => `${s}s`}
        grammarCorrections={fixes}
        messages={[]}
        onRestartNewSession={vi.fn()}
        sm2SyncedCount={2}
      />
    );

    expect(screen.getByText("Đã lưu 2 câu vào Ôn tập SM-2")).toBeInTheDocument();
  });

  it("AI-CONV-12 (History Delete) & AC-B7 (VocabularyStore instant sync): supports inline delete & instant local cache update", async () => {
    const onDelete = vi.fn().mockResolvedValue(true);
    render(
      <AiConversationHistoryDrawer
        isOpen={true}
        onClose={vi.fn()}
        pastSessions={[
          {
            sessionId: "sess_del_1",
            topicId: "free_talk",
            messages: [{ id: "1", role: "user", text: "Hello there friend!" }],
            timeSpentSeconds: 90,
            overallScore: 88,
            grade: "A",
            xpEarned: 35,
          },
        ]}
        selectedPastSession={null}
        onSelectPastSession={vi.fn()}
        isLoadingHistory={false}
        onDeletePastSession={onDelete}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Xóa buổi hội thoại/i }));
    fireEvent.click(screen.getByRole("button", { name: "Xóa?" }));
    expect(onDelete).toHaveBeenCalledWith("sess_del_1");

    useVocabularyStore.getState().recordSavedVocabItem({
      vocabId: "eloquent",
      word: "eloquent",
      definitionVn: "hùng biện, lưu loát",
      themeId: "t_ai_conversation_saved",
    });

    const learned = useVocabularyStore.getState().learned;
    expect(learned).toHaveLength(1);
    expect(learned[0].vocabId).toBe("eloquent");
    expect(learned[0].nextReview).toBeTruthy();
  });

  it("Items 7-9 UI Copy Sync: displays pre-start notice and ScoreCard insufficient/quota messages matching shared XP constants", () => {
    render(
      <AiConversationChatStream
        currentTopic={DEFAULT_FREE_TALK_TOPIC}
        messages={[
          {
            id: "w1",
            role: "ai",
            text: DEFAULT_FREE_TALK_TOPIC.welcomeMessage.text,
            vietnameseTranslation: DEFAULT_FREE_TALK_TOPIC.welcomeMessage.vi,
          },
        ]}
        currentPersona={DEFAULT_AI_PERSONA}
        effectiveDifficulty="Beginner"
        isAiTyping={false}
        soundEnabled={true}
        onToggleSound={vi.fn()}
        showTranslations={{}}
        onToggleTranslation={vi.fn()}
        onWordClick={vi.fn()}
        onSpeakText={vi.fn()}
        isSpeaking={false}
        chatBottomRef={React.createRef<HTMLDivElement>()}
        user={null}
      />
    );
    expect(screen.getByText(AI_CONVERSATION_PRE_START_XP_NOTICE)).toBeInTheDocument();
    expect(AI_CONVERSATION_PRE_START_XP_NOTICE).toBe("XP được tính khi bạn kết thúc phiên");

    cleanup();

    const zeroEval = {
      overallScore: 20,
      grade: "C" as const,
      label: "Cần cố gắng",
      color: "",
      xpAward: 0,
      goalsScore: 0,
      grammarScore: 45,
      interactionScore: 10,
      vocabScore: 0,
    };

    const { rerender } = render(
      <AiConversationScoreCard
        currentTopic={DEFAULT_FREE_TALK_TOPIC}
        sessionEvaluation={zeroEval}
        completedGoalsCount={0}
        userTurnsCount={1}
        elapsedTime={5}
        formatElapsedTime={(s) => `${s}s`}
        grammarCorrections={[]}
        messages={[]}
        onRestartNewSession={vi.fn()}
        xpQuotaReached={false}
      />
    );
    expect(screen.getByText(AI_CONVERSATION_INSUFFICIENT_XP_MESSAGE)).toBeInTheDocument();
    expect(AI_CONVERSATION_INSUFFICIENT_XP_MESSAGE).toBe(
      "0 XP. Phiên cần ít nhất 1 câu tiếng Anh có nghĩa và 15 giây để nhận XP."
    );

    rerender(
      <AiConversationScoreCard
        currentTopic={DEFAULT_FREE_TALK_TOPIC}
        sessionEvaluation={zeroEval}
        completedGoalsCount={2}
        userTurnsCount={3}
        elapsedTime={120}
        formatElapsedTime={(s) => `${s}s`}
        grammarCorrections={[]}
        messages={[]}
        onRestartNewSession={vi.fn()}
        xpQuotaReached={true}
      />
    );
    expect(AI_CONVERSATION_DAILY_QUOTA_TOAST_MESSAGE).toContain(String(MAX_DAILY_AI_SESSION_XP));
    expect(screen.getByText(`0 XP. ${AI_CONVERSATION_DAILY_QUOTA_TOAST_MESSAGE}`)).toBeInTheDocument();
  });
});
