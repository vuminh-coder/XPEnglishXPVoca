"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useUserStore } from "@/stores/userStore";
import { useAiSessionStore, getInitialConversationSessionProbe } from "@/stores/aiSessionStore";
import { useStudyTimeTracker } from "@/shared/hooks/useStudyTimeTracker";
import { DEFAULT_FREE_TALK_TOPIC } from "../data/aiTopics";
import { normalizeConversationPersonaId } from "../data/aiPersonas";
import { fetchConversationHistorySessions } from "../utils/evaluation";
import type { Message, PastSession, Topic } from "../types";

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
  const speechSpeedRef = useRef(speechSpeed);
  const hasUserInteractedRef = useRef(false);
  const activeTimeRef = useRef(0);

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

    if (probe?.selectedDifficulty) setSelectedDifficulty(probe.selectedDifficulty);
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

  // Track active study time as speaking skill
  useStudyTimeTracker("speaking", {
    activeCondition: !isSessionCompleted,
  });

  // Track study time timer
  useEffect(() => {
    if (isSessionCompleted) return;

    const timer = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
      activeTimeRef.current += 1;
    }, 1000);

    return () => {
      clearInterval(timer);
      if (activeTimeRef.current > 10) {
        const mins = Math.max(1, Math.ceil(activeTimeRef.current / 60));
        useUserStore.getState().addPracticeTime(mins, "speaking");
        activeTimeRef.current = 0;
      }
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

  // Helper to sync in-progress session to DB & LocalStorage immediately
  const syncActiveSessionToDb = useCallback(
    (newMessages: Message[], newElapsed?: number) => {
      const elapsed = newElapsed ?? elapsedTimeRef.current;
      const sid = sessionIdRef.current;
      const topicId = selectedTopicIdRef.current;
      const activeCustomTopic = customTopicRef.current;
      const personaId = selectedPersonaIdRef.current;
      const currentSpeed = speechSpeedRef.current;

      // Realtime RAM store sync
      useAiSessionStore.getState().setConversationSession({
        sessionId: sid,
        selectedTopicId: topicId,
        customTopic: activeCustomTopic,
        selectedPersonaId: personaId,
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
            speechSpeed: currentSpeed,
            messages: newMessages,
            elapsedTime: elapsed,
            savedAt: Date.now(),
          })
        );
      } catch {}

      fetch("/api/ai/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sid,
          mode: "conversation",
          topicId,
          personaId,
          messages: newMessages,
          timeSpentSeconds: elapsed,
          status: "IN_PROGRESS",
        }),
      }).catch(() => {});
    },
    []
  );

  // Fetch past conversation history from API / local fallback
  const fetchSessionHistory = useCallback(async () => {
    setIsLoadingHistory(true);
    try {
      setPastSessions(await fetchConversationHistorySessions());
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  const handleOpenHistoryDrawer = useCallback(() => {
    setIsHistoryDrawerOpen(true);
    fetchSessionHistory();
  }, [fetchSessionHistory]);

  const markUserInteracted = useCallback(() => {
    hasUserInteractedRef.current = true;
  }, []);

  const resetSession = useCallback(() => {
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
    syncActiveSessionToDb,
    markUserInteracted,
    hasUserInteractedRef,
    resetSession,
  };
}
