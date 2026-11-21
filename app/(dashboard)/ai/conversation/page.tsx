"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { useUiStore } from "@/stores/uiStore";
import { useAiSessionStore, getInitialConversationSessionProbe } from "@/stores/aiSessionStore";
import { lookupWordDeep } from "@/features/vocabulary/data/deepDictionary";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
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
  extractConversationGrammarCorrections,
  saveConversationResultSnapshot,
  createCustomTopic,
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
  const { setSidebarCollapsed } = useUiStore();

  // Auto collapse sidebar for focused studio space
  useEffect(() => {
    setSidebarCollapsed(true);
    return () => {
      setSidebarCollapsed(false);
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

  // Conversation Messages (Frame 0 Probe - Instant Render 0ms)
  const [messages, setMessages] = useState<Message[]>(() => {
    const probe = getInitialConversationSessionProbe();
    if (probe?.messages && probe.messages.length > 0) {
      return probe.messages as Message[];
    }
    const topic = getConversationTopic(selectedTopicId, customTopic);
    return [
      {
        id: `welcome_${topic.id}`,
        role: "ai",
        text: topic.welcomeMessage.text,
        vietnameseTranslation: topic.welcomeMessage.vi,
        suggestedWords: topic.suggestedWords,
        suggestedPhrases: topic.suggestions,
      },
    ];
  });

  const [inputText, setInputText] = useState("");
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(() => {
    const probe = getInitialConversationSessionProbe();
    return probe?.soundEnabled ?? true;
  });
  const [showTranslations, setShowTranslations] = useState<Record<string, boolean>>({});
  const [serverCompletedGoalIds, setServerCompletedGoalIds] = useState<string[]>([]);

  // Active suggestions & dictionary (Frame 0 Probe)
  const [currentSuggestions, setCurrentSuggestions] = useState<{
    words: SuggestedWord[];
    phrases: string[];
  }>(() => {
    const probe = getInitialConversationSessionProbe();
    if (
      probe?.currentSuggestions &&
      (probe.currentSuggestions.words?.length || probe.currentSuggestions.phrases?.length)
    ) {
      return probe.currentSuggestions as { words: SuggestedWord[]; phrases: string[] };
    }
    const topic = getConversationTopic(selectedTopicId, customTopic);
    return {
      words: topic.suggestedWords,
      phrases: topic.suggestions,
    };
  });

  const [selectedWordData, setSelectedWordData] = useState<WordLookupData | null>(null);
  const [showGoalsModal, setShowGoalsModal] = useState(false);
  const [showTopicModal, setShowTopicModal] = useState(false);
  const [topicModalIncludesTopics, setTopicModalIncludesTopics] = useState(true);
  const [isFinishing, setIsFinishing] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const composerInputRef = useRef<HTMLInputElement>(null);
  const topicInitSeqRef = useRef(0);

  // Speech & Visualizer Hook
  const {
    isRecording,
    spokenText,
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

  // Background Revalidation from LocalStorage & DB (Non-blocking)
  useEffect(() => {
    const ramMessages = useAiSessionStore.getState().conversationSession?.messages;
    if (!ramMessages || ramMessages.length <= 1) {
      try {
        const localStr = localStorage.getItem("xp_active_conv_session");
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
          !String(data.activeSession.topicId || "").startsWith("custom_") &&
          data.activeSession.messages.some((m: any) => m.role === "user")
        ) {
          const act = data.activeSession;
          const currentCount =
            useAiSessionStore.getState().conversationSession?.messages?.length || 0;
          if (act.messages.length > currentCount) {
            setMessages(act.messages);
            if (
              act.topicId === DEFAULT_FREE_TALK_TOPIC.id ||
              (act.topicId && aiTopics.some((t) => t.id === act.topicId))
            ) {
              setSelectedTopicId(act.topicId);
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
              messages: act.messages,
              elapsedTime: act.timeSpentSeconds,
            });
          }
        }
      })
      .catch((err) => console.warn("[AiConversation] Active session hydration notice:", err));
  }, [hasUserInteractedRef, setElapsedTime, setSelectedTopicId, setCustomTopic]);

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
    awardXp(5, "vocab");
    addToast({
      type: "success",
      title: "Đã lưu vào Sổ tay từ vựng! 💾",
      message: `+5 XP cho từ "${selectedWordData.word}"`,
    });

    try {
      await fetch("/api/user/vocab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vocabId: selectedWordData.word.toLowerCase(),
          isFavorite: true,
        }),
      });
    } catch {}

    setSelectedWordData(null);
  }, [selectedWordData, awardXp, addToast]);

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

      // Specific topic selected: ask AI to generate tailored greeting, words & opening phrases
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
      setMessages([]);
      setCurrentSuggestions({
        words: topic.suggestedWords,
        phrases: topic.suggestions,
      });
      setIsAiTyping(true);

      try {
        const res = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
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
      } catch {
        if (requestSeq !== topicInitSeqRef.current) return;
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

  // Goal Tracking Engine (Combines AI semantic detection and keyword triggers)
  const completedGoalIds = useMemo(() => {
    const completed = new Set<string>(serverCompletedGoalIds);
    const userTextCombined = messages
      .filter((m) => m.role === "user")
      .map((m) => m.text.toLowerCase())
      .join(" ");

    currentTopic.goals.forEach((goal) => {
      const isMatched = goal.keywords.some((kw) => userTextCombined.includes(kw.toLowerCase()));
      if (isMatched) {
        completed.add(goal.id);
      }
    });

    return Array.from(completed);
  }, [messages, currentTopic.goals, serverCompletedGoalIds]);

  // Send Message (Text or Spoken)
  const handleSendMessage = useCallback(
    async (customMessage?: string) => {
      const rawText =
        customMessage !== undefined ? customMessage : spokenText.trim() || inputText.trim();
      const messageText = rawText.trim();
      if (!messageText || isAiTyping) return;

      const usedMic = Boolean(isRecording || spokenText.trim());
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

      const userMsg: Message = {
        id: `user_${Date.now()}`,
        role: "user",
        text: messageText,
        ...(usedMic ? { pronunciationScore: 90 + (messageText.length % 8) } : {}),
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

          let currentList = updatedMessages;
          const hasRealError = Boolean(data.grammarCorrection?.hasError);
          const analyzedQuality = data.sentenceAnalysis?.quality;
          const meaningfulBetter =
            data.betterPhrasing && (hasRealError || (analyzedQuality && analyzedQuality !== "natural"))
              ? data.betterPhrasing
              : undefined;

          if (data.sentenceAnalysis || hasRealError || meaningfulBetter) {
            currentList = currentList.map((m) =>
              m.id === userMsg.id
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
          }

          const finalMessages = [...currentList, aiMsg];
          setMessages(finalMessages);
          syncActiveSessionToDb(finalMessages);
          speakText(data.reply);
          setCurrentSuggestions({
            words: dynamicWords,
            phrases: dynamicPhrases,
          });

          awardXp(15, "speaking");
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
        const offlineAnalyzedUserMsg: Message = {
          ...userMsg,
          sentenceAnalysis: {
            focusTopic: grammarFix?.hasError
              ? "Cần chỉnh nhẹ ngữ pháp câu vừa nói"
              : currentTopic.id === DEFAULT_FREE_TALK_TOPIC.id
              ? "Chia sẻ ý kiến trong hội thoại tự do"
              : `Trao đổi về ${currentTopic.name}`,
            quality: grammarFix?.hasError ? "has_error" : "natural",
            feedback: grammarFix?.hasError
              ? grammarFix.explanation
              : "Câu rõ nghĩa và giữ mạch giao tiếp tự nhiên.",
          },
        };
        const fallbackMessages = [
          ...updatedMessages.map((m) => (m.id === userMsg.id ? offlineAnalyzedUserMsg : m)),
          aiMsg,
        ];
        setMessages(fallbackMessages);
        syncActiveSessionToDb(fallbackMessages);
        setCurrentSuggestions(fallbackTurnSuggestions);
        speakText(fallbackReply);
      } finally {
        setIsAiTyping(false);
      }
    },
    [
      spokenText,
      inputText,
      isAiTyping,
      isRecording,
      messages,
      selectedTopicId,
      currentTopic,
      currentSuggestions,
      effectiveDifficulty,
      currentPersona,
      stopRecordingOnly,
      handleResetSpeech,
      markUserInteracted,
      syncActiveSessionToDb,
      speakText,
      awardXp,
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

  const completedGoalsCount = useMemo(() => {
    const rawCount = completedGoalIds.filter((id) => id.startsWith(currentTopic.id)).length;
    if (currentTopic.id === DEFAULT_FREE_TALK_TOPIC.id) {
      return Math.max(rawCount, Math.min(currentTopic.goals.length || 3, userTurnsCount));
    }
    return rawCount;
  }, [completedGoalIds, currentTopic.id, currentTopic.goals.length, userTurnsCount]);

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

    awardXp(evaluation.xpAward, "speaking");
    useAiSessionStore.getState().resetConversationSession();
    try {
      localStorage.removeItem("xp_active_conv_session");
    } catch {}

    try {
      await fetch("/api/ai/sessions", {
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

      const itemsToSync = grammarCorrections.filter((g) => g.corrected || g.betterPhrasing);
      if (itemsToSync.length > 0) {
        Promise.allSettled(
          itemsToSync.map((item, idx) => {
            const cleanWord = (item.betterPhrasing || item.corrected || "").trim();
            const cleanId = `ai_fix_${Date.now()}_${idx}_${cleanWord.slice(0, 15).replace(/[^a-zA-Z0-9]/g, "_").toLowerCase()}`;
            return fetch("/api/user/vocab", {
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
                nextReview: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
              }),
            });
          })
        ).catch((e) => console.warn("[AiConversation] Error auto-syncing SM-2 fixes:", e));
      }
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
      className="w-full h-[100dvh] max-h-[100dvh] overflow-hidden bg-[#f8fafc] dark:bg-slate-950 flex flex-col font-sans select-none"
    >
      {/* 1. APP TOP HEADER (MOBILE ONLY < 1024px) */}
      <AppTopHeader
        className="lg:hidden"
        showGamificationStats={false}
        customMobileSearchReplacement={
          <button
            type="button"
            onClick={handleOpenHistoryDrawer}
            className="lg:hidden h-8 px-2.5 rounded-lg text-slate-700 hover:text-[#0059bb] hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 inline-flex items-center gap-1 text-xs font-bold transition-colors cursor-pointer shrink-0"
            title="Lịch sử buổi hội thoại"
            aria-label="Lịch sử buổi hội thoại"
          >
            <History className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400" />
            <span>Lịch sử</span>
          </button>
        }
      />

      {/* 2. BORDERLESS CHAT CANVAS + SLIM RIGHT UTILITY RAIL */}
      <div className="flex-1 w-full flex flex-col min-h-0 overflow-hidden pb-[50px] md:pb-0">
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row min-w-0 overflow-hidden">
          {/* CỘT TRÁI: BORDERLESS CHAT CANVAS */}
          <section className="flex-1 min-w-0 h-full min-h-0 flex flex-col bg-[#f8fafc] dark:bg-slate-950 relative overflow-hidden">
            {/* Desktop Unified Studio Header */}
            <div className="hidden lg:block shrink-0">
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
                <div className="flex items-center justify-between gap-2 w-full min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      setTopicModalIncludesTopics(true);
                      setShowTopicModal(true);
                    }}
                    className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-transparent hover:bg-slate-100/80 dark:hover:bg-slate-800/60 text-slate-900 dark:text-white transition-all cursor-pointer active:scale-[0.99] text-xs min-w-0 flex-1 max-w-[235px]"
                    title="Nhấn để tìm hoặc nhập chủ đề hội thoại"
                  >
                    <Search className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400 shrink-0" strokeWidth={2.2} />
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300 shrink-0">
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
                      className="px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-[#0059bb] dark:text-sky-300 flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
                      title={`Nhấn để chuyển giọng AI (${currentPersona.name} · ${currentPersona.countryName})`}
                    >
                      <Bot className="w-3.5 h-3.5 shrink-0" />
                      <span>{currentPersona.name}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCycleDifficulty}
                      className="px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
                      title="Nhấn để chuyển cấp độ (Dễ / Vừa / Khó)"
                    >
                      <SlidersHorizontal className="w-3 h-3 shrink-0 text-slate-500" />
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
                    className="h-7 px-2.5 rounded-lg bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/60 dark:hover:bg-purple-900/50 text-purple-700 dark:text-purple-300 border border-purple-200/80 dark:border-purple-800/50 text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                    title="Xem mục tiêu hội thoại & gợi ý từ vựng"
                  >
                    <Target className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                    <span>Mục tiêu:</span>
                    <span className="tabular-nums font-mono font-bold">
                      {completedGoalsCount}/{currentTopic.goals.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleFinishConversation}
                    disabled={isFinishing}
                    className="h-7.5 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-70 border-b-[2px] border-emerald-800 active:translate-y-[1px] text-white text-xs font-extrabold flex items-center justify-center gap-1 shadow-xs transition-all cursor-pointer disabled:cursor-wait shrink-0"
                    title="Hoàn thành và xem trang đánh giá chi tiết"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.4]" />
                    <span>{isFinishing ? "Đang chấm..." : "Chấm điểm"}</span>
                  </button>
                </>
              }
            />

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
      />

      {/* 5. MOBILE GOALS & VOCABULARY BOTTOM SHEET / MODAL */}
      <AnimatePresence>
        {showGoalsModal && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowGoalsModal(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: "100%", opacity: 0.5 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 280 }}
              className="relative w-full max-w-lg max-h-[85vh] bg-white dark:bg-slate-900 rounded-t-2xl sm:rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden z-10"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-3.5 border-b border-slate-100 dark:border-slate-800 shrink-0">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400">
                    <Target className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Mục Tiêu & Từ Vựng Ngữ Cảnh
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Đạt {completedGoalsCount}/{currentTopic.goals.length} mục tiêu trong chủ đề này
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGoalsModal(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Body: Inspector Dock */}
              <div className="p-3 overflow-y-auto flex-1 min-h-0 space-y-3">
                <AiConversationInspectorDock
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
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowTopicModal(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: "100%", opacity: 0.5 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 280 }}
              className="relative w-full max-w-lg max-h-[85vh] bg-white dark:bg-slate-900 rounded-t-2xl sm:rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden z-10"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-3.5 border-b border-slate-100 dark:border-slate-800 shrink-0">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#0059bb] dark:text-sky-400">
                    <SlidersHorizontal className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {topicModalIncludesTopics
                        ? "Cài Đặt Buổi Hội Thoại"
                        : "Thay Đổi AI & Độ Khó"}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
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
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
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
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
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
                        className={`p-2 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer ${
                          speechSpeed === spd.value
                            ? "bg-blue-50 dark:bg-blue-950/60 border-[#0059bb] text-[#0059bb] dark:text-sky-300 shadow-2xs"
                            : "bg-slate-50 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300"
                        }`}
                      >
                        <span className="block font-mono">{spd.label}</span>
                        <span className="block text-[11px] font-medium opacity-75">{spd.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Section A: Trình độ */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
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
                          className={`p-2 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer ${
                            effectiveDifficulty === diff
                              ? "bg-blue-50 dark:bg-blue-950/60 border-[#0059bb] text-[#0059bb] dark:text-sky-300 shadow-2xs"
                              : "bg-slate-50 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300"
                          }`}
                        >
                          <span className="block">{diffLabel}</span>
                          <span className="block text-[11px] font-medium opacity-75">{diff}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Section B: Huấn luyện viên AI Persona */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Huấn luyện viên AI
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {AI_PERSONAS.map((persona) => {
                      const isSelected = currentPersona.id === persona.id;
                      return (
                        <button
                          key={persona.id}
                          type="button"
                          onClick={() => setSelectedPersonaId(persona.id)}
                          className={`p-2 rounded-xl border transition-all flex items-center gap-2 cursor-pointer text-left ${
                            isSelected
                              ? "bg-blue-50 dark:bg-blue-950/60 border-[#0059bb] text-[#0059bb] dark:text-sky-300 shadow-2xs"
                              : "bg-slate-50 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300"
                          }`}
                        >
                          <div className="w-7 h-7 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                            {persona.id === "strict_interviewer" ? (
                              <Briefcase className="w-3.5 h-3.5 text-blue-600" />
                            ) : persona.id === "patient_tutor" ? (
                              <GraduationCap className="w-3.5 h-3.5 text-emerald-600" />
                            ) : persona.id === "challenging_debater" ? (
                              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                            ) : (
                              <Bot className="w-3.5 h-3.5 text-[#0059bb]" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold">{persona.name}</div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {persona.roleTitle}
                            </div>
                          </div>
                          {isSelected && <Check className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Modal Bottom Action */}
              <div className="px-3.5 py-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/90 flex items-center justify-end shrink-0">
                <button
                  type="button"
                  onClick={() => setShowTopicModal(false)}
                  className="h-9 px-4 rounded-xl bg-[#0059bb] hover:bg-[#004899] border-b-[3px] border-[#003b7e] active:translate-y-[1px] active:border-b-[2px] text-white text-xs font-extrabold transition-all cursor-pointer"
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
