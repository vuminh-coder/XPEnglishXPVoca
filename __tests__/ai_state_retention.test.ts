import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  useAiSessionStore,
  getInitialTutorSessionProbe,
  getInitialConversationSessionProbe,
} from "../stores/aiSessionStore";
import { getTutorPersona } from "../features/ai-tutor/data/personas";
import {
  evaluateTutorSession,
  extractGrammarCorrections,
  loadTutorResultSnapshot,
  saveTutorResultSnapshot,
  sessionRecordToSnapshot,
} from "../features/ai-tutor/utils/evaluation";
import { aiTopics } from "../features/ai/conversation/data/aiTopics";
import {
  evaluateConversationSession,
  loadConversationResultSnapshot,
  saveConversationResultSnapshot,
  sessionRecordToConversationSnapshot,
} from "../features/ai/conversation/utils/evaluation";

describe("AI State Retention & Frame-0 Probe (Page 8: /ai/tutor & /ai/conversation)", () => {
  let storeMap: Record<string, string> = {};

  const localStorageMock = {
    getItem: (key: string) => storeMap[key] || null,
    setItem: (key: string, value: string) => {
      storeMap[key] = String(value);
    },
    removeItem: (key: string) => {
      delete storeMap[key];
    },
    clear: () => {
      storeMap = {};
    },
  };

  beforeEach(() => {
    storeMap = {};
    (globalThis as any).window = globalThis;
    (globalThis as any).localStorage = localStorageMock;

    // Reset Zustand store
    useAiSessionStore.setState({
      tutorSession: null,
      conversationSession: null,
    });
  });

  afterEach(() => {
    storeMap = {};
  });

  describe("1. useAiSessionStore Core Behavior", () => {
    it("should initialize with null sessions", () => {
      const state = useAiSessionStore.getState();
      expect(state.tutorSession).toBeNull();
      expect(state.conversationSession).toBeNull();
    });

    it("should set and update tutor session state accurately", () => {
      useAiSessionStore.getState().setTutorSession({
        sessionId: "tutor_test_1",
        personaId: "alex",
        speechSpeed: 1.25,
        soundEnabled: false,
        messages: [
          { id: "m1", role: "ai", text: "Hello there!" },
          { id: "m2", role: "user", text: "Hi Alex, let us practice business pitch." },
        ],
        elapsedTime: 45,
      });

      const session = useAiSessionStore.getState().tutorSession;
      expect(session).not.toBeNull();
      expect(session?.sessionId).toBe("tutor_test_1");
      expect(session?.personaId).toBe("alex");
      expect(session?.speechSpeed).toBe(1.25);
      expect(session?.soundEnabled).toBe(false);
      expect(session?.messages).toHaveLength(2);
      expect(session?.elapsedTime).toBe(45);
    });

    it("should reset tutor session correctly", () => {
      useAiSessionStore.getState().setTutorSession({
        sessionId: "tutor_test_to_reset",
        personaId: "chloe",
      });
      expect(useAiSessionStore.getState().tutorSession).not.toBeNull();

      useAiSessionStore.getState().resetTutorSession();
      expect(useAiSessionStore.getState().tutorSession).toBeNull();
    });

    it("should set and update conversation session state accurately", () => {
      useAiSessionStore.getState().setConversationSession({
        sessionId: "conv_test_1",
        selectedTopicId: "at3",
        selectedPersonaId: "ielts_examiner",
        selectedDifficulty: "Advanced",
        soundEnabled: true,
        messages: [
          { id: "cm1", role: "ai", text: "Tell me about your hometown." },
          { id: "cm2", role: "user", text: "I was born in a vibrant coastal city." },
        ],
        elapsedTime: 120,
      });

      const session = useAiSessionStore.getState().conversationSession;
      expect(session).not.toBeNull();
      expect(session?.sessionId).toBe("conv_test_1");
      expect(session?.selectedTopicId).toBe("at3");
      expect(session?.selectedPersonaId).toBe("ielts_examiner");
      expect(session?.selectedDifficulty).toBe("Advanced");
      expect(session?.messages).toHaveLength(2);
      expect(session?.elapsedTime).toBe(120);
    });

    it("should reset conversation session correctly", () => {
      useAiSessionStore.getState().setConversationSession({
        sessionId: "conv_test_to_reset",
        selectedTopicId: "at2",
      });
      expect(useAiSessionStore.getState().conversationSession).not.toBeNull();

      useAiSessionStore.getState().resetConversationSession();
      expect(useAiSessionStore.getState().conversationSession).toBeNull();
    });

    it("should default conversation session to free_talk topic and speechSpeed 1.0", () => {
      useAiSessionStore.getState().setConversationSession({
        sessionId: "conv_default_probe",
      });
      const session = useAiSessionStore.getState().conversationSession;
      expect(session?.selectedTopicId).toBe("free_talk");
      expect(session?.selectedPersonaId).toBe("native_friend");
      expect(session?.speechSpeed).toBe(1.0);
    });
  });

  describe("2. Frame-0 Probes (Instant 0ms Render)", () => {
    it("getInitialTutorSessionProbe should return RAM session immediately when available", () => {
      useAiSessionStore.getState().setTutorSession({
        sessionId: "probe_ram_session",
        personaId: "emma",
        messages: [{ id: "1", role: "ai", text: "Welcome back!" }],
        elapsedTime: 30,
      });

      const probeResult = getInitialTutorSessionProbe();
      expect(probeResult).not.toBeNull();
      expect(probeResult?.sessionId).toBe("probe_ram_session");
      expect(probeResult?.personaId).toBe("emma");
      expect(probeResult?.elapsedTime).toBe(30);
    });

    it("getInitialTutorSessionProbe should fallback to localStorage probe and hydrate RAM on Frame 0", () => {
      useAiSessionStore.setState({ tutorSession: null });

      const mockSavedSession = {
        sessionId: "local_storage_tutor_session",
        personaId: "alex",
        speechSpeed: 1.1,
        soundEnabled: true,
        messages: [
          { id: "1", role: "ai", text: "Previous chat" },
          { id: "2", role: "user", text: "Previous answer" },
        ],
        elapsedTime: 65,
        savedAt: Date.now(),
      };
      localStorageMock.setItem("xp_active_tutor_session", JSON.stringify(mockSavedSession));

      const probeResult = getInitialTutorSessionProbe();
      expect(probeResult).not.toBeNull();
      expect(probeResult?.sessionId).toBe("local_storage_tutor_session");
      expect(probeResult?.personaId).toBe("alex");
      expect(probeResult?.elapsedTime).toBe(65);

      // Verify RAM store is also hydrated
      expect(useAiSessionStore.getState().tutorSession?.sessionId).toBe("local_storage_tutor_session");
    });

    it("getInitialConversationSessionProbe should return RAM session immediately when available", () => {
      useAiSessionStore.getState().setConversationSession({
        sessionId: "probe_conv_ram",
        selectedTopicId: "at4",
        selectedPersonaId: "traveler",
        messages: [{ id: "1", role: "ai", text: "At airport" }],
        elapsedTime: 80,
      });

      const probeResult = getInitialConversationSessionProbe();
      expect(probeResult).not.toBeNull();
      expect(probeResult?.sessionId).toBe("probe_conv_ram");
      expect(probeResult?.selectedTopicId).toBe("at4");
      expect(probeResult?.selectedPersonaId).toBe("traveler");
      expect(probeResult?.elapsedTime).toBe(80);
    });

    it("getInitialConversationSessionProbe should fallback to localStorage probe and hydrate RAM on Frame 0", () => {
      useAiSessionStore.setState({ conversationSession: null });

      const mockSavedConv = {
        sessionId: "local_storage_conv_session",
        topicId: "at5",
        personaId: "interviewer",
        selectedDifficulty: "Intermediate",
        soundEnabled: true,
        messages: [
          { id: "c1", role: "ai", text: "Welcome to the interview." },
          { id: "c2", role: "user", text: "Thank you, glad to be here." },
        ],
        elapsedTime: 150,
        savedAt: Date.now(),
      };
      localStorageMock.setItem("xp_active_conv_session", JSON.stringify(mockSavedConv));

      const probeResult = getInitialConversationSessionProbe();
      expect(probeResult).not.toBeNull();
      expect(probeResult?.sessionId).toBe("local_storage_conv_session");
      expect(probeResult?.selectedTopicId).toBe("at5");
      expect(probeResult?.selectedPersonaId).toBe("interviewer");
      expect(probeResult?.elapsedTime).toBe(150);

      // Verify RAM store is also hydrated
      expect(useAiSessionStore.getState().conversationSession?.selectedTopicId).toBe("at5");
    });
  });

  describe("3. AI Tutor Result Evaluation & Snapshot Routing", () => {
    it("should compute scorecard metrics, grade, and coach feedback accurately", () => {
      const msgs = [
        { id: "m1", role: "ai" as const, text: "Hello!" },
        {
          id: "m2",
          role: "user" as const,
          text: "I like read books every evening.",
          pronunciationScore: 95,
          grammarCorrection: {
            hasError: true,
            original: "I like read books",
            corrected: "I like reading books",
            explanation: "Use V-ing after like.",
          },
        },
      ];

      const evaluation = evaluateTutorSession(msgs, "chloe");
      expect(evaluation.pronunciationScore).toBe(95);
      expect(evaluation.grammarScore).toBe(85);
      expect(evaluation.overallScore).toBe(89);
      expect(evaluation.grade).toBe("A");
      expect(evaluation.xpAward).toBe(35);
      expect(evaluation.coachFeedback).toContain("Brilliant chat today");
      expect(extractGrammarCorrections(msgs)).toHaveLength(1);

      const eliteEvaluation = evaluateTutorSession(
        [
          { id: "u1", role: "user", text: "First turn", pronunciationScore: 95 },
          { id: "u2", role: "user", text: "Second turn", pronunciationScore: 95 },
          { id: "u3", role: "user", text: "Third turn", pronunciationScore: 95 },
        ],
        "chloe"
      );
      expect(eliteEvaluation.grade).toBe("S");
      expect(eliteEvaluation.xpAward).toBe(45);
    });

    it("should save and load tutor result snapshots by sessionId and latest fallback", () => {
      const evaluation = evaluateTutorSession(
        [{ id: "u1", role: "user", text: "Today was productive.", pronunciationScore: 92 }],
        "emma"
      );

      saveTutorResultSnapshot({
        sessionId: "tutor_result_abc",
        personaId: "emma",
        messages: [{ id: "u1", role: "user", text: "Today was productive.", pronunciationScore: 92 }],
        elapsedTime: 78,
        createdAt: "2026-11-21T01:00:00.000Z",
        evaluation,
      });

      const byId = loadTutorResultSnapshot("tutor_result_abc");
      const latest = loadTutorResultSnapshot(null);

      expect(byId?.sessionId).toBe("tutor_result_abc");
      expect(byId?.personaId).toBe("emma");
      expect(latest?.sessionId).toBe("tutor_result_abc");
      expect(getTutorPersona(byId?.personaId).countryName).toBe("Anh Quốc");
    });

    it("should reconstruct a valid TutorResultSnapshot from a database session record", () => {
      const snap = sessionRecordToSnapshot({
        sessionId: "db_sess_99",
        personaId: "chloe",
        messages: [{ id: "u1", role: "user", text: "I enjoy hiking." }],
        overallScore: 91,
        grade: "S",
        xpEarned: 45,
        timeSpentSeconds: 95,
        evaluationMetrics: {
          pronunciationScore: 96,
          fluencyScore: 88,
          intonationScore: 93,
          grammarScore: 100,
          coachFeedback: "Great job!",
        },
      });

      expect(snap.sessionId).toBe("db_sess_99");
      expect(getTutorPersona(snap.personaId).countryName).toBe("Úc");
      expect(snap.evaluation.overallScore).toBe(91);
      expect(snap.evaluation.grade).toBe("S");
      expect(snap.evaluation.coachFeedback).toBe("Great job!");
    });
  });

  describe("4. AI Conversation Result Evaluation & Snapshot Routing", () => {
    it("should compute CEFR conversation scores, save/load snapshot, and reconstruct DB record", () => {
      const topic = aiTopics[0];
      const goalIds = topic.goals.slice(0, 2).map((g) => g.id);
      const msgs = [
        { id: "m1", role: "ai" as const, text: topic.welcomeMessage.text },
        { id: "m2", role: "user" as const, text: "I would like a table for two please." },
        { id: "m3", role: "user" as const, text: "Can I see the menu and order a coffee?" },
      ];

      const evalRes = evaluateConversationSession({
        messages: msgs,
        topic,
        completedGoalIds: goalIds,
      });

      expect(evalRes.goalsScore).toBe(Math.min(100, Math.round((2 / (topic.goals.length || 3)) * 100)));
      expect(evalRes.grammarScore).toBe(100);
      expect(evalRes.overallScore).toBeGreaterThanOrEqual(70);

      saveConversationResultSnapshot({
        sessionId: "conv_snap_1",
        topicId: topic.id,
        personaId: "native_friend",
        difficulty: "Intermediate",
        messages: msgs,
        completedGoalIds: goalIds,
        elapsedTime: 45,
        createdAt: "2026-11-21T02:00:00.000Z",
        evaluation: evalRes,
      });

      expect(loadConversationResultSnapshot("conv_snap_1")?.sessionId).toBe("conv_snap_1");
      expect(loadConversationResultSnapshot(null)?.difficulty).toBe("Intermediate");

      const restored = sessionRecordToConversationSnapshot({
        sessionId: "conv_db_1",
        topicId: topic.id,
        personaId: "strict_interviewer",
        messages: msgs,
        overallScore: 92,
        grade: "S",
        xpEarned: 45,
        timeSpentSeconds: 60,
        evaluationMetrics: {
          goalsScore: 100,
          grammarScore: 100,
          interactionScore: 80,
          vocabScore: 80,
          completedGoalIds: goalIds,
          difficulty: "Advanced",
        },
      });

      expect(restored.personaId).toBe("strict_interviewer");
      expect(restored.difficulty).toBe("Advanced");
      expect(restored.completedGoalIds).toEqual(goalIds);
      expect(restored.evaluation.grade).toBe("S");
    });

    it("should migrate legacy xp_tutor_result_* snapshot seamlessly in loadConversationResultSnapshot", () => {
      localStorageMock.setItem(
        "xp_tutor_result_legacy_tutor_1",
        JSON.stringify({
          sessionId: "legacy_tutor_1",
          personaId: "emma",
          speechSpeed: 1.25,
          messages: [
            { id: "m1", role: "ai", text: "Hello from legacy tutor!" },
            { id: "m2", role: "user", text: "Hi Emma, I want to practice fluency." },
          ],
          elapsedTime: 90,
          createdAt: "2026-11-21T01:00:00.000Z",
          evaluation: {
            overallScore: 88,
            grade: "A",
            pronunciationScore: 90,
            fluencyScore: 86,
            intonationScore: 89,
            grammarScore: 100,
            xpAward: 45,
            userTurnsCount: 1,
            corrections: [],
            coachFeedback: "Smooth delivery!",
          },
        })
      );

      const migrated = loadConversationResultSnapshot("legacy_tutor_1");
      expect(migrated).not.toBeNull();
      expect(migrated?.sessionId).toBe("legacy_tutor_1");
      expect(migrated?.topicId).toBe("free_talk");
      expect(migrated?.personaId).toBe("emma");
      expect(migrated?.speechSpeed).toBe(1.25);
      expect(migrated?.evaluation.overallScore).toBe(88);
    });
  });
});
