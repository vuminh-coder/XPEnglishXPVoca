// @vitest-environment jsdom
import React from "react";
import "@testing-library/jest-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  extractDistinctDialogueSpeakers,
  resolveSpeakerVoiceIndex,
} from "@/features/listening/utils/dialogueSpeakers";
import { prioritizeCuratedLessonsFirst } from "@/features/listening/data/audioCatalogTaxonomy";
import { InteractiveTranscriptSidebar } from "@/features/listening/components/InteractiveTranscriptSidebar";
import { AudioComprehensionQuizModal } from "@/features/listening/components/AudioComprehensionQuizModal";

describe("Audio Mode Phase 2 Enhancements", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("assigns deterministic voice index per dialogue character and keeps monologues on voice 0", () => {
    const dialogue = [
      { speaker: "Emma" },
      { speaker: "Jack" },
      { speaker: "Jack" },
      { speaker: "Emma" },
      { speaker: "Claire" },
    ];
    expect(extractDistinctDialogueSpeakers(dialogue)).toEqual(["Emma", "Jack", "Claire"]);
    expect(resolveSpeakerVoiceIndex(dialogue, 0)).toBe(0);
    expect(resolveSpeakerVoiceIndex(dialogue, 1)).toBe(1);
    expect(resolveSpeakerVoiceIndex(dialogue, 2)).toBe(1);
    expect(resolveSpeakerVoiceIndex(dialogue, 3)).toBe(0);
    expect(resolveSpeakerVoiceIndex(dialogue, 4)).toBe(2);

    const monologue = [{ speaker: "Speaker" }, { speaker: "Narrator" }, { speaker: "" }];
    expect(extractDistinctDialogueSpeakers(monologue)).toEqual([]);
    expect(resolveSpeakerVoiceIndex(monologue, 0)).toBe(0);
    expect(resolveSpeakerVoiceIndex(monologue, 1)).toBe(0);
    expect(resolveSpeakerVoiceIndex(monologue, 2)).toBe(0);
  });

  it("promotes listen_dl_011..030 ahead of beginner listen_rm_* drills in dictation mode", () => {
    const sorted = prioritizeCuratedLessonsFirst(
      [
        { id: "listen_toeic_q3_001" },
        { id: "listen_rm_u1_greetings" },
        { id: "listen_dl_001" },
        { id: "listen_a1_001" },
        { id: "listen_dl_015" },
        { id: "listen_dl_011" },
      ],
      "dictation"
    );
    expect(sorted.map((item) => item.id)).toEqual([
      "listen_dl_011",
      "listen_dl_015",
      "listen_dl_001",
      "listen_a1_001",
      "listen_rm_u1_greetings",
      "listen_toeic_q3_001",
    ]);
  });

  it("keeps InteractiveTranscriptSidebar in classic 2-tab layout (Phụ đề & Gợi ý bài học) without Từ vựng tab or speaker badges across both listening and video/dictation modes", async () => {
    const sampleTranscript = [
      {
        id: "s1",
        speaker: "Emma",
        startTime: 0,
        endTime: 3,
        text: "Let's catch up soon.",
        vietnamese: "Hẹn sớm hàn huyên nhé.",
        translation: "Hẹn sớm hàn huyên nhé.",
        ipa: "/lets kætʃ ʌp suːn/",
      },
      {
        id: "s2",
        speaker: "Jack",
        startTime: 3,
        endTime: 6,
        text: "Sounds great!",
        vietnamese: "Nghe hay đấy!",
        translation: "Nghe hay đấy!",
        ipa: "/saʊndz ɡreɪt/",
      },
    ];
    const sampleVocabs = [
      {
        word: "catch up",
        pos: "phrasal verb",
        ipa: "/kætʃ ʌp/",
        vietnamese: "hàn huyên, cập nhật tình hình",
        example: "Let's catch up over coffee.",
      },
    ];
    const sampleRecs = [
      {
        id: "listen_dl_012",
        title: "Ordering at a Neighborhood Cafe",
        category: "Đời sống",
        level: "A2",
        duration: "2:45",
        totalSentences: 10,
      },
    ];

    const { rerender } = render(
      <InteractiveTranscriptSidebar
        practiceMode="dictation"
        transcript={sampleTranscript}
        currentIndex={0}
        completedSentences={{}}
        onSelectSentence={() => {}}
        keyVocabularies={sampleVocabs}
        grammarNotes={[
          {
            title: "Let's + V-inf",
            explanation: "Dùng để rủ rê thân mật.",
            example: "Let's catch up soon.",
          },
        ]}
        recommendedLessons={sampleRecs}
        onWordClick={() => {}}
      />
    );

    // Classic 2-tab bar only, no inline Emma/Jack badges on rows
    expect(screen.getByRole("button", { name: /^Phụ đề$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Gợi ý bài học/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Từ vựng/i })).not.toBeInTheDocument();
    expect(screen.queryByText("Emma")).not.toBeInTheDocument();
    expect(screen.queryByText("Jack")).not.toBeInTheDocument();
    expect(screen.getByText("#1")).toBeInTheDocument();
    expect(screen.getByText("#2")).toBeInTheDocument();

    // Verify Video Comprehension mode (practiceMode="listening") shares the identical 2-tab layout
    rerender(
      <InteractiveTranscriptSidebar
        practiceMode="listening"
        transcript={sampleTranscript}
        currentIndex={0}
        completedSentences={{}}
        onSelectSentence={() => {}}
        recommendedLessons={sampleRecs}
      />
    );
    expect(screen.queryByRole("button", { name: /Từ vựng/i })).not.toBeInTheDocument();
    expect(screen.queryByText("Emma")).not.toBeInTheDocument();
    expect(screen.queryByText("Jack")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Gợi ý bài học/i }));
    expect(await screen.findByText("Ordering at a Neighborhood Cafe")).toBeInTheDocument();
  });

  it("completes an AudioComprehensionQuizModal flow with explanations, XP persistence callback, and summary score", async () => {
    const onClose = vi.fn();
    const onQuizComplete = vi.fn(async () => ({ awardedXp: 20, quizCompleted: true }));
    render(
      <AudioComprehensionQuizModal
        isOpen={true}
        onClose={onClose}
        lessonId="listen_dl_011"
        lessonTitle="Reconnecting with an Old Friend"
        onQuizComplete={onQuizComplete}
        quizzes={[
          {
            question: "What does Emma do now?",
            options: ["Teaches art", "Runs a flower shop", "Flies planes", "Sells books"],
            correctIndex: 1,
            explanation: "Emma says she runs her mom's flower shop.",
          },
        ]}
      />
    );

    fireEvent.click(screen.getByText("Runs a flower shop"));
    expect(screen.getByText("Emma says she runs her mom's flower shop.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Xem kết quả/i }));
    expect(screen.getByText(/Đúng 1\/1 câu \(100%\)/i)).toBeInTheDocument();
    expect(onQuizComplete).toHaveBeenCalledWith({
      correctCount: 1,
      totalQuestions: 1,
      scorePercent: 100,
      passed: true,
    });
    expect(await screen.findByText(/\+20 XP • Đã lưu vào hồ sơ/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Hoàn tất/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
