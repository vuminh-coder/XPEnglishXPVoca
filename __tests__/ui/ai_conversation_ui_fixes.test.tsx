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

  it("eliminates duplicate corrected/betterPhrasing sentences, removes focusTopic duplication & right hairline, and exposes audio button on corrected sentence", () => {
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
          explanation: "Chúng ta dùng 'algorithms' số nhiều và động từ 'help' sau đó.",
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

    // 1. Corrected sentence must appear ONLY ONCE (not repeated in 'Gợi ý tự nhiên hơn')
    const correctedOccurrences = screen.getAllByText(
      "I think algorithms really help clips go viral quickly."
    );
    expect(correctedOccurrences).toHaveLength(1);
    expect(screen.queryByText(/Gợi ý tự nhiên hơn/)).not.toBeInTheDocument();

    // 2. focusTopic must appear ONLY ONCE on the header pill (not repeated as 'Ý câu bạn nói:')
    expect(screen.getAllByText("Thuật toán giúp video viral nhanh")).toHaveLength(1);
    expect(screen.queryByText(/Ý câu bạn nói/)).not.toBeInTheDocument();

    // 3. No awkward floating border-r-2 hairline
    expect(container.querySelector(".border-r-2")).toBeNull();

    // 4. Inline audio button right inside the corrected grammar block speaks the corrected sentence
    const playCorrectedBtn = screen.getByTitle("Nghe câu sửa chuẩn");
    fireEvent.click(playCorrectedBtn);
    expect(onSpeakText).toHaveBeenCalledWith(
      "I think algorithms really help clips go viral quickly."
    );
  });

  it("renders 'Gợi ý tự nhiên hơn' when genuinely distinct from grammar correction", () => {
    const onSpeakText = vi.fn();
    const messages: Message[] = [
      {
        id: "u2",
        role: "user",
        text: "I go to school yesterday.",
        grammarCorrection: {
          hasError: true,
          original: "I go to school yesterday.",
          corrected: "I went to school yesterday.",
          explanation: "Dùng thì quá khứ đơn với 'yesterday'.",
        },
        betterPhrasing: "I headed to school yesterday.",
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
        onSpeakText={onSpeakText}
        user={null}
        chatBottomRef={createRef<HTMLDivElement>()}
      />
    );

    expect(screen.getByText("I went to school yesterday.")).toBeInTheDocument();
    expect(screen.getByText("Gợi ý tự nhiên hơn")).toBeInTheDocument();
    expect(screen.getByText("I headed to school yesterday.")).toBeInTheDocument();

    fireEvent.click(screen.getByTitle("Nghe phát âm câu mẫu"));
    expect(onSpeakText).toHaveBeenCalledWith("I headed to school yesterday.");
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

    expect(
      screen.getByText("I think algorithms really help clips go viral quite fast.")
    ).toBeInTheDocument();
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
});
