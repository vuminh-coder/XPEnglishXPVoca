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

  it("renders 'Từ vựng' tab with vocab items, grammar notes, word click, and dialogue speaker badges", async () => {
    const onWordClick = vi.fn();
    render(
      <InteractiveTranscriptSidebar
        transcript={[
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
        ]}
        currentIndex={0}
        completedSentences={{}}
        onSelectSentence={() => {}}
        keyVocabularies={[
          {
            word: "catch up",
            pos: "phrasal verb",
            ipa: "/kætʃ ʌp/",
            vietnamese: "hàn huyên, cập nhật tình hình",
            detailMeaning: "Trò chuyện tâm tình để cập nhật cuộc sống cho nhau sau thời gian dài.",
            collocations: ["catch up over coffee", "catch up soon"],
            example: "Let's catch up over coffee.",
          },
        ]}
        grammarNotes={[
          {
            title: "Let's + V-inf",
            explanation: "Dùng để rủ rê thân mật.",
            example: "Let's catch up soon.",
          },
        ]}
        onWordClick={onWordClick}
      />
    );

    expect(screen.getAllByText("Emma").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Jack").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: /Từ vựng/i }));
    expect(await screen.findByText("catch up")).toBeInTheDocument();
    expect(screen.getByText("hàn huyên, cập nhật tình hình")).toBeInTheDocument();
    expect(screen.getByText("Trò chuyện tâm tình để cập nhật cuộc sống cho nhau sau thời gian dài.")).toBeInTheDocument();
    expect(screen.getByText("Let's + V-inf")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Tra từ catch up/i }));
    expect(onWordClick).toHaveBeenCalledWith("catch up");

    fireEvent.click(screen.getByRole("button", { name: /Nghe cụm catch up over coffee/i }));
    expect(onWordClick).toHaveBeenCalledWith("catch up over coffee");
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
