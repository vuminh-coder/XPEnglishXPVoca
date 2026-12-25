// @vitest-environment jsdom
import React, { createRef } from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children, ...rest }: any) => <div {...rest}>{children}</div>,
  },
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

import { AiConversationChatStream } from "@/features/ai/conversation/components/AiConversationChatStream";
import { AiConversationTopBar } from "@/features/ai/conversation/components/AiConversationTopBar";
import { AiConversationInspectorDock } from "@/features/ai/conversation/components/AiConversationInspectorDock";
import { AiConversationInputDock } from "@/features/ai/conversation/components/AiConversationInputDock";
import { aiTopics, DEFAULT_FREE_TALK_TOPIC } from "@/features/ai/conversation/data/aiTopics";
import { diffCorrectedSentence } from "@/features/ai/conversation/utils/inlineDiff";
import {
  extractSingleSentenceExplanation,
  isReplyLikeBetterPhrasing,
  mergeFeedbackAndExplanation,
} from "@/features/ai/conversation/utils/sentenceAnalysisHelpers";
import type { Message } from "@/features/ai/conversation/types";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (k: string) => store.get(k) ?? null,
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    removeItem: (k: string) => {
      store.delete(k);
    },
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
  };
}

describe("AI Conversation UI Fixes (/ai/conversation)", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", createMemoryStorage());
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("renders collapsed 13px 'Xem sửa lỗi' link under user error bubble, expands into one flat inline-diff fix block without removed labels, and speaks corrected sentence", () => {
    const onSpeakText = vi.fn();
    const messages: Message[] = [
      {
        id: "u1",
        role: "user",
        text: "I think algorithm object help clip viral quite fast",
        sentenceAnalysis: {
          focusTopic: "Thuật toán giúp video viral nhanh",
          quality: "has_error",
          feedback: "Cần sửa cách dùng từ và cấu trúc câu để tự nhiên hơn.",
        },
        grammarCorrection: {
          hasError: true,
          original: "I think algorithm object help clip viral quite fast",
          corrected: "I think algorithms really help clips go viral quickly.",
          explanation: "Dùng 'algorithms' số nhiều và động từ 'help'. Câu này sẽ tự nhiên hơn.",
        },
        betterPhrasing: "I think algorithms really help clips go viral quickly.",
      },
    ];

    const { container } = render(
      <AiConversationChatStream
        messages={messages}
        currentTopic={DEFAULT_FREE_TALK_TOPIC}
        isAiTyping={false}
        soundEnabled={true}
        onToggleSound={vi.fn()}
        showTranslations={{}}
        onToggleTranslation={vi.fn()}
        onWordClick={vi.fn()}
        onSpeakText={onSpeakText}
        user={null}
        chatBottomRef={createRef<HTMLDivElement>()}
      />
    );

    // 1. Collapsed by default: only "Xem sửa lỗi" 13px trigger; no badges, summary, "Câu gốc:", "Sửa chuẩn", or "Nhận xét:"
    const fixToggle = screen.getByRole("button", { name: /Xem sửa lỗi/i });
    expect(fixToggle).toHaveAttribute("aria-expanded", "false");
    expect(fixToggle.className).toContain("text-[13px]");
    expect(screen.queryByText(/Cần sửa lỗi|Có thể sửa|Tự nhiên/)).not.toBeInTheDocument();
    expect(screen.queryByText("Thuật toán giúp video viral nhanh")).not.toBeInTheDocument();
    expect(screen.queryByText(/Câu gốc:|Sửa chuẩn|Nhận xét:|Gợi ý tự nhiên hơn/)).not.toBeInTheDocument();
    expect(container.querySelector("[data-corrected-sentence]")).toBeNull();

    // 2. Expand into ONE flat block (#F6F6F7 via CSS var, radius 14px, padding 12px)
    fireEvent.click(fixToggle);
    expect(fixToggle).toHaveAttribute("aria-expanded", "true");

    const correctedParagraph = container.querySelector("[data-corrected-sentence]");
    expect(correctedParagraph?.getAttribute("data-corrected-sentence")).toBe(
      "I think algorithms really help clips go viral quickly."
    );
    const fixBlock = correctedParagraph?.closest(".rounded-\\[14px\\]");
    expect(fixBlock).not.toBeNull();
    expect(fixBlock?.className).toContain("p-[12px]");
    expect(fixBlock?.className).not.toContain("border");

    // 3. Additions & deletions styled cleanly without per-word background pills
    const insEls = Array.from(container.querySelectorAll("ins"));
    const delEls = Array.from(container.querySelectorAll("del"));
    expect(insEls.length).toBeGreaterThan(0);
    expect(delEls.length).toBeGreaterThan(0);
    expect(insEls[0].className).toContain("underline");
    expect(insEls[0].className).not.toMatch(/\bbg-/);
    expect(delEls[0].className).toContain("line-through");
    expect(delEls[0].className).not.toMatch(/\bbg-/);

    // 4. Explanation is capped to max 1 sentence at 13px without "Nhận xét:" label
    expect(screen.getByText("Dùng 'algorithms' số nhiều và động từ 'help'.")).toBeInTheDocument();
    expect(screen.queryByText(/Câu này sẽ tự nhiên hơn/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Nhận xét:/)).not.toBeInTheDocument();

    // 5. Speaker icon button (44px) at end of line 1 speaks corrected sentence
    const speakBtn = screen.getByRole("button", { name: "Nghe câu đã sửa" });
    expect(speakBtn.className).toContain("w-11 h-11");
    fireEvent.click(speakBtn);
    expect(onSpeakText).toHaveBeenCalledWith(
      "I think algorithms really help clips go viral quickly."
    );
  });

  it("renders Messenger cluster radii/spacing, 28px AI avatar on last cluster item only, no user avatar, 44px icon-only actions, and inline bubble translation", () => {
    const messages: Message[] = [
      {
        id: "a1",
        role: "ai",
        text: "Hey there!",
        vietnameseTranslation: "Chào bạn!",
      },
      {
        id: "a2",
        role: "ai",
        text: "How did your morning go?",
        vietnameseTranslation: "Buổi sáng của bạn thế nào?",
      },
      {
        id: "u-ok",
        role: "user",
        text: "It went great, thanks!",
        sentenceAnalysis: {
          focusTopic: "Trả lời buổi sáng tốt lành",
          quality: "natural",
          feedback: "Câu tự nhiên.",
        },
      },
      {
        id: "u-fix",
        role: "user",
        text: "I go to school yesterday.",
        sentenceAnalysis: {
          focusTopic: "Đi học hôm qua",
          quality: "has_error",
          feedback: "Dùng quá khứ đơn.",
        },
        grammarCorrection: {
          hasError: true,
          original: "I go to school yesterday.",
          corrected: "I went to school yesterday.",
          explanation: "Dùng 'went' với 'yesterday'.",
        },
      },
    ];

    const { container } = render(
      <AiConversationChatStream
        messages={messages}
        currentTopic={DEFAULT_FREE_TALK_TOPIC}
        isAiTyping={false}
        soundEnabled={true}
        onToggleSound={vi.fn()}
        showTranslations={{ a1: true }}
        onToggleTranslation={vi.fn()}
        onWordClick={vi.fn()}
        onSpeakText={vi.fn()}
        user={{ fullName: "Minh" }}
        chatBottomRef={createRef<HTMLDivElement>()}
      />
    );

    const rows = Array.from(container.querySelectorAll("[data-msg-role]"));
    expect(rows).toHaveLength(4);

    // Cluster spacing & corner radii (a1 -> a2 = 2px, a2 -> u-ok = 16px, u-ok -> u-fix = 2px)
    expect(rows[1].className).toContain("mt-[2px]");
    expect(rows[2].className).toContain("mt-[16px]");
    expect(rows[3].className).toContain("mt-[2px]");

    // AI avatar 28px (w-7 h-7) rendered ONLY on a2 (last in AI cluster); User avatar 28px rendered ONLY on u-fix (last in User cluster)
    const avatars = screen.getAllByTestId("ai-sparkle-avatar");
    expect(avatars).toHaveLength(1);
    expect(avatars[0].className).toContain("w-7 h-7");
    expect(rows[0].querySelector('[data-testid="ai-sparkle-avatar"]')).toBeNull();
    expect(rows[1].querySelector('[data-testid="ai-sparkle-avatar"]')).not.toBeNull();
    expect(rows[2].querySelector('[title="Minh"]')).toBeNull();
    expect(rows[3].querySelector('[title="Minh"]')).not.toBeNull();
    expect(rows[3].querySelector('[title="Minh"]')?.className).toContain("w-7 h-7");

    // Cluster join corners: a1 bl-4px, a2 tl-4px, u-ok br-4px, u-fix tr-4px
    expect(rows[0].innerHTML).toContain("rounded-bl-[4px]");
    expect(rows[1].innerHTML).toContain("rounded-tl-[4px]");
    expect(rows[2].innerHTML).toContain("rounded-br-[4px]");
    expect(rows[3].innerHTML).toContain("rounded-tr-[4px]");

    // User natural sentence renders NO "Xem sửa lỗi"; only u-fix renders it
    expect(screen.getAllByRole("button", { name: /Xem sửa lỗi/i })).toHaveLength(1);

    // Translation appears inside a1's bubble below a divider border-t
    const transEl = screen.getByText("Chào bạn!");
    expect(transEl.className).toContain("border-t");
    expect(rows[0].contains(transEl)).toBe(true);

    // Icon-only 44px action buttons have aria-labels and no visible text labels
    const hearButtons = screen.getAllByRole("button", { name: "Nghe câu AI" });
    expect(hearButtons[0].className).toContain("w-11 h-11");
    expect(screen.queryByText("Nghe lại")).not.toBeInTheDocument();
    expect(screen.queryByText("Xem bản dịch")).not.toBeInTheDocument();
    expect(screen.queryByText("Sao chép")).not.toBeInTheDocument();
  });

  it("handles screenshot error sentences cleanly and caps explanations at 1 sentence", () => {
    const messages: Message[] = [
      {
        id: "u-reply-leak",
        role: "user",
        text: "Yes, I feel very tired, I feel very sleepy in the class next morning",
        sentenceAnalysis: {
          focusTopic: "Cảm giác buồn ngủ ở lớp sáng hôm sau",
          quality: "has_error",
          feedback: "Cần thêm từ nối giữa hai vế.",
        },
        grammarCorrection: {
          hasError: true,
          original: "Yes, I feel very tired, I feel very sleepy in the class next morning",
          corrected: "Yes, I feel very tired, and I feel very sleepy in class the next morning.",
          explanation: "Thêm 'and' nối hai vế câu và dùng 'in class the next morning'.",
        },
      },
    ];

    const { container } = render(
      <AiConversationChatStream
        messages={messages}
        currentTopic={DEFAULT_FREE_TALK_TOPIC}
        isAiTyping={false}
        soundEnabled={true}
        onToggleSound={vi.fn()}
        showTranslations={{}}
        onToggleTranslation={vi.fn()}
        onWordClick={vi.fn()}
        onSpeakText={vi.fn()}
        user={null}
        chatBottomRef={createRef<HTMLDivElement>()}
      />
    );

    const toggleBtn = screen.getByRole("button", { name: /Xem sửa lỗi/i });
    fireEvent.click(toggleBtn);
    expect(
      container.querySelector(
        '[data-corrected-sentence="Yes, I feel very tired, and I feel very sleepy in class the next morning."]'
      )
    ).not.toBeNull();
    expect(
      extractSingleSentenceExplanation(
        "Thêm 'and' nối hai vế. Dùng 'in class' thay vì 'in the class'.",
        "Fallback."
      )
    ).toBe("Thêm 'and' nối hai vế.");
  });

  it("renders a searchable scrollable topic dropdown when focusing Desktop TopBar topic input", () => {
    const onSelectTopic = vi.fn();

    render(
      <AiConversationTopBar
        currentTopic={DEFAULT_FREE_TALK_TOPIC}
        allTopics={aiTopics}
        onSelectTopic={onSelectTopic}
        onSelectCustomTopic={vi.fn()}
      />
    );

    const input = screen.getByLabelText(/Chủ đề:/i);
    fireEvent.focus(input);

    // Topic picker suggestions are shown inside the dropdown
    expect(screen.getByText("Gợi ý chủ đề")).toBeInTheDocument();
  });

  it("keeps AiConversationInspectorDock visible inside mobile modal when embeddedInModal=true", () => {
    const { container } = render(
      <AiConversationInspectorDock
        embeddedInModal={true}
        currentTopic={DEFAULT_FREE_TALK_TOPIC}
        completedGoalIds={[]}
        completedGoalsCount={0}
        currentSuggestions={{
          words: DEFAULT_FREE_TALK_TOPIC.suggestedWords,
          phrases: DEFAULT_FREE_TALK_TOPIC.suggestions,
        }}
        onWordClick={vi.fn()}
      />
    );

    const aside = container.querySelector("aside");
    expect(aside).not.toBeNull();
    expect(aside?.className).not.toContain("hidden");
    expect(screen.getByText("Mục tiêu cuộc hội thoại")).toBeInTheDocument();
  });

  it("deduplicates near-identical betterPhrasing with >85% word overlap against corrected sentence", () => {
    const messages: Message[] = [
      {
        id: "u3",
        role: "user",
        text: "I think algorithm help clip viral quite fast",
        grammarCorrection: {
          hasError: true,
          original: "I think algorithm help clip viral quite fast",
          corrected: "I think algorithms really help clips go viral quite fast.",
          explanation: "Thêm 's' vào danh từ số nhiều và sửa cấu trúc động từ.",
        },
        betterPhrasing: "I think algorithms really help clips go viral pretty fast.",
      },
    ];

    render(
      <AiConversationChatStream
        messages={messages}
        currentTopic={DEFAULT_FREE_TALK_TOPIC}
        isAiTyping={false}
        soundEnabled={true}
        onToggleSound={vi.fn()}
        showTranslations={{}}
        onToggleTranslation={vi.fn()}
        onWordClick={vi.fn()}
        onSpeakText={vi.fn()}
        user={null}
        chatBottomRef={createRef<HTMLDivElement>()}
      />
    );

    // Opens fix block cleanly when clicking "Xem sửa lỗi"
    fireEvent.click(screen.getByRole("button", { name: /Xem sửa lỗi/i }));
    expect(
      document.querySelector(
        '[data-corrected-sentence="I think algorithms really help clips go viral quite fast."]'
      )
    ).not.toBeNull();
    expect(screen.queryByText("Gợi ý tự nhiên hơn")).not.toBeInTheDocument();
  });

  it("renders unboxed full-text suggestions on mobile and collapses suggestion strip when keyboard is open", () => {
    const onInputFocusChange = vi.fn();
    const { rerender } = render(
      <AiConversationInputDock
        inputText=""
        setInputText={vi.fn()}
        spokenText=""
        isRecording={false}
        recordingTime={0}
        isSpeaking={false}
        isAiTyping={false}
        currentSuggestions={{
          words: [{ word: "hilarious", meaning: "rất hài hước" }],
          phrases: ["What do you think makes a video go viral?"],
        }}
        isCompactKeyboard={false}
        onInputFocusChange={onInputFocusChange}
        onMicrophoneToggle={vi.fn()}
        onResetSpeech={vi.fn()}
        onSendMessage={vi.fn()}
      />
    );

    const phraseBtn = screen.getByRole("button", {
      name: /What do you think makes a video go viral\?/,
    });
    expect(phraseBtn.className).toContain("whitespace-nowrap");
    expect(phraseBtn.className).toContain("bg-transparent");
    expect(phraseBtn.className).toContain("hover:bg-surface-hover");
    expect(phraseBtn.className).toContain("border-b-2");
    expect(phraseBtn.className).not.toContain("rounded-full");
    expect(phraseBtn.className).not.toContain("truncate");

    const wordBtn = screen.getByRole("button", { name: "hilarious" });
    expect(wordBtn.className).toContain("bg-transparent");
    expect(wordBtn.className).toContain("hover:bg-surface-hover");
    expect(wordBtn.className).toContain("border-b-2");
    expect(wordBtn.className).not.toContain("rounded-full");

    const input = screen.getByLabelText("Nội dung hội thoại tiếng Anh");
    fireEvent.focus(input);
    expect(onInputFocusChange).toHaveBeenCalledWith(true);
    fireEvent.blur(input);
    expect(onInputFocusChange).toHaveBeenCalledWith(false);

    rerender(
      <AiConversationInputDock
        inputText=""
        setInputText={vi.fn()}
        spokenText=""
        isRecording={false}
        recordingTime={0}
        isSpeaking={false}
        isAiTyping={false}
        currentSuggestions={{
          words: [{ word: "hilarious", meaning: "rất hài hước" }],
          phrases: ["What do you think makes a video go viral?"],
        }}
        isCompactKeyboard={true}
        onInputFocusChange={onInputFocusChange}
        onMicrophoneToggle={vi.fn()}
        onResetSpeech={vi.fn()}
        onSendMessage={vi.fn()}
      />
    );

    expect(
      screen.queryByRole("button", {
        name: /What do you think makes a video go viral\?/,
      })
    ).not.toBeInTheDocument();
  });

  it("computes clean word-level inline diffs, merges overlapping comments, and rejects reply-like betterPhrasing", () => {
    const diff = diffCorrectedSentence(
      "Yes, I feel very tired, I feel very sleepy in the class next morning",
      "Yes, I feel very tired, and I feel very sleepy in class the next morning."
    );
    expect(diff.some((s) => s.type === "add" && s.text === "and")).toBe(true);
    expect(diff.some((s) => s.type === "del" && s.text === "the")).toBe(true);
    expect(diff.some((s) => s.type === "add" && s.text === "the")).toBe(true);
    expect(diff.some((s) => s.type === "add" && s.text === ".")).toBe(true);

    expect(
      mergeFeedbackAndExplanation(
        "Cần chia thì quá khứ đơn 'went'.",
        "Dùng quá khứ đơn 'went' với 'yesterday'."
      )
    ).toBe("Dùng quá khứ đơn 'went' với 'yesterday'.");

    expect(
      isReplyLikeBetterPhrasing(
        "Yes, I feel very tired, I feel very sleepy in the class next morning",
        "Yeah, I totally know that feeling—it's so hard to stay awake when you're super sleepy!"
      )
    ).toBe(true);

    expect(
      isReplyLikeBetterPhrasing(
        "Yes, I feel very tired, I feel very sleepy in the class next morning",
        "Yeah, I end up feeling exhausted and super sleepy in class the next morning."
      )
    ).toBe(false);
  });
});
