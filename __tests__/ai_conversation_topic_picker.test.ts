import { describe, it, expect } from "vitest";
import {
  aiTopics,
  createCustomTopic,
  getConversationTopic,
  getCustomTopicIdeas,
  getTopicSuggestions,
  normalizeSearchText,
  sessionRecordToConversationSnapshot,
} from "@/features/ai/conversation";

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

  it("resolves custom topics for results & history, falling back to presets", () => {
    const custom = createCustomTopic("Thuê nhà");
    expect(getConversationTopic(custom.id, custom).name).toBe("Thuê nhà");
    expect(getConversationTopic("at2").id).toBe("at2");
    expect(getConversationTopic("missing_id").id).toBe(aiTopics[0].id);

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
});
