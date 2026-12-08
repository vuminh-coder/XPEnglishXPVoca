"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { readPersistedSidebarCollapsed, useUiStore } from "@/stores/uiStore";
import { useAiSessionStore, getInitialConversationSessionProbe } from "@/stores/aiSessionStore";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { lookupWordDeep } from "@/features/vocabulary/data/deepDictionary";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { AiSuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { AI_CONVERSATION_TUTOR_BADGE } from "@/shared/constants/aiEngine";
import {
  History,
  CheckCircle2,
  Target,
  Search,
  X,
  SlidersHorizontal,
  Check,
  Bot,
  Briefcase,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import {
  aiTopics,
  DEFAULT_FREE_TALK_TOPIC,
  getConversationTopic,
  Topic,
  Message,
  SuggestedWord,
  WordLookupData,
  AI_PERSONAS,
  DEFAULT_AI_PERSONA,
  AiPersona,
  ConversationDifficulty,
  useAiConversationSpeech,
  useAiConversationSession,
  evaluateConversationSession,
  countSubstantiveConversationTurns,
  deriveCompletedGoalIdsForTopic,
  extractConversationGrammarCorrections,
  saveConversationResultSnapshot,
  createCustomTopic,
  buildAiFixVocabId,
  AI_CONVERSATION_DAILY_QUOTA_TOAST_MESSAGE,
  AI_CONVERSATION_DAILY_QUOTA_TOAST_TITLE,
  AI_CONVERSATION_INSUFFICIENT_XP_MESSAGE,
  AiConversationTopicPicker,
  AiConversationTopBar,
  AiConversationChatStream,
  AiConversationInputDock,
  AiConversationInspectorDock,
  AiConversationHistoryDrawer,
  WordLookupModal,
} from "@/features/ai/conversation";

export default function AiConversationPage() {
  const router = useRouter();
  const { user, awardXp } = useAuthStore();
  const { addToast } = useNotificationStore();
  const { setSidebarCollapsed, setHideBottomNav } = useUiStore();
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isCompactViewportHeight, setIsCompactViewportHeight] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const baselineHeight = window.innerHeight;
    const updateViewportMetrics = () => {
      const mobile = window.innerWidth < 768;
      setIsMobileViewport(mobile);
      if (!mobile) {
        setIsCompactViewportHeight(false);
        return;
      }
      const vvHeight = window.visualViewport?.height ?? window.innerHeight;
      const shrinkRatio = baselineHeight > 0 ? vvHeight / baselineHeight : 1;
      setIsCompactViewportHeight(vvHeight < 520 || shrinkRatio < 0.72);
    };
    updateViewportMetrics();
    window.addEventListener("resize", updateViewportMetrics);
    window.visualViewport?.addEventListener("resize", updateViewportMetrics);
    return () => {
      window.removeEventListener("resize", updateViewportMetrics);
      window.visualViewport?.removeEventListener("resize", updateViewportMetrics);
    };
  }, []);

  const isMobileKeyboardOpen =
    isMobileViewport && (isInputFocused || isCompactViewportHeight);
  const inputBlurTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleInputFocusChange = useCallback((focused: boolean) => {
    if (inputBlurTimerRef.current) {
      clearTimeout(inputBlurTimerRef.current);
      inputBlurTimerRef.current = null;
    }
    if (focused) {
      setIsInputFocused(true);
    } else {
      inputBlurTimerRef.current = setTimeout(() => {
        setIsInputFocused(false);
        inputBlurTimerRef.current = null;
      }, 150);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (inputBlurTimerRef.current) {
        clearTimeout(inputBlurTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setHideBottomNav(isMobileKeyboardOpen);
    return () => setHideBottomNav(false);
  }, [isMobileKeyboardOpen, setHideBottomNav]);

  // Respect explicit user sidebar preference; default collapsed on studio entry when unset.
  useEffect(() => {
    const persisted = readPersistedSidebarCollapsed();
    setSidebarCollapsed(persisted !== null ? persisted : true, false);
    return () => {
      const saved = readPersistedSidebarCollapsed();
      setSidebarCollapsed(saved !== null ? saved : false, false);
    };
  }, [setSidebarCollapsed]);

  // Session & Persistence Hook
  const {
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
    elapsedTime,
    setElapsedTime,
    setIsSessionCompleted,
    isHistoryDrawerOpen,
    setIsHistoryDrawerOpen,
    pastSessions,
    selectedPastSession,
    setSelectedPastSession,
    isLoadingHistory,
    handleOpenHistoryDrawer,
    handleDeletePastSession,
    syncActiveSessionToDb,
    markUserInteracted,
    hasUserInteractedRef,
    resetSession,
  } = useAiConversationSession();

  const currentTopic = useMemo(() => {
    return getConversationTopic(selectedTopicId, customTopic);
  }, [selectedTopicId, customTopic]);

  const currentPersona: AiPersona = useMemo(() => {
    return (
      AI_PERSONAS.find((p) => p.id === selectedPersonaId) || DEFAULT_AI_PERSONA
    );
  }, [selectedPersonaId]);

  const effectiveDifficulty: ConversationDifficulty = useMemo(() => {
    return (selectedDifficulty || currentTopic.level) as ConversationDifficulty;
  }, [selectedDifficulty, currentTopic.level]);

  // Conversation Messages (Deterministic SSR-safe defaults; hydrated on client mount)
  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: `welcome_${DEFAULT_FREE_TALK_TOPIC.id}`,
      role: "ai",
      text: DEFAULT_FREE_TALK_TOPIC.welcomeMessage.text,
      vietnameseTranslation: DEFAULT_FREE_TALK_TOPIC.welcomeMessage.vi,
      suggestedWords: DEFAULT_FREE_TALK_TOPIC.suggestedWords,
      suggestedPhrases: DEFAULT_FREE_TALK_TOPIC.suggestions,
    },
  ]);

  const [inputText, setInputText] = useState("");
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showTranslations, setShowTranslations] = useState<Record<string, boolean>>({});
  const [serverCompletedGoalIds, setServerCompletedGoalIds] = useState<string[]>([]);

  // Active suggestions & dictionary (SSR-safe defaults; updated from store/storage after mount)
  const [currentSuggestions, setCurrentSuggestions] = useState<{
    words: SuggestedWord[];
    phrases: string[];
  }>(() => ({
    words: DEFAULT_FREE_TALK_TOPIC.suggestedWords,
    phrases: DEFAULT_FREE_TALK_TOPIC.suggestions,
  }));

  const [selectedWordData, setSelectedWordData] = useState<WordLookupData | null>(null);
  const [showGoalsModal, setShowGoalsModal] = useState(false);
  const [showTopicModal, setShowTopicModal] = useState(false);
  const [topicModalIncludesTopics, setTopicModalIncludesTopics] = useState(true);
  const [isFinishing, setIsFinishing] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const composerInputRef = useRef<HTMLInputElement>(null);
  const topicInitSeqRef = useRef(0);
  const topicAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      topicAbortRef.current?.abort();
    };
  }, []);

  // Speech & Visualizer Hook
  const {
    isRecording,
    spokenText,
    speechConfidence,
    recordingTime,
    isSpeaking,
    startRecording,
    stopRecordingOnly,
    handleResetSpeech,
    speakText,
  } = useAiConversationSpeech({
    soundEnabled,
    selectedTopicId,
    speechSpeed,
    personaAccent: currentPersona.accent || "en-US",
    speakerIndex: currentPersona.speakerIndex ?? 1,
  });

  // Hydrate cached session/preferences after SSR mount & revalidate from DB cleanly
  useEffect(() => {
    const probe = getInitialConversationSessionProbe();
    if (typeof probe?.soundEnabled === "boolean") {
      setSoundEnabled(probe.soundEnabled);
    }
    if (probe?.messages && probe.messages.length > 0) {
      setMessages(probe.messages as Message[]);
      if (
        probe.currentSuggestions &&
        (probe.currentSuggestions.words?.length || probe.currentSuggestions.phrases?.length)
      ) {
        setCurrentSuggestions(
          probe.currentSuggestions as { words: SuggestedWord[]; phrases: string[] }
        );
      } else {
        const lastAi = [...(probe.messages as Message[])].reverse().find((m) => m.role === "ai");
        if (lastAi?.suggestedWords?.length || lastAi?.suggestedPhrases?.length) {
          setCurrentSuggestions({
            words: lastAi.suggestedWords || [],
            phrases: lastAi.suggestedPhrases || [],
          });
        } else {
          const probeTopic = getConversationTopic(probe.selectedTopicId, probe.customTopic);
          setCurrentSuggestions({
            words: probeTopic.suggestedWords,
            phrases: probeTopic.suggestions,
          });
        }
      }
    } else if (!probe) {
      try {
        const activeUid =
          typeof window !== "undefined"
            ? user?.id?.trim() ||
              window.localStorage?.getItem("xp_voca_active_userId")?.trim() ||
              "local_user"
            : "local_user";
        const localStr = localStorage.getItem(`xp_active_conv_session_${activeUid}`);
        if (localStr) {
          const parsed = JSON.parse(localStr);
          if (parsed.sessionId && Array.isArray(parsed.messages) && parsed.messages.length > 1) {
            setMessages(parsed.messages);
            if (parsed.customTopic && parsed.customTopic.id === parsed.topicId) {
              setCustomTopic(parsed.customTopic);
              setSelectedTopicId(parsed.topicId);
            } else if (
              parsed.topicId === DEFAULT_FREE_TALK_TOPIC.id ||
              (parsed.topicId && aiTopics.some((t) => t.id === parsed.topicId))
            ) {
              setSelectedTopicId(parsed.topicId);
            }
            if (typeof parsed.elapsedTime === "number") {
              setElapsedTime(parsed.elapsedTime);
            }
          }
        }
      } catch {}
    }

    fetch("/api/ai/sessions?mode=conversation&status=active")
      .then((res) => res.json())
      .then((data) => {
        if (hasUserInteractedRef.current) return;
        if (
          data.success &&
          data.activeSession &&
          Array.isArray(data.activeSession.messages) &&
          data.activeSession.messages.length > 1 &&
          data.activeSession.messages.some((m: any) => m.role === "user")
        ) {
          const act = data.activeSession;
          const actMetrics = act.evaluationMetrics || {};
          const currentCount =
            useAiSessionStore.getState().conversationSession?.messages?.length || 0;
          if (act.messages.length > currentCount) {
            setMessages(act.messages);
            if (actMetrics.customTopic && actMetrics.customTopic.id === act.topicId) {
              setCustomTopic(actMetrics.customTopic);
              setSelectedTopicId(act.topicId);
            } else if (
              act.topicId === DEFAULT_FREE_TALK_TOPIC.id ||
              (act.topicId && aiTopics.some((t) => t.id === act.topicId))
            ) {
              setSelectedTopicId(act.topicId);
            }
            if (
              actMetrics.difficulty === "Beginner" ||
              actMetrics.difficulty === "Intermediate" ||
              actMetrics.difficulty === "Advanced"
            ) {
              setSelectedDifficulty(actMetrics.difficulty);
            }
            if (typeof actMetrics.speechSpeed === "number" && actMetrics.speechSpeed >= 0.5 && actMetrics.speechSpeed <= 1.5) {
              setSpeechSpeed(actMetrics.speechSpeed);
            }
            if (typeof act.timeSpentSeconds === "number") {
              setElapsedTime(act.timeSpentSeconds);
            }
            const lastAi = [...act.messages].reverse().find((m: any) => m.role === "ai");
            if (lastAi?.suggestedWords?.length || lastAi?.suggestedPhrases?.length) {
              setCurrentSuggestions({
                words: lastAi.suggestedWords || [],
                phrases: lastAi.suggestedPhrases || [],
              });
            }
            useAiSessionStore.getState().setConversationSession({
              sessionId: act.sessionId,
              selectedTopicId: act.topicId,
              ...(actMetrics.customTopic ? { customTopic: actMetrics.customTopic } : {}),
              ...(actMetrics.difficulty ? { selectedDifficulty: actMetrics.difficulty } : {}),
              ...(typeof actMetrics.speechSpeed === "number" ? { speechSpeed: actMetrics.speechSpeed } : {}),
              messages: act.messages,
              elapsedTime: act.timeSpentSeconds,
            });
          }
        }
      })
      .catch((err) => console.warn("[AiConversation] Active session hydration notice:", err));
  }, [hasUserInteractedRef, setElapsedTime, setSelectedTopicId, setCustomTopic, setSelectedDifficulty, setSpeechSpeed]);

  // Auto scroll chat
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isAiTyping, spokenText]);

  const toggleTranslation = useCallback((msgId: string) => {
    setShowTranslations((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  }, []);

  // 1-Click Interactive Deep Dictionary
  const handleWordClick = useCallback(
    (rawWord: string) => {
      const cleanWord = rawWord.replace(/^[^a-zA-Z]+|[^a-zA-Z']+$/g, "").toLowerCase();
      if (!cleanWord || cleanWord.length < 2) return;

      speakText(cleanWord);
      const deepDef = lookupWordDeep(cleanWord);
      setSelectedWordData({
        word: cleanWord,
        ipa: deepDef.ipa || `/${cleanWord}/`,
        meaning: deepDef.meaning || `Nghĩa Tiếng Việt của từ "${cleanWord}"`,
        example: deepDef.example || `Used naturally in context: "${cleanWord}"`,
      });
    },
    [speakText]
  );

  const handleSaveWordToVocab = useCallback(async () => {
    if (!selectedWordData) return;
    const cleanWord = selectedWordData.word.trim();
    const wordToSave = selectedWordData;
    const isRealUser = Boolean(
      user?.id &&
        user.id !== "local_user" &&
        !user.id.startsWith("local_user") &&
        !user.id.startsWith("guest")
    );

    if (!isRealUser) {
      addToast({
        type: "warning",
        title: "Đăng nhập để lưu vào Sổ tay SM-2",
        message: `Chế độ khách chưa hỗ trợ đồng bộ từ "${cleanWord}" lên tài khoản hoặc cộng XP.`,
      });
      setSelectedWordData(null);
      return;
    }

    const nowIso = new Date().toISOString();
    const nextDayIso = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    try {
      const res = await fetch("/api/user/vocab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vocabId: cleanWord.toLowerCase(),
          word: cleanWord,
          phonetic: wordToSave.ipa,
          definition: wordToSave.example || cleanWord,
          definitionVn: wordToSave.meaning || `Nghĩa Tiếng Việt của từ "${cleanWord}"`,
          pos: "phrase",
          themeId: "t_ai_conversation_saved",
          isFavorite: true,
          proficiency: 0,
          lastPracticed: nowIso,
          nextReview: nextDayIso,
        }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success && !json?.data?.isLocal) {
        useVocabularyStore.getState().recordSavedVocabItem({
          vocabId: json?.data?.vocabId || cleanWord.toLowerCase(),
          word: cleanWord,
          phonetic: wordToSave.ipa,
          definition: wordToSave.example || cleanWord,
          definitionVn: wordToSave.meaning,
          themeId: "t_ai_conversation_saved",
          isFavorite: true,
          proficiency: json?.data?.proficiency ?? 0,
          lastPracticed: json?.data?.lastPracticed || nowIso,
          nextReview: json?.data?.nextReview || nextDayIso,
        });
        addToast({
          type: "success",
          title: "Đã lưu vào Sổ tay từ vựng!",
          message: `Từ "${cleanWord}" đã được thêm vào lịch ôn tập SM-2 ngày mai.`,
        });
      } else if (!res.ok) {
        addToast({
          type: "error",
          title: "Không thể lưu từ vựng",
          message: json?.error || "Vui lòng đăng nhập lại hoặc thử lại sau giây lát.",
        });
      } else {
        addToast({
          type: "warning",
          title: "Chưa đồng bộ được lên máy chủ",
          message: `Hồ sơ chưa sẵn sàng trên DB nên từ "${cleanWord}" chưa được lưu vĩnh viễn.`,
        });
      }
    } catch {
      addToast({
        type: "error",
        title: "Lỗi kết nối khi lưu từ",
        message: "Không thể kết nối tới máy chủ để lưu vào SM-2.",
      });
    }

    setSelectedWordData(null);
  }, [selectedWordData, user?.id, addToast]);

  const handleCyclePersona = useCallback(() => {
    const idx = AI_PERSONAS.findIndex((p) => p.id === currentPersona.id);
    const nextPersona = AI_PERSONAS[(idx + 1) % AI_PERSONAS.length] || AI_PERSONAS[0];
    setSelectedPersonaId(nextPersona.id);
  }, [currentPersona.id, setSelectedPersonaId]);

  const handleCycleDifficulty = useCallback(() => {
    const order: ConversationDifficulty[] = ["Beginner", "Intermediate", "Advanced"];
    const idx = order.indexOf(effectiveDifficulty);
    const nextDiff = order[(idx + 1) % order.length] || "Beginner";
    setSelectedDifficulty(nextDiff);
  }, [effectiveDifficulty, setSelectedDifficulty]);

  const handleSelectTopic = useCallback(
    async (topic: Topic) => {
      const requestSeq = ++topicInitSeqRef.current;
      const isCustom = topic.id.startsWith("custom_");
      const isFreeTalk = topic.id === DEFAULT_FREE_TALK_TOPIC.id;

      if (isRecording) stopRecordingOnly();
      handleResetSpeech();
      setInputText("");
      setShowTranslations({});
      setSelectedWordData(null);
      setServerCompletedGoalIds([]);

      const freshSessionId = resetSession();
      setCustomTopic(isCustom ? topic : null);
      setSelectedTopicId(topic.id);

      // Free Talk default keeps its fixed initial vocabulary & opening phrases untouched
      if (isFreeTalk) {
        setIsAiTyping(false);
        const defaultMessages: Message[] = [
          {
            id: `welcome_${topic.id}_${Date.now()}`,
            role: "ai",
            text: topic.welcomeMessage.text,
            vietnameseTranslation: topic.welcomeMessage.vi,
            suggestedWords: topic.suggestedWords,
            suggestedPhrases: topic.suggestions,
          },
        ];
        const defaultSuggestions = {
          words: topic.suggestedWords,
          phrases: topic.suggestions,
        };
        setMessages(defaultMessages);
        setCurrentSuggestions(defaultSuggestions);
        useAiSessionStore.getState().setConversationSession({
          sessionId: freshSessionId,
          selectedTopicId: topic.id,
          customTopic: null,
          messages: defaultMessages,
          currentSuggestions: defaultSuggestions,
          elapsedTime: 0,
          isSessionCompleted: false,
        });
        addToast({
          type: "info",
          title: "Đã chuyển sang Trò chuyện tự do ✨",
          message: "Nói về bất kỳ chủ đề nào bạn thích!",
        });
        return;
      }

      // Specific topic selected: show immediate starter (avoid blank flash) while aborting stale in-flight fetches (AC-S9 + AC-UX-08)
      topicAbortRef.current?.abort();
      const abortController = new AbortController();
      topicAbortRef.current = abortController;

      const immediateWelcome: Message[] = [
        {
          id: `welcome_${topic.id}_${Date.now()}`,
          role: "ai",
          text: topic.welcomeMessage.text,
          vietnameseTranslation: topic.welcomeMessage.vi,
          suggestedWords: topic.suggestedWords,
          suggestedPhrases: topic.suggestions,
        },
      ];
      setMessages(immediateWelcome);
      setCurrentSuggestions({
        words: topic.suggestedWords,
        phrases: topic.suggestions,
      });
      setIsAiTyping(true);

      try {
        const res = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: abortController.signal,
          body: JSON.stringify({
            mode: "conversation_init",
            messages: [],
            topicId: topic.id,
            topicName: topic.name,
            topicDescription: topic.description,
            topicGoals: topic.goals,
            isPreset: !isCustom,
            userLevel: effectiveDifficulty,
            personaId: currentPersona.id,
            personaName: currentPersona.name,
            personaTone: currentPersona.tonePrompt,
            personaAccent: currentPersona.accent,
          }),
        });
        const data = await res.json();
        if (requestSeq !== topicInitSeqRef.current) return;

        const initWords: SuggestedWord[] =
          Array.isArray(data?.suggestedWords) && data.suggestedWords.length > 0
            ? data.suggestedWords.slice(0, 3)
            : topic.suggestedWords.slice(0, 3);
        const initPhrases: string[] =
          Array.isArray(data?.suggestedPhrases) && data.suggestedPhrases.length > 0
            ? data.suggestedPhrases.slice(0, 2)
            : topic.suggestions.slice(0, 2);

        const enrichedTopic: Topic = isCustom
          ? {
              ...topic,
              nameEn: data?.topicNameEn || topic.nameEn,
              description: data?.description || topic.description,
              goals:
                Array.isArray(data?.goals) && data.goals.length > 0
                  ? data.goals
                  : topic.goals,
              suggestedWords: initWords,
              suggestions: initPhrases,
              advice: data?.advice || topic.advice,
              welcomeMessage: {
                text: data?.reply || topic.welcomeMessage.text,
                vi: data?.vietnameseTranslation || topic.welcomeMessage.vi,
              },
            }
          : topic;

        if (isCustom) {
          setCustomTopic(enrichedTopic);
        }

        const aiWelcomeMsg: Message = {
          id: `welcome_${topic.id}_${Date.now()}`,
          role: "ai",
          text: data?.reply || topic.welcomeMessage.text,
          vietnameseTranslation: data?.vietnameseTranslation || topic.welcomeMessage.vi,
          suggestedWords: initWords,
          suggestedPhrases: initPhrases,
        };
        const nextMessages = [aiWelcomeMsg];
        const nextSuggestions = { words: initWords, phrases: initPhrases };

        setMessages(nextMessages);
        setCurrentSuggestions(nextSuggestions);
        useAiSessionStore.getState().setConversationSession({
          sessionId: freshSessionId,
          selectedTopicId: topic.id,
          customTopic: isCustom ? enrichedTopic : null,
          messages: nextMessages,
          currentSuggestions: nextSuggestions,
          elapsedTime: 0,
          isSessionCompleted: false,
        });
        speakText(aiWelcomeMsg.text);
      } catch (err: any) {
        if (err?.name === "AbortError" || requestSeq !== topicInitSeqRef.current) return;
        setMessages(immediateWelcome);
        useAiSessionStore.getState().setConversationSession({
          sessionId: freshSessionId,
          selectedTopicId: topic.id,
          customTopic: isCustom ? topic : null,
          messages: immediateWelcome,
          currentSuggestions: {
            words: topic.suggestedWords,
            phrases: topic.suggestions,
          },
          elapsedTime: 0,
          isSessionCompleted: false,
        });
      } finally {
        if (requestSeq === topicInitSeqRef.current) {
          setIsAiTyping(false);
        }
      }

      addToast({
        type: "info",
        title: "Đã nạp chủ đề & làm mới hội thoại! ✨",
        message: isCustom ? topic.name : `${topic.name} (${topic.nameEn})`,
      });
    },
    [
      isRecording,
      stopRecordingOnly,
      handleResetSpeech,
      resetSession,
      setCustomTopic,
      setSelectedTopicId,
      effectiveDifficulty,
      currentPersona,
      speakText,
      addToast,
    ]
  );

  const handleSelectCustomTopic = useCallback(
    (title: string) => {
      handleSelectTopic(createCustomTopic(title, effectiveDifficulty));
    },
    [handleSelectTopic, effectiveDifficulty]
  );

  // Goal Tracking Engine (Requires substantive utterances + keyword/AI goal matching)
  const completedGoalIds = useMemo(
    () => deriveCompletedGoalIdsForTopic(messages, currentTopic, serverCompletedGoalIds),
    [messages, currentTopic, serverCompletedGoalIds]
  );

  // Send Message (Text or Spoken)
  const handleSendMessage = useCallback(
    async (customMessage?: string) => {
      const rawText =
        customMessage !== undefined ? customMessage : spokenText.trim() || inputText.trim();
      const messageText = rawText.trim();
      if (!messageText || isAiTyping) return;

      const usedMic = Boolean(isRecording || spokenText.trim());
      const capturedSpeechConfidence = speechConfidence;
      if (isRecording) {
        stopRecordingOnly();
      }
      handleResetSpeech();
      setInputText("");

      let grammarFix:
        | { hasError?: boolean; original: string; corrected: string; explanation: string }
        | undefined = undefined;
      let naturalWay: string | undefined = undefined;

      if (/\bi go to\b/i.test(messageText) && /\byesterday\b/i.test(messageText)) {
        grammarFix = {
          hasError: true,
          original: messageText,
          corrected: messageText.replace(/i go to/i, "I went to"),
          explanation: "Dùng quá khứ đơn 'went' thay vì 'go' khi có trạng từ 'yesterday'.",
        };
        naturalWay = messageText.replace(/i go to/i, "I visited");
      } else if (/\bi am go\b/i.test(messageText)) {
        grammarFix = {
          hasError: true,
          original: messageText,
          corrected: messageText.replace(/i am go/i, "I am going"),
          explanation: "Thì hiện tại tiếp diễn cần 'going' thay vì 'go'.",
        };
        naturalWay = messageText.replace(/i am go/i, "I'm heading");
      }

      const initialPronScore =
        usedMic && typeof capturedSpeechConfidence === "number"
          ? capturedSpeechConfidence
          : undefined;
      const userMsgId = `user_${Date.now()}`;
      const userMsg: Message = {
        id: userMsgId,
        role: "user",
        text: messageText,
        ...(typeof initialPronScore === "number"
          ? { pronunciationScore: initialPronScore }
          : {}),
        grammarCorrection: grammarFix,
        betterPhrasing: naturalWay,
      };

      const updatedMessages = [...messages, userMsg];
      setMessages(updatedMessages);
      markUserInteracted();
      syncActiveSessionToDb(updatedMessages);
      setIsAiTyping(true);

      try {
        const res = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [
              ...messages.map((m) => ({ role: m.role, text: m.text })),
              { role: "user", text: messageText },
            ],
            topicId: selectedTopicId,
            topicName: currentTopic.nameEn || currentTopic.name,
            topicDescription: currentTopic.description,
            topicGoals: currentTopic.goals,
            userLevel: effectiveDifficulty,
            userTurnsCount: messages.filter((m) => m.role === "user").length + 1,
            personaId: currentPersona.id,
            personaName: currentPersona.name,
            personaTone: currentPersona.tonePrompt,
            personaAccent: currentPersona.accent,
            sessionId,
            previousWords: currentSuggestions.words.map((w) => w.word),
          }),
        });

        const data = await res.json();
        if (data.success && data.reply) {
          if (Array.isArray(data.goalsCompleted) && data.goalsCompleted.length > 0) {
            setServerCompletedGoalIds((prev) => {
              const merged = new Set([...prev, ...data.goalsCompleted]);
              return Array.from(merged);
            });
          }

          const dynamicWords: SuggestedWord[] =
            data.suggestedWords && data.suggestedWords.length > 0
              ? data.suggestedWords.slice(0, 3)
              : currentSuggestions.words.slice(0, 3);

          const dynamicPhrases: string[] =
            data.suggestedPhrases && data.suggestedPhrases.length > 0
              ? data.suggestedPhrases.slice(0, 2)
              : currentSuggestions.phrases.slice(0, 2);

          const aiMsg: Message = {
            id: `ai_${Date.now()}`,
            role: "ai",
            text: data.reply,
            vietnameseTranslation: data.vietnameseTranslation || data.translation || "",
            suggestedWords: dynamicWords,
            suggestedPhrases: dynamicPhrases,
          };

          const hasRealError = Boolean(data.grammarCorrection?.hasError);
          const analyzedQuality = data.sentenceAnalysis?.quality;
          const meaningfulBetter =
            data.betterPhrasing && (hasRealError || (analyzedQuality && analyzedQuality !== "natural"))
              ? data.betterPhrasing
              : undefined;

          setMessages((prev) => {
            const baseList = prev.map((m) =>
              m.id === userMsg.id && (data.sentenceAnalysis || hasRealError || meaningfulBetter)
                ? {
                    ...m,
                    ...(data.sentenceAnalysis ? { sentenceAnalysis: data.sentenceAnalysis } : {}),
                    grammarCorrection: hasRealError
                      ? data.grammarCorrection
                      : m.grammarCorrection,
                    betterPhrasing: meaningfulBetter || m.betterPhrasing,
                  }
                : m
            );
            const finalMessages = [...baseList, aiMsg];
            syncActiveSessionToDb(finalMessages);
            return finalMessages;
          });
          speakText(data.reply);
          setCurrentSuggestions({
            words: dynamicWords,
            phrases: dynamicPhrases,
          });

          if (data.profile) {
            if (data.xpAwarded > 0) {
              useAuthStore.getState().updateUserStats({
                totalXp: data.profile.totalXp,
                level: data.profile.level,
                title: data.profile.title,
                coins: data.profile.coins,
                ...(typeof data.profile.currentStreak === "number"
                  ? { currentStreak: data.profile.currentStreak }
                  : {}),
                ...(typeof data.profile.longestStreak === "number"
                  ? { longestStreak: data.profile.longestStreak }
                  : {}),
                ...(typeof data.profile.streakFreezes === "number"
                  ? { streakFreezes: data.profile.streakFreezes }
                  : {}),
              });
            } else if (typeof data.profile.currentStreak === "number") {
              useAuthStore.getState().updateUserStats({
                currentStreak: data.profile.currentStreak,
                longestStreak: data.profile.longestStreak,
                streakFreezes: data.profile.streakFreezes,
              });
            }
          }
        }
      } catch (err) {
        console.error(err);
        const fallbackReply = `Gotcha — that actually sounds pretty cool! What got you into that?`;
        const fallbackVi = `Hiểu rồi — nghe hay đấy! Điều gì khiến bạn hứng thú với chuyện đó vậy?`;
        const fallbackTurnSuggestions = {
          words: [
            { word: "actually", meaning: "thực ra là" },
            { word: "laid-back", meaning: "thoải mái, thư giãn" },
            { word: "definitely", meaning: "chắc chắn rồi" },
          ],
          phrases: [
            "Honestly, what got me into it was...",
            "I've been meaning to try...",
          ],
        };

        const aiMsg: Message = {
          id: `ai_${Date.now()}`,
          role: "ai",
          text: fallbackReply,
          vietnameseTranslation: fallbackVi,
          suggestedWords: fallbackTurnSuggestions.words,
          suggestedPhrases: fallbackTurnSuggestions.phrases,
        };
        setMessages((prev) => {
          const fallbackMessages = [
            ...prev.map((m) =>
              m.id === userMsg.id
                ? {
                    ...m,
                    sentenceAnalysis: {
                      focusTopic: grammarFix?.hasError
                        ? "Cần chỉnh nhẹ ngữ pháp câu vừa nói"
                        : currentTopic.id === DEFAULT_FREE_TALK_TOPIC.id
                        ? "Chia sẻ ý kiến trong hội thoại tự do"
                        : `Trao đổi về ${currentTopic.name}`,
                      quality: (grammarFix?.hasError ? "has_error" : "natural") as
                        | "natural"
                        | "has_error",
                      feedback: grammarFix?.hasError
                        ? grammarFix.explanation
                        : "Câu rõ nghĩa và giữ mạch giao tiếp tự nhiên.",
                    },
                  }
                : m
            ),
            aiMsg,
          ];
          syncActiveSessionToDb(fallbackMessages);
          return fallbackMessages;
        });
        setCurrentSuggestions(fallbackTurnSuggestions);
        speakText(fallbackReply);
      } finally {
        setIsAiTyping(false);
      }
    },
    [
      spokenText,
      speechConfidence,
      inputText,
      isAiTyping,
      isRecording,
      messages,
      selectedTopicId,
      currentTopic,
      currentSuggestions,
      effectiveDifficulty,
      currentPersona,
      user?.id,
      stopRecordingOnly,
      handleResetSpeech,
      markUserInteracted,
      syncActiveSessionToDb,
      speakText,
    ]
  );

  const handleMicrophoneToggle = useCallback(() => {
    if (isRecording) {
      if (spokenText.trim()) {
        handleSendMessage();
      } else {
        stopRecordingOnly();
      }
    } else {
      startRecording();
    }
  }, [isRecording, spokenText, handleSendMessage, stopRecordingOnly, startRecording]);

  // Session Statistics & Evaluation
  const userTurnsCount = useMemo(
    () => messages.filter((m) => m.role === "user").length,
    [messages]
  );

  const grammarCorrections = useMemo(
    () => extractConversationGrammarCorrections(messages),
    [messages]
  );

  const substantiveTurnsCount = useMemo(
    () => countSubstantiveConversationTurns(messages),
    [messages]
  );

  const completedGoalsCount = useMemo(() => {
    const rawCount = completedGoalIds.filter((id) => id.startsWith(currentTopic.id)).length;
    if (substantiveTurnsCount === 0) return 0;
    if (currentTopic.id === DEFAULT_FREE_TALK_TOPIC.id) {
      return Math.max(rawCount, Math.min(currentTopic.goals.length || 3, substantiveTurnsCount));
    }
    return rawCount;
  }, [completedGoalIds, currentTopic.id, currentTopic.goals.length, substantiveTurnsCount]);

  const sessionEvaluation = useMemo(
    () =>
      evaluateConversationSession({
        messages,
        topic: currentTopic,
        completedGoalIds,
      }),
    [messages, currentTopic, completedGoalIds]
  );

  const handleFinishConversation = useCallback(async () => {
    if (isFinishing) return;
    if (userTurnsCount === 0) {
      addToast({
        type: "warning",
        title: "Chưa có dữ liệu trò chuyện ✍️",
        message: "Bạn hãy nhập hoặc nói ít nhất 1 câu để AI có thể đánh giá và chấm điểm nhé!",
      });
      return;
    }

    if (isRecording) {
      stopRecordingOnly();
    }
    setIsFinishing(true);
    setSelectedWordData(null);

    const targetSessionId = sessionId;
    const evaluation = sessionEvaluation;

    saveConversationResultSnapshot({
      sessionId: targetSessionId,
      topicId: selectedTopicId,
      ...(customTopic && customTopic.id === selectedTopicId ? { customTopic } : {}),
      personaId: selectedPersonaId,
      difficulty: effectiveDifficulty,
      speechSpeed,
      messages,
      completedGoalIds,
      elapsedTime,
      createdAt: new Date().toISOString(),
      evaluation,
    });

    const isRealUser = Boolean(
      user?.id &&
        user.id !== "local_user" &&
        !user.id.startsWith("local_user") &&
        !user.id.startsWith("guest")
    );

    if (!isRealUser) {
      awardXp(evaluation.xpAward, "speaking");
    }
    useAiSessionStore.getState().resetConversationSession();
    try {
      const activeUid =
        typeof window !== "undefined"
          ? user?.id?.trim() ||
            window.localStorage?.getItem("xp_voca_active_userId")?.trim() ||
            "local_user"
          : "local_user";
      localStorage.removeItem(`xp_active_conv_session_${activeUid}`);
    } catch {}

    try {
      const sessionRes = await fetch("/api/ai/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: targetSessionId,
          mode: "conversation",
          topicId: selectedTopicId,
          personaId: selectedPersonaId,
          difficulty: effectiveDifficulty,
          completedGoalIds,
          messages,
          overallScore: evaluation.overallScore,
          grade: evaluation.grade,
          evaluationMetrics: {
            goalsScore: evaluation.goalsScore,
            grammarScore: evaluation.grammarScore,
            interactionScore: evaluation.interactionScore,
            vocabScore: evaluation.vocabScore,
            completedGoalIds,
            difficulty: effectiveDifficulty,
            speechSpeed,
            ...(customTopic && customTopic.id === selectedTopicId ? { customTopic } : {}),
          },
          timeSpentSeconds: elapsedTime,
          xpEarned: evaluation.xpAward,
          status: "COMPLETED",
        }),
      });
      let verifiedEvaluation = evaluation;
      let sessionJsonCompletedGoalIds: string[] | null = null;
      let xpQuotaReached = false;
      if (isRealUser && sessionRes.ok) {
        const sessionJson = await sessionRes.json().catch(() => null);
        xpQuotaReached = Boolean(sessionJson?.quotaReached);
        if (Array.isArray(sessionJson?.evaluationMetrics?.completedGoalIds)) {
          sessionJsonCompletedGoalIds = sessionJson.evaluationMetrics.completedGoalIds;
        }
        if (typeof sessionJson?.overallScore === "number") {
          verifiedEvaluation = {
            ...evaluation,
            overallScore: sessionJson.overallScore,
            grade: sessionJson.grade || evaluation.grade,
            xpAward:
              typeof sessionJson.xpAwarded === "number"
                ? sessionJson.xpAwarded
                : evaluation.xpAward,
            ...(sessionJson.evaluationMetrics
              ? {
                  goalsScore: sessionJson.evaluationMetrics.goalsScore ?? evaluation.goalsScore,
                  grammarScore: sessionJson.evaluationMetrics.grammarScore ?? evaluation.grammarScore,
                  interactionScore:
                    sessionJson.evaluationMetrics.interactionScore ?? evaluation.interactionScore,
                  vocabScore: sessionJson.evaluationMetrics.vocabScore ?? evaluation.vocabScore,
                }
              : {}),
          };
        }
        if (xpQuotaReached) {
          addToast({
            type: "info",
            title: AI_CONVERSATION_DAILY_QUOTA_TOAST_TITLE,
            message: sessionJson.message || AI_CONVERSATION_DAILY_QUOTA_TOAST_MESSAGE,
          });
        } else if (
          typeof sessionJson?.xpAwarded === "number" &&
          sessionJson.xpAwarded === 0
        ) {
          addToast({
            type: "info",
            title: "Chưa đủ điều kiện nhận XP",
            message: AI_CONVERSATION_INSUFFICIENT_XP_MESSAGE,
          });
        }
        if (sessionJson?.profile) {
          useAuthStore.getState().updateUserStats({
            totalXp: sessionJson.profile.totalXp,
            level: sessionJson.profile.level,
            title: sessionJson.profile.title,
            coins: sessionJson.profile.coins,
            minutesStudied: sessionJson.profile.minutesStudied,
          });
          useAuthStore.getState().syncStreak(true);
        }
      } else if (isRealUser && sessionRes.status === 429) {
        addToast({
          type: "warning",
          title: "Lưu phiên quá nhanh",
          message: "Bạn đang lưu phiên AI quá nhanh. Vui lòng chờ giây lát.",
        });
      } else if (isRealUser) {
        addToast({
          type: "error",
          title: "Chưa thể đồng bộ kết quả lên máy chủ",
          message: "Kết quả đã được lưu tạm trên trình duyệt, vui lòng thử lại sau.",
        });
      }

      const itemsToSync = isRealUser
        ? grammarCorrections.filter((g) => g.corrected || g.betterPhrasing)
        : [];
      let verifiedSm2SyncedCount = 0;
      if (itemsToSync.length > 0) {
        const syncResults = await Promise.allSettled(
          itemsToSync.map(async (item) => {
            const cleanWord = (item.betterPhrasing || item.corrected || "").trim();
            const cleanId = buildAiFixVocabId(cleanWord);
            const nowIso = new Date().toISOString();
            const nextDayIso = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
            const res = await fetch("/api/user/vocab", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                vocabId: cleanId,
                word: cleanWord,
                definition: item.betterPhrasing || item.corrected,
                definitionVn: item.explanation || "Mẫu câu đàm thoại chuẩn từ AI Tutor",
                examples: [item.original, item.betterPhrasing || item.corrected].filter(Boolean),
                pos: "phrase",
                themeId: "t_ai_speaking_fixes",
                isFavorite: true,
                proficiency: 0,
                lastPracticed: nowIso,
                nextReview: nextDayIso,
              }),
            });
            const json = await res.json().catch(() => null);
            if (res.ok && json?.success && !json?.data?.isLocal) {
              useVocabularyStore.getState().recordSavedVocabItem({
                vocabId: json?.data?.vocabId || cleanId,
                word: cleanWord,
                definition: item.betterPhrasing || item.corrected,
                definitionVn: item.explanation || "Mẫu câu đàm thoại chuẩn từ AI Tutor",
                themeId: "t_ai_speaking_fixes",
                isFavorite: true,
                proficiency: 0,
                lastPracticed: json?.data?.lastPracticed || nowIso,
                nextReview: json?.data?.nextReview || nextDayIso,
              });
              return true;
            }
            return false;
          })
        );
        verifiedSm2SyncedCount = syncResults.filter(
          (r) => r.status === "fulfilled" && r.value === true
        ).length;
        if (verifiedSm2SyncedCount > 0) {
          useVocabularyStore.getState().invalidateVocabCache();
        }
      }

      saveConversationResultSnapshot({
        sessionId: targetSessionId,
        topicId: selectedTopicId,
        ...(customTopic && customTopic.id === selectedTopicId ? { customTopic } : {}),
        personaId: selectedPersonaId,
        difficulty: effectiveDifficulty,
        speechSpeed,
        sm2SyncedCount: verifiedSm2SyncedCount,
        messages,
        completedGoalIds: Array.isArray(sessionJsonCompletedGoalIds) ? sessionJsonCompletedGoalIds : completedGoalIds,
        elapsedTime,
        createdAt: new Date().toISOString(),
        xpQuotaReached,
        evaluation: verifiedEvaluation,
      });
    } catch (err) {
      console.warn("Could not save conversation session to server:", err);
    }

    router.push(`/ai/conversation/result?sessionId=${encodeURIComponent(targetSessionId)}`);
  }, [
    isFinishing,
    userTurnsCount,
    isRecording,
    awardXp,
    sessionEvaluation,
    addToast,
    sessionId,
    selectedTopicId,
    customTopic,
    selectedPersonaId,
    speechSpeed,
    effectiveDifficulty,
    messages,
    completedGoalIds,
    elapsedTime,
    stopRecordingOnly,
    grammarCorrections,
    router,
  ]);

  const handleInsertWord = useCallback((word: string) => {
    setInputText((prev) => {
      const base = prev.trimEnd();
      return base ? `${base} ${word} ` : `${word} `;
    });
    requestAnimationFrame(() => composerInputRef.current?.focus());
  }, []);

  const handleInsertPhrase = useCallback((phrase: string) => {
    const trimmed = phrase.trim();
    if (!trimmed) return;
    const prepared = trimmed.endsWith("...")
      ? `${trimmed.slice(0, -3).trimEnd()} `
      : trimmed;
    setInputText(prepared);
    requestAnimationFrame(() => composerInputRef.current?.focus());
  }, []);

  return (
    <div
      suppressHydrationWarning
      className="w-full h-[100dvh] max-h-[100dvh] overflow-hidden bg-canvas flex flex-col font-sans select-none"
    >
      {/* 1. APP TOP HEADER (MOBILE ONLY < 1024px) */}
      <AppTopHeader
        className="lg:hidden"
        showGamificationStats={false}
        customMobileSearchReplacement={
          <button
            type="button"
            onClick={handleOpenHistoryDrawer}
            className="lg:hidden h-9 px-2.5 rounded-lg text-main hover:text-brand-text hover:bg-surface-hover inline-flex items-center gap-1 text-xs font-bold transition-colors cursor-pointer shrink-0"
            title="Lịch sử buổi hội thoại"
            aria-label="Lịch sử buổi hội thoại"
          >
            <History className="w-3.5 h-3.5 text-brand-text" />
            <span>Lịch sử</span>
          </button>
        }
      >
        <AiSuiteNavTabs />
      </AppTopHeader>

      {/* 2. BORDERLESS CHAT CANVAS + SLIM RIGHT UTILITY RAIL */}
      <div
        className={`flex-1 w-full flex flex-col min-h-0 overflow-hidden ${
          isMobileKeyboardOpen ? "pb-0" : "pb-[50px] md:pb-0"
        }`}
      >
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row min-w-0 overflow-hidden">
          {/* CỘT TRÁI: BORDERLESS CHAT CANVAS */}
          <section className="flex-1 min-w-0 h-full min-h-0 flex flex-col bg-canvas relative overflow-hidden">
            {/* Desktop Unified Suite Switcher & Studio Header */}
            <div className="hidden lg:block shrink-0">
              <div className="flex items-center justify-between px-3 xl:px-6 py-1.5 border-b border-theme bg-canvas-subtle/60">
                <AiSuiteNavTabs />
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[0.6875rem] font-semibold bg-brand-tint text-brand-text border border-brand-subtle">
                  <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>{AI_CONVERSATION_TUTOR_BADGE}</span>
                </span>
              </div>
              <AiConversationTopBar
                currentTopic={currentTopic}
                allTopics={aiTopics}
                selectedTopicId={selectedTopicId}
                onSelectTopic={handleSelectTopic}
                onSelectCustomTopic={handleSelectCustomTopic}
                isFinishing={isFinishing}
                onFinishConversation={handleFinishConversation}
                currentPersona={currentPersona}
                currentDifficulty={effectiveDifficulty}
                onCyclePersona={handleCyclePersona}
                onCycleDifficulty={handleCycleDifficulty}
                onSelectDifficulty={setSelectedDifficulty}
                speechSpeed={speechSpeed}
                onChangeSpeechSpeed={setSpeechSpeed}
                soundEnabled={soundEnabled}
                onToggleSound={() => {
                  const next = !soundEnabled;
                  setSoundEnabled(next);
                  useAiSessionStore.getState().setConversationSession({ soundEnabled: next });
                }}
                onOpenHistoryDrawer={handleOpenHistoryDrawer}
                pastSessionsCount={pastSessions.length}
              />
            </div>

            <AiConversationChatStream
              messages={messages}
              currentTopic={currentTopic}
              currentPersona={currentPersona}
              effectiveDifficulty={effectiveDifficulty}
              isAiTyping={isAiTyping}
              soundEnabled={soundEnabled}
              onToggleSound={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                useAiSessionStore.getState().setConversationSession({ soundEnabled: next });
              }}
              showTranslations={showTranslations}
              onToggleTranslation={toggleTranslation}
              onWordClick={handleWordClick}
              onSpeakText={speakText}
              isSpeaking={isSpeaking}
              user={user}
              chatBottomRef={chatBottomRef}
              headerLeftMobileContent={
                <div className="flex items-center justify-between gap-1 w-full min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      setTopicModalIncludesTopics(true);
                      setShowTopicModal(true);
                    }}
                    className="h-9 flex items-center gap-1.5 px-1.5 rounded-lg bg-transparent hover:bg-surface-hover text-main transition-all cursor-pointer active:scale-[0.99] text-xs min-w-0 flex-1"
                    title="Nhấn để tìm hoặc nhập chủ đề hội thoại"
                  >
                    <Search className="w-3.5 h-3.5 text-brand-text shrink-0" strokeWidth={2.2} />
                    <span className="hidden min-[360px]:inline text-xs font-bold text-sub shrink-0">
                      Chủ đề:
                    </span>
                    <span className="font-bold truncate flex-1 text-left">
                      {currentTopic.name}
                    </span>
                  </button>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleCyclePersona}
                      className="h-9 px-2 rounded-lg hover:bg-surface-hover text-xs font-bold text-brand-text flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
                      title={`Nhấn để chuyển giọng AI (${currentPersona.name} · ${currentPersona.countryName})`}
                    >
                      <Bot className="w-3.5 h-3.5 shrink-0" />
                      <span>{currentPersona.name}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCycleDifficulty}
                      className="h-9 px-2 rounded-lg hover:bg-surface-hover text-xs font-bold text-sub flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
                      title="Nhấn để chuyển cấp độ (Dễ / Vừa / Khó)"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 shrink-0 text-muted-theme" />
                      <span>
                        {effectiveDifficulty === "Beginner"
                          ? "Dễ"
                          : effectiveDifficulty === "Intermediate"
                          ? "Vừa"
                          : "Khó"}
                      </span>
                    </button>
                  </div>
                </div>
              }
              headerRightMobileContent={
                <>
                  <button
                    type="button"
                    onClick={() => setShowGoalsModal(true)}
                    className="h-9 px-2 rounded-lg hover:bg-brand-tint/70 text-brand-text text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
                    title="Xem mục tiêu hội thoại và gợi ý từ vựng"
                  >
                    <Target className="w-3.5 h-3.5 text-brand-text shrink-0" />
                    <span>Mục tiêu</span>
                    <span className="tabular-nums font-semibold">
                      {completedGoalsCount}/{currentTopic.goals.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setTopicModalIncludesTopics(false);
                      setShowTopicModal(true);
                    }}
                    className="h-9 px-2 rounded-lg hover:bg-brand-tint/70 text-brand-text text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
                    title="Chỉnh tốc độ nói, độ khó và giọng AI"
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{speechSpeed === 1 ? "1.0x" : `${speechSpeed}x`}</span>
                  </button>
                </>
              }
            />

            {/* Mobile Thumb-Zone Primary Finish CTA (AGENTS.md #13) */}
            {!isMobileKeyboardOpen && (
              <div className="lg:hidden px-3 pt-1.5 pb-1 bg-canvas border-t border-theme flex items-center justify-between gap-2 shrink-0">
                <span className="text-xs text-sub truncate tabular-nums">
                  {userTurnsCount > 0
                    ? `Đã nói ${userTurnsCount} câu · Sẵn sàng chấm điểm`
                    : "Hãy nói ít nhất 1 câu để chấm điểm"}
                </span>
                <button
                  type="button"
                  onClick={handleFinishConversation}
                  disabled={isFinishing}
                  className="h-9 px-3.5 rounded-lg bg-emerald-accent hover:bg-[var(--color-success-hover)] disabled:opacity-70 text-[var(--color-primary-contrast)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-wait shrink-0"
                  title="Hoàn thành và xem trang đánh giá chi tiết"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.2] shrink-0" />
                  <span>{isFinishing ? "Đang chấm..." : "Chấm điểm bài nói"}</span>
                </button>
              </div>
            )}

            <AiConversationInputDock
              inputText={inputText}
              setInputText={setInputText}
              spokenText={spokenText}
              isRecording={isRecording}
              recordingTime={recordingTime}
              isSpeaking={isSpeaking}
              isAiTyping={isAiTyping}
              currentSuggestions={currentSuggestions}
              inputRef={composerInputRef}
              isCompactKeyboard={isMobileKeyboardOpen}
              onInputFocusChange={handleInputFocusChange}
              onMicrophoneToggle={handleMicrophoneToggle}
              onResetSpeech={handleResetSpeech}
              onSendMessage={handleSendMessage}
              onInsertWord={handleInsertWord}
              onInsertPhrase={handleInsertPhrase}
            />
          </section>

          {/* CỘT PHẢI: SLIM BORDERLESS UTILITY RAIL */}
          <AiConversationInspectorDock
            currentTopic={currentTopic}
            completedGoalIds={completedGoalIds}
            completedGoalsCount={completedGoalsCount}
            currentSuggestions={currentSuggestions}
            isOpeningTurn={messages.length <= 1}
            onWordClick={handleWordClick}
            onInsertPhrase={handleInsertPhrase}
          />
        </div>
      </div>

      {/* 3. 1-CLICK INTERACTIVE DEEP WORD DICTIONARY FLOATING MODAL */}
      <WordLookupModal
        wordData={selectedWordData}
        onClose={() => setSelectedWordData(null)}
        onSpeak={speakText}
        onSaveWord={handleSaveWordToVocab}
      />

      {/* 4. SESSION HISTORY DRAWER & TRANSCRIPT PREVIEW */}
      <AiConversationHistoryDrawer
        isOpen={isHistoryDrawerOpen}
        onClose={() => setIsHistoryDrawerOpen(false)}
        pastSessions={pastSessions}
        selectedPastSession={selectedPastSession}
        onSelectPastSession={setSelectedPastSession}
        isLoadingHistory={isLoadingHistory}
        onOpenSessionResult={(sid) =>
          router.push(`/ai/conversation/result?sessionId=${encodeURIComponent(sid)}`)
        }
        onDeletePastSession={handleDeletePastSession}
      />

      {/* 5. MOBILE GOALS & VOCABULARY BOTTOM SHEET / MODAL */}
      <AnimatePresence>
        {showGoalsModal && (
          <div className="fixed inset-0 z-[var(--z-modal)] flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowGoalsModal(false)}
              className="fixed inset-0 bg-[var(--bg-modal-overlay)] backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: "100%", opacity: 0.5 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 280 }}
              className="relative w-full max-w-lg max-h-[85vh] bg-surface rounded-t-2xl sm:rounded-2xl border border-theme shadow-2xl flex flex-col overflow-hidden z-10"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-3.5 border-b border-theme shrink-0">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-brand-tint text-brand-text">
                    <Target className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-main">
                      Mục tiêu và từ vựng ngữ cảnh
                    </h3>
                    <p className="text-xs text-sub">
                      Đạt {completedGoalsCount}/{currentTopic.goals.length} mục tiêu trong chủ đề này
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGoalsModal(false)}
                  aria-label="Đóng bảng mục tiêu"
                  className="w-9 h-9 rounded-full bg-canvas-subtle hover:bg-surface-hover text-sub hover:text-main flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Body: Inspector Dock */}
              <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] overflow-y-auto flex-1 min-h-0">
                <AiConversationInspectorDock
                  embeddedInModal
                  currentTopic={currentTopic}
                  completedGoalIds={completedGoalIds}
                  completedGoalsCount={completedGoalsCount}
                  currentSuggestions={currentSuggestions}
                  isOpeningTurn={messages.length <= 1}
                  onWordClick={(w) => {
                    handleWordClick(w);
                    setShowGoalsModal(false);
                  }}
                  onInsertPhrase={(ph) => {
                    handleInsertPhrase(ph);
                    setShowGoalsModal(false);
                  }}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 6. MOBILE TOPIC & AI SETTINGS BOTTOM SHEET / MODAL */}
      <AnimatePresence>
        {showTopicModal && (
          <div className="fixed inset-0 z-[var(--z-modal)] flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowTopicModal(false)}
              className="fixed inset-0 bg-[var(--bg-modal-overlay)] backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: "100%", opacity: 0.5 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 280 }}
              className="relative w-full max-w-lg max-h-[85vh] bg-surface rounded-t-2xl sm:rounded-2xl border border-theme shadow-2xl flex flex-col overflow-hidden z-10"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-3.5 border-b border-theme shrink-0">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-brand-tint text-brand-text">
                    <SlidersHorizontal className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-main">
                      {topicModalIncludesTopics
                        ? "Cài Đặt Buổi Hội Thoại"
                        : "Thay Đổi AI & Độ Khó"}
                    </h3>
                    <p className="text-xs text-sub">
                      {topicModalIncludesTopics
                        ? "Chọn chủ đề, huấn luyện viên và độ khó"
                        : "Chọn huấn luyện viên AI và mức độ khó phù hợp"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTopicModal(false)}
                  aria-label="Đóng hộp thoại cài đặt"
                  className="w-9 h-9 rounded-full bg-canvas-subtle hover:bg-surface-hover text-sub hover:text-main flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-3.5 overflow-y-auto flex-1 min-h-0 space-y-4">
                {/* Chọn Chủ Đề ở đầu khi mở từ ô Chủ đề */}
                {topicModalIncludesTopics && (
                  <AiConversationTopicPicker
                    allTopics={aiTopics}
                    currentTopicId={selectedTopicId}
                    autoFocus
                    onSelectTopic={(topic) => {
                      handleSelectTopic(topic);
                      setShowTopicModal(false);
                    }}
                    onSelectCustomTopic={(title) => {
                      handleSelectCustomTopic(title);
                      setShowTopicModal(false);
                    }}
                  />
                )}

                {/* Tốc độ nói AI */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-main">
                    Tốc độ giọng nói AI
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: 0.75, label: "0.75x", sub: "Chậm rãi" },
                      { value: 1.0, label: "1.0x", sub: "Tự nhiên" },
                      { value: 1.25, label: "1.25x", sub: "Nhanh" },
                    ].map((spd) => (
                      <button
                        key={spd.value}
                        type="button"
                        onClick={() => setSpeechSpeed(spd.value)}
                        className={`p-2 rounded-lg border text-xs font-semibold transition-colors text-center cursor-pointer tabular-nums ${
                          speechSpeed === spd.value
                            ? "bg-brand-tint border-brand text-brand-text"
                            : "bg-canvas-subtle border-theme text-sub hover:border-theme-strong"
                        }`}
                      >
                        <span className="block">{spd.label}</span>
                        <span className="block text-xs font-normal opacity-75">{spd.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Section A: Trình độ */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-main">
                    Độ khó phản xạ
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["Beginner", "Intermediate", "Advanced"] as ConversationDifficulty[]).map((diff) => {
                      const diffLabel =
                        diff === "Beginner" ? "Dễ" : diff === "Intermediate" ? "Vừa" : "Khó";
                      return (
                        <button
                          key={diff}
                          type="button"
                          onClick={() => setSelectedDifficulty(diff)}
                          className={`p-2 rounded-lg border text-xs font-semibold transition-colors text-center cursor-pointer ${
                            effectiveDifficulty === diff
                              ? "bg-brand-tint border-brand text-brand-text"
                              : "bg-canvas-subtle border-theme text-sub hover:border-theme-strong"
                          }`}
                        >
                          <span className="block">{diffLabel}</span>
                          <span className="block text-xs font-normal opacity-75">{diff}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Section B: Huấn luyện viên AI Persona */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-main">
                    Huấn luyện viên AI
                  </label>
                  <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2">
                    {AI_PERSONAS.map((persona) => {
                      const isSelected = currentPersona.id === persona.id;
                      return (
                        <button
                          key={persona.id}
                          type="button"
                          onClick={() => setSelectedPersonaId(persona.id)}
                          className={`p-2 rounded-xl border transition-all flex items-center gap-2 cursor-pointer text-left ${
                            isSelected
                              ? "bg-brand-tint border-brand text-brand-text shadow-2xs"
                              : "bg-canvas-subtle border-theme text-main hover:border-theme-strong"
                          }`}
                        >
                          <div className="w-7 h-7 rounded-lg bg-surface border border-theme flex items-center justify-center shrink-0">
                            {persona.id === "strict_interviewer" ? (
                              <Briefcase className="w-3.5 h-3.5 text-brand-text" aria-hidden="true" />
                            ) : persona.id === "patient_tutor" ? (
                              <GraduationCap className="w-3.5 h-3.5 text-sub" aria-hidden="true" />
                            ) : persona.id === "challenging_debater" ? (
                              <Sparkles className="w-3.5 h-3.5 text-sub" aria-hidden="true" />
                            ) : (
                              <Bot className="w-3.5 h-3.5 text-brand-text" aria-hidden="true" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold">{persona.name}</div>
                            <div className="text-xs text-sub">
                              {persona.roleTitle}
                            </div>
                          </div>
                          {isSelected && <Check className="w-3.5 h-3.5 text-brand-text shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Modal Bottom Action */}
              <div className="px-3.5 py-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-theme bg-canvas-subtle flex items-center justify-end shrink-0">
                <button
                  type="button"
                  onClick={() => setShowTopicModal(false)}
                  className="w-full sm:w-auto h-10 px-5 rounded-lg bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-semibold transition-colors cursor-pointer"
                >
                  Xong
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
