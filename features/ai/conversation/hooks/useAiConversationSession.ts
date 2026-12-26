"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { afterAbove } from "@/shared/lib/topDown";
import { useAiSessionStore, getInitialConversationSessionProbe } from "@/stores/aiSessionStore";
import { useStudyTimeTracker } from "@/shared/hooks/useStudyTimeTracker";
import { DEFAULT_FREE_TALK_TOPIC } from "../data/aiTopics";
import { normalizeConversationPersonaId } from "../data/aiPersonas";
import {
  CONV_RESULT_KEY_PREFIX,
  fetchConversationHistorySessions,
} from "../utils/evaluation";
import type { ConversationDifficulty, Message, PastSession, Topic } from "../types";

import {
  getScopedStorageKey,
  resolveActiveStorageUserId,
} from "@/shared/utils/storageKeys";

function buildFreshSessionId(): string {
  return `ai_conv_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
}

export function useAiConversationSession() {
  // Deterministic SSR-safe defaults; client preferences & cached session hydrate on mount cleanly
  const [selectedTopicId, setSelectedTopicId] = useState<string>(DEFAULT_FREE_TALK_TOPIC.id);
  const [customTopic, setCustomTopic] = useState<Topic | null>(null);
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>("native_friend");
  const [speechSpeed, setSpeechSpeed] = useState<number>(1.0);
  const [selectedDifficulty, setSelectedDifficulty] = useState<
    "Beginner" | "Intermediate" | "Advanced" | null
  >(null);
  const [sessionId, setSessionId] = useState<string>("ai_conv_init");
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isSessionCompleted, setIsSessionCompleted] = useState(false);

  // History drawer state
  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState(false);
  const [pastSessions, setPastSessions] = useState<PastSession[]>([]);
  const [selectedPastSession, setSelectedPastSession] = useState<PastSession | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // Refs to avoid stale closures in syncActiveSessionToDb
  const hasHydratedPrefsRef = useRef(false);
  const sessionIdRef = useRef(sessionId);
  const elapsedTimeRef = useRef(0);
  const selectedTopicIdRef = useRef(selectedTopicId);
  const customTopicRef = useRef(customTopic);
  const selectedPersonaIdRef = useRef(selectedPersonaId);
  const selectedDifficultyRef = useRef<ConversationDifficulty | null>(selectedDifficulty);
  const speechSpeedRef = useRef(speechSpeed);
  const hasUserInteractedRef = useRef(false);
  const pendingDbSyncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingDbPayloadRef = useRef<Record<string, unknown> | null>(null);
  const activeSessionPromiseRef = useRef<Promise<unknown>>(Promise.resolve());

  const setActiveSessionHydrationPromise = useCallback((promise: Promise<unknown>) => {
    activeSessionPromiseRef.current = promise;
  }, []);

  // Hydrate stored preferences & cached active session after SSR mount (0 hydration mismatch)
  /* eslint-disable react-hooks/set-state-in-effect -- Client-only localStorage/store hydration after mount */
  useEffect(() => {
    const probe = getInitialConversationSessionProbe();

    if (probe?.selectedTopicId) setSelectedTopicId(probe.selectedTopicId);
    if (probe?.customTopic) setCustomTopic(probe.customTopic);

    const activeUid = resolveActiveStorageUserId();
    if (probe?.selectedPersonaId) {
      setSelectedPersonaId(normalizeConversationPersonaId(probe.selectedPersonaId));
    } else {
      try {
        const saved =
          localStorage.getItem(getScopedStorageKey("xp_voca_ai_conversation_persona", activeUid)) ||
          (activeUid === "local_user"
            ? localStorage.getItem("xp_voca_ai_conversation_persona") ||
              localStorage.getItem("xp_voca_ai_tutor_persona")
            : null);
        if (saved) setSelectedPersonaId(normalizeConversationPersonaId(saved));
      } catch {}
    }

    if (typeof probe?.speechSpeed === "number") {
      setSpeechSpeed(probe.speechSpeed);
    } else {
      try {
        const saved =
          localStorage.getItem(getScopedStorageKey("xp_voca_ai_conversation_speed", activeUid)) ||
          (activeUid === "local_user"
            ? localStorage.getItem("xp_voca_ai_conversation_speed") ||
              localStorage.getItem("xp_voca_ai_tutor_speed")
            : null);
        const parsed = saved ? parseFloat(saved) : NaN;
        if (!isNaN(parsed) && parsed >= 0.5 && parsed <= 2.0) {
          setSpeechSpeed(parsed);
        }
      } catch {}
    }

    if (probe?.selectedDifficulty) {
      setSelectedDifficulty(probe.selectedDifficulty);
    } else {
      try {
        const savedDiff = localStorage.getItem(
          getScopedStorageKey("xp_voca_ai_conversation_difficulty", activeUid)
        );
        if (
          savedDiff === "Beginner" ||
          savedDiff === "Intermediate" ||
          savedDiff === "Advanced"
        ) {
          setSelectedDifficulty(savedDiff);
        }
      } catch {}
    }
    setSessionId(probe?.sessionId || buildFreshSessionId());
    if (typeof probe?.elapsedTime === "number") setElapsedTime(probe.elapsedTime);
    if (typeof probe?.isSessionCompleted === "boolean") {
      setIsSessionCompleted(probe.isSessionCompleted);
    }

    hasHydratedPrefsRef.current = true;
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    sessionIdRef.current = sessionId;
  }, [sessionId]);
  useEffect(() => {
    elapsedTimeRef.current = elapsedTime;
  }, [elapsedTime]);
  useEffect(() => {
    selectedTopicIdRef.current = selectedTopicId;
  }, [selectedTopicId]);
  useEffect(() => {
    customTopicRef.current = customTopic;
  }, [customTopic]);
  useEffect(() => {
    selectedPersonaIdRef.current = selectedPersonaId;
    if (!hasHydratedPrefsRef.current) return;
    try {
      localStorage.setItem(getScopedStorageKey("xp_voca_ai_conversation_persona"), selectedPersonaId);
    } catch {}
  }, [selectedPersonaId]);
  useEffect(() => {
    speechSpeedRef.current = speechSpeed;
    if (!hasHydratedPrefsRef.current) return;
    try {
      localStorage.setItem(getScopedStorageKey("xp_voca_ai_conversation_speed"), String(speechSpeed));
    } catch {}
  }, [speechSpeed]);
  useEffect(() => {
    selectedDifficultyRef.current = selectedDifficulty;
    if (!hasHydratedPrefsRef.current || !selectedDifficulty) return;
    try {
      localStorage.setItem(
        getScopedStorageKey("xp_voca_ai_conversation_difficulty"),
        selectedDifficulty
      );
    } catch {}
  }, [selectedDifficulty]);

  // Track active study time as speaking skill (sole timer; idle-aware via useStudyTimeTracker)
  useStudyTimeTracker("speaking", {
    activeCondition: !isSessionCompleted,
  });

  // Lightweight UI timer for elapsed seconds readout only (never double-credits study minutes)
  useEffect(() => {
    if (isSessionCompleted) return;

    const timer = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [isSessionCompleted]);

  // Sync session state to useAiSessionStore
  useEffect(() => {
    useAiSessionStore.getState().setConversationSession({
      sessionId,
      selectedTopicId,
      customTopic,
      selectedPersonaId,
      selectedDifficulty,
      speechSpeed,
      elapsedTime,
      isSessionCompleted,
    });
  }, [sessionId, selectedTopicId, customTopic, selectedPersonaId, selectedDifficulty, speechSpeed, elapsedTime, isSessionCompleted]);

  const flushPendingSessionSync = useCallback((useKeepalive = false) => {
    if (pendingDbSyncTimerRef.current) {
      clearTimeout(pendingDbSyncTimerRef.current);
      pendingDbSyncTimerRef.current = null;
    }
    const payload = pendingDbPayloadRef.current;
    if (!payload) return;
    pendingDbPayloadRef.current = null;
    fetch("/api/ai/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: useKeepalive,
      body: JSON.stringify(payload),
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const handlePageHide = () => flushPendingSessionSync(true);
    window.addEventListener("pagehide", handlePageHide);
    return () => {
      window.removeEventListener("pagehide", handlePageHide);
      flushPendingSessionSync(true);
    };
  }, [flushPendingSessionSync]);

  // Helper to sync in-progress session to LocalStorage immediately & DB cleanly (debounced + keepalive)
  const syncActiveSessionToDb = useCallback(
    (newMessages: Message[], newElapsed?: number) => {
      const elapsed = newElapsed ?? elapsedTimeRef.current;
      let sid = sessionIdRef.current;
      if (!sid || sid === "ai_conv_init") {
        sid = buildFreshSessionId();
        sessionIdRef.current = sid;
        setSessionId(sid);
      }
      const topicId = selectedTopicIdRef.current;
      const activeCustomTopic = customTopicRef.current;
      const personaId = selectedPersonaIdRef.current;
      const currentSpeed = speechSpeedRef.current;
      const activeDifficulty = selectedDifficultyRef.current;

      // Realtime RAM store sync
      useAiSessionStore.getState().setConversationSession({
        sessionId: sid,
        selectedTopicId: topicId,
        customTopic: activeCustomTopic,
        selectedPersonaId: personaId,
        selectedDifficulty: activeDifficulty,
        speechSpeed: currentSpeed,
        messages: newMessages,
        elapsedTime: elapsed,
      });

      const uid = resolveActiveStorageUserId();
      try {
        localStorage.setItem(
          getScopedStorageKey("xp_active_conv_session", uid),
          JSON.stringify({
            sessionId: sid,
            userId: uid,
            topicId,
            customTopic: activeCustomTopic,
            personaId,
            selectedDifficulty: activeDifficulty,
            speechSpeed: currentSpeed,
            messages: newMessages,
            elapsedTime: elapsed,
            savedAt: Date.now(),
          })
        );
      } catch {}

      pendingDbPayloadRef.current = {
        sessionId: sid,
        mode: "conversation",
        topicId,
        personaId,
        difficulty: activeDifficulty || undefined,
        evaluationMetrics: {
          speechSpeed: currentSpeed,
          ...(activeDifficulty ? { difficulty: activeDifficulty } : {}),
          ...(activeCustomTopic && activeCustomTopic.id === topicId
            ? { customTopic: activeCustomTopic }
            : {}),
        },
        messages: newMessages,
        timeSpentSeconds: elapsed,
        status: "IN_PROGRESS",
      };

      if (pendingDbSyncTimerRef.current) {
        clearTimeout(pendingDbSyncTimerRef.current);
      }
      pendingDbSyncTimerRef.current = setTimeout(() => {
        flushPendingSessionSync(false);
      }, 280);
    },
    [flushPendingSessionSync]
  );

  // Fetch past conversation history strictly after active session hydration settles (`afterAbove`)
  const fetchSessionHistory = useCallback(async () => {
    setIsLoadingHistory(true);
    try {
      const list = await afterAbove(activeSessionPromiseRef.current, () =>
        fetchConversationHistorySessions()
      );
      setPastSessions(list);
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  const handleDeletePastSession = useCallback(async (targetSessionId: string): Promise<boolean> => {
    const cleanId = String(targetSessionId || "").trim();
    if (!cleanId) return false;
    try {
      const res = await fetch(`/api/ai/sessions?sessionId=${encodeURIComponent(cleanId)}`, {
        method: "DELETE",
      });
      if (!res.ok) return false;
    } catch {
      return false;
    }

    try {
      const uid = resolveActiveStorageUserId();
      localStorage.removeItem(getScopedStorageKey(`${CONV_RESULT_KEY_PREFIX}${cleanId}`, uid));
      localStorage.removeItem(`${CONV_RESULT_KEY_PREFIX}${cleanId}`);
    } catch {}

    setPastSessions((prev) => prev.filter((s) => s.sessionId !== cleanId));
    setSelectedPastSession((prev) => (prev?.sessionId === cleanId ? null : prev));
    return true;
  }, []);

  const handleOpenHistoryDrawer = useCallback(() => {
    setIsHistoryDrawerOpen(true);
    fetchSessionHistory();
  }, [fetchSessionHistory]);

  const markUserInteracted = useCallback(() => {
    hasUserInteractedRef.current = true;
  }, []);

  const resetSession = useCallback(() => {
    if (pendingDbSyncTimerRef.current) {
      clearTimeout(pendingDbSyncTimerRef.current);
      pendingDbSyncTimerRef.current = null;
    }
    pendingDbPayloadRef.current = null;
    const newSid = `ai_conv_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    useAiSessionStore.getState().resetConversationSession();
    setSessionId(newSid);
    setElapsedTime(0);
    setIsSessionCompleted(false);
    hasUserInteractedRef.current = false;
    try {
      localStorage.removeItem(getScopedStorageKey("xp_active_conv_session"));
    } catch {}
    return newSid;
  }, []);

  return {
    selectedTopicId,
    setSelectedTopicId,
    customTopic,
    setCustomTopic,
    selectedPersonaId,
    setSelectedPersonaId,
    speechSpeed,
    setSpeechSpeed,
    selectedDifficulty,
    setSelectedDifficulty,
    sessionId,
    setSessionId,
    elapsedTime,
    setElapsedTime,
    isSessionCompleted,
    setIsSessionCompleted,
    isHistoryDrawerOpen,
    setIsHistoryDrawerOpen,
    pastSessions,
    selectedPastSession,
    setSelectedPastSession,
    isLoadingHistory,
    fetchSessionHistory,
    handleOpenHistoryDrawer,
    handleDeletePastSession,
    syncActiveSessionToDb,
    setActiveSessionHydrationPromise,
    markUserInteracted,
    hasUserInteractedRef,
    resetSession,
  };
}
