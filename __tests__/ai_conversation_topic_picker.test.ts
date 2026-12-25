import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  DEFAULT_FREE_TALK_TOPIC,
  aiTopics,
  createCustomTopic,
  getConversationTopic,
  getCustomTopicIdeas,
  getTopicSuggestions,
  normalizeSearchText,
  sessionRecordToConversationSnapshot,
} from "@/features/ai/conversation";

const { mockAiGuard } = vi.hoisted(() => ({
  mockAiGuard: {
    geminiKey: null as string | null,
  },
}));

vi.mock("@/infrastructure/security/aiGuard", () => ({
  checkConversationalAiRateLimit: async () => ({
    authenticatedId: null,
    rateLimitedResponse: null,
  }),
  getServerGeminiApiKey: () => mockAiGuard.geminiKey,
}));

import { POST as postAiChat } from "@/app/api/ai/chat/route";

describe("AI Conversation topic picker helpers", () => {
  it("normalizes Vietnamese text for accent-insensitive search", () => {
    expect(normalizeSearchText("Đặt món Nhà Hàng")).toBe("dat mon nha hang");
  });

  it("shows only a small batch of suggestions when the query is empty", () => {
    const suggestions = getTopicSuggestions(aiTopics, "", "at1", 0, 4);
    expect(suggestions).toHaveLength(4);
    expect(suggestions.some((t) => t.id === "at1")).toBe(false);
  });

  it("rotates suggestions when the seed changes", () => {
    const a = getTopicSuggestions(aiTopics, "", "at1", 0, 4).map((t) => t.id);
    const b = getTopicSuggestions(aiTopics, "", "at1", 1, 4).map((t) => t.id);
    expect(a).not.toEqual(b);
  });

  it("filters topics by accent-insensitive query", () => {
    const results = getTopicSuggestions(aiTopics, "phong van", null, 0, 4);
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((t) => t.id !== "")).toBe(true);
    expect(results.some((t) => t.id === "at2")).toBe(true);
  });

  it("returns custom topic ideas, rotating and filterable", () => {
    expect(getCustomTopicIdeas("", 0, 3)).toHaveLength(3);
    expect(getCustomTopicIdeas("", 1, 3)).not.toEqual(getCustomTopicIdeas("", 0, 3));
    expect(getCustomTopicIdeas("luong", 0, 3).length).toBeGreaterThan(0);
  });

  it("builds a complete custom topic that can be fed to the AI", () => {
    const topic = createCustomTopic("Đặt lịch khám răng", "Intermediate");
    expect(topic.id.startsWith("custom_")).toBe(true);
    expect(topic.name).toBe("Đặt lịch khám răng");
    expect(topic.level).toBe("Intermediate");
    expect(topic.goals).toHaveLength(3);
    expect(topic.goals.every((g) => g.id.startsWith(topic.id))).toBe(true);
    expect(topic.welcomeMessage.text).toContain("Đặt lịch khám răng");
    expect(topic.suggestedWords.length).toBe(3);
  });

  it("exposes DEFAULT_FREE_TALK_TOPIC with fixed initial vocabulary and opener phrases", () => {
    expect(DEFAULT_FREE_TALK_TOPIC.id).toBe("free_talk");
    expect(DEFAULT_FREE_TALK_TOPIC.suggestedWords.map((w) => w.word)).toEqual([
      "hobby",
      "routine",
      "experience",
    ]);
    expect(DEFAULT_FREE_TALK_TOPIC.suggestions).toEqual([
      "I'd love to tell you about...",
      "To be honest, my favorite thing is...",
    ]);
  });

  it("resolves custom topics for results & history, falling back to DEFAULT_FREE_TALK_TOPIC", () => {
    const custom = createCustomTopic("Thuê nhà");
    expect(getConversationTopic(custom.id, custom).name).toBe("Thuê nhà");
    expect(getConversationTopic("at2").id).toBe("at2");
    expect(getConversationTopic("free_talk").id).toBe("free_talk");
    expect(getConversationTopic(null).id).toBe(DEFAULT_FREE_TALK_TOPIC.id);
    expect(getConversationTopic("missing_id").id).toBe(DEFAULT_FREE_TALK_TOPIC.id);

    const snapshot = sessionRecordToConversationSnapshot({
      sessionId: "s1",
      topicId: custom.id,
      personaId: "native_friend",
      messages: [],
      evaluationMetrics: { customTopic: custom, completedGoalIds: [] },
    });
    expect(snapshot.topicId).toBe(custom.id);
    expect(snapshot.customTopic?.name).toBe("Thuê nhà");
  });

  describe("POST /api/ai/chat topic init & always-fresh suggestions", () => {
    beforeEach(() => {
      mockAiGuard.geminiKey = null;
    });

    it("generates tailored welcome, 3 context words, and 2 opener phrases on conversation_init", async () => {
      const customTopic = createCustomTopic("Đặt lịch khám răng", "Intermediate");
      const req = new Request("http://localhost:3000/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "conversation_init",
          topicId: customTopic.id,
          topicName: customTopic.name,
          topicDescription: customTopic.description,
          topicGoals: customTopic.goals,
          userLevel: "Intermediate",
          personaName: "Alex",
        }),
      });

      const res = await postAiChat(req);
      expect(res.status).toBe(200);
      const data = await res.json();

      expect(typeof data.reply).toBe("string");
      expect(data.reply.length).toBeGreaterThan(10);
      expect(data.suggestedWords).toHaveLength(3);
      expect(data.suggestedPhrases).toHaveLength(2);
      // Must NOT fall back to Restaurant 'beverage'
      expect(data.suggestedWords.some((w: { word: string }) => w.word === "beverage")).toBe(false);
    });

    it("always generates 3 context words and 2 phrases on free_talk user turns without at1 fallback", async () => {
      const req = new Request("http://localhost:3000/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "conversation",
          topicId: "free_talk",
          topicName: DEFAULT_FREE_TALK_TOPIC.name,
          userLevel: "Intermediate",
          messages: [
            { role: "ai", text: DEFAULT_FREE_TALK_TOPIC.welcomeMessage.text },
            { role: "user", text: "I want to talk about my upcoming travel trip to Japan." },
          ],
        }),
      });

      const res = await postAiChat(req);
      expect(res.status).toBe(200);
      const data = await res.json();

      expect(data.suggestedWords).toHaveLength(3);
      expect(data.suggestedPhrases).toHaveLength(2);
      expect(data.suggestedWords.some((w: { word: string }) => w.word === "beverage")).toBe(false);
    });

    it("always generates 3 words and 2 phrases on chosen topic turns too", async () => {
      const req = new Request("http://localhost:3000/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "conversation",
          topicId: "at2",
          topicName: "Phỏng vấn xin việc",
          userLevel: "Intermediate",
          messages: [
            { role: "ai", text: "Tell me about your background." },
            { role: "user", text: "I have three years of frontend engineering experience." },
          ],
        }),
      });

      const res = await postAiChat(req);
      expect(res.status).toBe(200);
      const data = await res.json();

      expect(data.suggestedWords).toHaveLength(3);
      expect(data.suggestedPhrases).toHaveLength(2);
      expect(data.suggestedWords.some((w: { word: string }) => w.word === "beverage")).toBe(false);
    });

    it("rotates turn suggestions per sentence and omits unrelated betterPhrasing on clean user messages", async () => {
      const turn1Res = await postAiChat(
        new Request("http://localhost:3000/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "conversation",
            topicId: "free_talk",
            topicName: DEFAULT_FREE_TALK_TOPIC.name,
            userLevel: "Intermediate",
            previousWords: ["hobby", "routine", "experience"],
            messages: [
              { role: "ai", text: DEFAULT_FREE_TALK_TOPIC.welcomeMessage.text },
              { role: "user", text: "I went to a jazz live concert last weekend and it was awesome!" },
            ],
          }),
        })
      );
      const turn1 = await turn1Res.json();
      expect(turn1.betterPhrasing).toBeUndefined();
      expect(turn1.sentenceAnalysis).toBeDefined();
      expect(turn1.sentenceAnalysis.quality).toBe("natural");
      expect(turn1.sentenceAnalysis.focusTopic).toMatch(/âm nhạc/i);
      expect(turn1.sentenceAnalysis.feedback.length).toBeGreaterThan(5);
      expect(turn1.suggestedWords).toHaveLength(3);
      expect(turn1.suggestedPhrases).toHaveLength(2);

      // Next sentence shifts topic inside the same chat -> updates suggestions without repeating prior words or reply
      const turn2Res = await postAiChat(
        new Request("http://localhost:3000/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "conversation",
            topicId: "free_talk",
            topicName: DEFAULT_FREE_TALK_TOPIC.name,
            userLevel: "Intermediate",
            previousWords: turn1.suggestedWords.map((w: { word: string }) => w.word),
            messages: [
              { role: "ai", text: DEFAULT_FREE_TALK_TOPIC.welcomeMessage.text },
              { role: "user", text: "I went to a jazz live concert last weekend and it was awesome!" },
              { role: "ai", text: turn1.reply },
              { role: "user", text: "What about you? Do you usually play any sports after work?" },
            ],
          }),
        })
      );
      const turn2 = await turn2Res.json();
      expect(turn2.reply).not.toBe(turn1.reply);
      expect(turn2.sentenceAnalysis.quality).toBe("natural");
      expect(turn2.sentenceAnalysis.focusTopic).toMatch(/hỏi/i);
      expect(turn2.suggestedWords).toHaveLength(3);
      const turn1Words = new Set(turn1.suggestedWords.map((w: { word: string }) => w.word));
      expect(turn2.suggestedWords.every((w: { word: string }) => !turn1Words.has(w.word))).toBe(true);

      // Sentence with a grammar mistake returns has_error + corrected phrasing
      const errRes = await postAiChat(
        new Request("http://localhost:3000/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "conversation",
            topicId: "free_talk",
            topicName: DEFAULT_FREE_TALK_TOPIC.name,
            userLevel: "Beginner",
            messages: [
              { role: "ai", text: DEFAULT_FREE_TALK_TOPIC.welcomeMessage.text },
              { role: "user", text: "I go to Hanoi yesterday with my friend." },
            ],
          }),
        })
      );
      const errData = await errRes.json();
      expect(errData.sentenceAnalysis.quality).toBe("has_error");
      expect(errData.grammarCorrection?.hasError).toBe(true);
      expect(errData.grammarCorrection?.corrected).toContain("went");
    });

    it("rewrites betterPhrasing in learner's 1st-person POV (never a conversational reply) and classifies minor vs major issues cleanly", async () => {
      const majorRes = await postAiChat(
        new Request("http://localhost:3000/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "conversation",
            topicId: "free_talk",
            topicName: DEFAULT_FREE_TALK_TOPIC.name,
            userLevel: "Intermediate",
            messages: [
              { role: "ai", text: DEFAULT_FREE_TALK_TOPIC.welcomeMessage.text },
              {
                role: "user",
                text: "Yes, I feel very tired, I feel very sleepy in the class next morning",
              },
            ],
          }),
        })
      );
      expect(majorRes.status).toBe(200);
      const majorData = await majorRes.json();
      expect(majorData.sentenceAnalysis.quality).toBe("has_error");
      expect(majorData.grammarCorrection?.hasError).toBe(true);
      expect(majorData.grammarCorrection?.corrected).toContain("in class the next morning");
      expect(majorData.betterPhrasing).toBeTruthy();
      expect(majorData.betterPhrasing).toMatch(/\bI\b/);
      expect(majorData.betterPhrasing).not.toMatch(/\byou're\b|\byour\b/i);

      const minorRes = await postAiChat(
        new Request("http://localhost:3000/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "conversation",
            topicId: "free_talk",
            topicName: DEFAULT_FREE_TALK_TOPIC.name,
            userLevel: "Intermediate",
            messages: [
              { role: "ai", text: DEFAULT_FREE_TALK_TOPIC.welcomeMessage.text },
              {
                role: "user",
                text: "i always sleep early but sometime to finish the homework I must stay up late.",
              },
            ],
          }),
        })
      );
      expect(minorRes.status).toBe(200);
      const minorData = await minorRes.json();
      expect(minorData.sentenceAnalysis.quality).toBe("minor_issue");
      expect(minorData.grammarCorrection?.hasError).toBe(false);
      expect(minorData.grammarCorrection?.corrected).toContain("sometimes");
      expect(minorData.betterPhrasing).toMatch(/\bI\b/);
      expect(minorData.betterPhrasing).not.toMatch(/\byou're\b|\byour\b/i);
    });
  });
});
