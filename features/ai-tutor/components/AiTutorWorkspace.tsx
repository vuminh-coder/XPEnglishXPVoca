"use client";
import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { useUserStore } from "@/stores/userStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { useUiStore } from "@/stores/uiStore";
import { useAiSessionStore, getInitialTutorSessionProbe } from "@/stores/aiSessionStore";
import { motion, AnimatePresence } from "framer-motion";
import { UserAvatar } from "@/shared/components/feedback/UserAvatar";
import { speakLessonText } from "@/shared/utils/ttsEngine";
import { useStudyTimeTracker } from "@/shared/hooks/useStudyTimeTracker";
import { lookupWordDeep } from "@/features/vocabulary/data/deepDictionary";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import type { ChatMessage, Persona, SuggestedWord } from "../types";
import { PERSONAS } from "../data/personas";
import {
  evaluateTutorSession,
  fetchTutorHistorySessions,
  saveTutorResultSnapshot,
} from "../utils/evaluation";
import { AiTutorHistoryDrawer } from "./AiTutorHistoryDrawer";

import {
  Mic,
  Volume2,
  Sparkles,
  CheckCircle2,
  Shuffle,
  Bot,
  Square,
  Send,
  BookMarked,
  Bookmark,
  X,
  BookmarkCheck,
  Lightbulb,
  Check,
  RotateCcw,
  History,
} from "lucide-react";

let aiTutorMsgSeq = 0;
function createTutorMsgId(prefix: "user" | "ai"): string {
  return `${prefix}_${Date.now()}_${aiTutorMsgSeq++}_${Math.random().toString(36).slice(2, 7)}`;
}

function ensureUniqueMessageIds(msgs: ChatMessage[]): ChatMessage[] {
  const seenIds = new Set<string>();
  return msgs.map((m, index) => {
    let id = m.id;
    if (!id || seenIds.has(id)) {
      id = `${m.role || "msg"}_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 7)}`;
    }
    seenIds.add(id);
    return id === m.id ? m : { ...m, id };
  });
}

export default function AiTutorWorkspace() {
  const router = useRouter();
  const { user, awardXp } = useAuthStore();
  const { addToast } = useNotificationStore();
  const { setSidebarCollapsed } = useUiStore();

  // Session ID for current practice turn (Frame 0 Probe)
  const [sessionId, setSessionId] = useState<string>(() => {
    const probe = getInitialTutorSessionProbe();
    return probe?.sessionId || `ai_tutor_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  });
  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState(false);
  const [pastSessions, setPastSessions] = useState<any[]>([]);
  const [selectedPastSession, setSelectedPastSession] = useState<any | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // Persona & Voice Settings (Frame 0 Probe)
  const [currentPersona, setCurrentPersona] = useState<"emma" | "alex" | "chloe">(() => {
    const probe = getInitialTutorSessionProbe();
    if (probe?.personaId) return probe.personaId;
    if (typeof window !== "undefined") {
      const savedPersona = localStorage.getItem("xp_voca_ai_tutor_persona");
      if (savedPersona === "emma" || savedPersona === "alex" || savedPersona === "chloe") {
        return savedPersona;
      }
    }
    return "emma";
  });
  const [speechSpeed, setSpeechSpeed] = useState<number>(() => {
    const probe = getInitialTutorSessionProbe();
    if (probe?.speechSpeed) return probe.speechSpeed;
    if (typeof window !== "undefined") {
      const savedSpeed = localStorage.getItem("xp_voca_ai_tutor_speed");
      if (savedSpeed) {
        const num = parseFloat(savedSpeed);
        if (!isNaN(num) && num >= 0.5 && num <= 2.0) return num;
      }
    }
    return 1.0;
  });
  const [soundEnabled, setSoundEnabled] = useState(() => {
    const probe = getInitialTutorSessionProbe();
    return probe?.soundEnabled ?? true;
  });

  // Initial Welcome Message
  const initialWelcome = useMemo<ChatMessage>(
    () => ({
      id: "welcome",
      role: "ai",
      text: "Hello! I'm Emma, your AI Voice Tutor. Feel free to talk about anything on your mind today — from your hobbies to your work or daily life!",
      vietnameseTranslation:
        "Xin chào! Tôi là Emma, Gia sư Giọng nói AI của bạn. Hãy thoải mái trò chuyện về bất kỳ điều gì bạn muốn hôm nay — từ sở thích, công việc cho đến cuộc sống hàng ngày!",
      suggestedWords: [
        { word: "hobby", meaning: "sở thích" },
        { word: "routine", meaning: "thói quen" },
        { word: "experience", meaning: "trải nghiệm" },
      ],
      suggestedPhrases: [
        "I'd love to tell you about...",
        "To be honest, my favorite thing is...",
      ],
    }),
    []
  );

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const probe = getInitialTutorSessionProbe();
    if (probe?.messages && probe.messages.length > 0) {
      return ensureUniqueMessageIds(probe.messages as ChatMessage[]);
    }
    return [initialWelcome];
  });

  // Voice & Persistent Speech Recognition States
  const [isRecording, setIsRecording] = useState(false);
  const [spokenText, setSpokenText] = useState("");
  const isRecordingRef = useRef(false);
  const accumulatedTextRef = useRef("");
  const speechRecognitionRef = useRef<any>(null);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [showTranslations, setShowTranslations] = useState<{ [key: string]: boolean }>({});

  // Active turn suggestions (Frame 0 Probe)
  const [currentSuggestions, setCurrentSuggestions] = useState<{
    words: SuggestedWord[];
    phrases: string[];
  }>(() => {
    const probe = getInitialTutorSessionProbe();
    if (probe?.currentSuggestions && (probe.currentSuggestions.words?.length || probe.currentSuggestions.phrases?.length)) {
      return probe.currentSuggestions as { words: SuggestedWord[]; phrases: string[] };
    }
    return {
      words: initialWelcome.suggestedWords || [],
      phrases: initialWelcome.suggestedPhrases || [],
    };
  });

  // Selected word modal state for 1-Click Interactive Deep Dictionary
  const [selectedWordData, setSelectedWordData] = useState<{
    word: string;
    ipa?: string;
    meaning?: string;
    example?: string;
  } | null>(null);

  const [isFinishing, setIsFinishing] = useState(false);

  // Practice timer state (Frame 0 Probe)
  const [elapsedTime, setElapsedTime] = useState(() => {
    const probe = getInitialTutorSessionProbe();
    return probe?.elapsedTime ?? 0;
  });

  // Refs to avoid stale closures in syncActiveSessionToDb
  const sessionIdRef = useRef(sessionId);
  const elapsedTimeRef = useRef(elapsedTime);
  const currentPersonaRef = useRef(currentPersona);
  const hasUserInteractedRef = useRef(false);
  const activeTimeRef = useRef(0);
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Audio Spectrum Visualizer
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const [audioFrequencies, setAudioFrequencies] = useState<number[]>(
    new Array(16).fill(10)
  );
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => { sessionIdRef.current = sessionId; }, [sessionId]);
  useEffect(() => { elapsedTimeRef.current = elapsedTime; }, [elapsedTime]);
  useEffect(() => { currentPersonaRef.current = currentPersona; }, [currentPersona]);

  // Helper to sync in-progress session to DB & LocalStorage immediately
  const syncActiveSessionToDb = useCallback((newMessages: ChatMessage[], newElapsed?: number) => {
    const elapsed = newElapsed ?? elapsedTimeRef.current;
    const sid = sessionIdRef.current;
    const persona = currentPersonaRef.current;

    // Realtime RAM store sync
    useAiSessionStore.getState().setTutorSession({
      sessionId: sid,
      personaId: persona,
      messages: newMessages,
      elapsedTime: elapsed,
    });

    try {
      localStorage.setItem(
        "xp_active_tutor_session",
        JSON.stringify({
          sessionId: sid,
          personaId: persona,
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
        mode: "tutor",
        personaId: persona,
        messages: newMessages,
        timeSpentSeconds: elapsed,
        status: "IN_PROGRESS",
      }),
    }).catch(() => {});
  }, []);

  // Auto collapse sidebar when entering AI Tutor
  useEffect(() => {
    setSidebarCollapsed(true);
    return () => {
      setSidebarCollapsed(false);
    };
  }, [setSidebarCollapsed]);

  // Hydrate persona and speed settings from localStorage
  /* eslint-disable react-hooks/set-state-in-effect -- Hydrating UI state from localStorage on mount */
  useEffect(() => {
    try {
      const savedPersona = localStorage.getItem("xp_voca_ai_tutor_persona");
      if (savedPersona === "emma" || savedPersona === "alex" || savedPersona === "chloe") {
        setCurrentPersona(savedPersona);
      }
      const savedSpeed = localStorage.getItem("xp_voca_ai_tutor_speed");
      if (savedSpeed) {
        const num = parseFloat(savedSpeed);
        if (!isNaN(num) && num >= 0.5 && num <= 2.0) {
          setSpeechSpeed(num);
        }
      }
    } catch {}
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Hydrate active session from Database & LocalStorage on initial load
  /* eslint-disable react-hooks/set-state-in-effect -- Hydrating session state from localStorage/DB on mount */
  useEffect(() => {
    // 1. Immediate zero-latency fallback check
    const ramMessages = useAiSessionStore.getState().tutorSession?.messages;
    if (!ramMessages || ramMessages.length <= 1) {
      try {
        const localStr = localStorage.getItem("xp_active_tutor_session");
        if (localStr) {
          const parsed = JSON.parse(localStr);
          if (parsed.sessionId && Array.isArray(parsed.messages) && parsed.messages.length > 1) {
            setSessionId(parsed.sessionId);
            setMessages(ensureUniqueMessageIds(parsed.messages));
            if (parsed.personaId === "emma" || parsed.personaId === "alex" || parsed.personaId === "chloe") {
              setCurrentPersona(parsed.personaId);
            }
            if (typeof parsed.elapsedTime === "number") {
              setElapsedTime(parsed.elapsedTime);
            }
          }
        }
      } catch {}
    }

    // 2. Authoritative sync from backend
    fetch("/api/ai/sessions?mode=tutor&status=active")
      .then((res) => res.json())
      .then((data) => {
        // Don't overwrite if user has already started interacting
        if (hasUserInteractedRef.current) return;

        if (
          data.success &&
          data.activeSession &&
          Array.isArray(data.activeSession.messages) &&
          data.activeSession.messages.length > 1 &&
          data.activeSession.messages.some((m: any) => m.role === "user")
        ) {
          const act = data.activeSession;
          const currentCount = useAiSessionStore.getState().tutorSession?.messages?.length || 0;
          if (act.messages.length > currentCount) {
            setSessionId(act.sessionId);
            setMessages(ensureUniqueMessageIds(act.messages));
            if (act.personaId === "emma" || act.personaId === "alex" || act.personaId === "chloe") {
              setCurrentPersona(act.personaId);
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
            useAiSessionStore.getState().setTutorSession({
              sessionId: act.sessionId,
              personaId: act.personaId,
              messages: act.messages,
              elapsedTime: act.timeSpentSeconds,
            });
            addToast({
              type: "info",
              title: "Khôi phục buổi trò chuyện ✨",
              message: "Đã tải lại toàn bộ kịch bản luyện nói dở dang của bạn.",
            });
          }
        }
      })
      .catch((err) => console.warn("[AiTutor] Active session hydration notice:", err));
  }, [addToast]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Fetch past session history from API / local fallback
  const fetchSessionHistory = async () => {
    setIsLoadingHistory(true);
    try {
      setPastSessions(await fetchTutorHistorySessions());
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleOpenHistoryDrawer = () => {
    setIsHistoryDrawerOpen(true);
    fetchSessionHistory();
  };

  const handleSelectPersona = (id: "emma" | "alex" | "chloe") => {
    setCurrentPersona(id);
    useAiSessionStore.getState().setTutorSession({ personaId: id });
    try {
      localStorage.setItem("xp_voca_ai_tutor_persona", id);
    } catch {}
  };

  const handleSelectSpeed = (spd: number) => {
    setSpeechSpeed(spd);
    useAiSessionStore.getState().setTutorSession({ speechSpeed: spd });
    try {
      localStorage.setItem("xp_voca_ai_tutor_speed", String(spd));
    } catch {}
  };

  // Real-time backend practice time tracker
  useStudyTimeTracker("speaking", {
    activeCondition: !isFinishing,
  });

  // Auto-track study time
  useEffect(() => {
    if (isFinishing) return;

    const timer = setInterval(() => {
      setElapsedTime((prev) => {
        const next = prev + 1;
        useAiSessionStore.getState().setTutorSession({ elapsedTime: next });
        return next;
      });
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
  }, [isFinishing]);

  // Auto-scroll chat
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, spokenText, loading]);

  const activePersonaObj =
    PERSONAS.find((p) => p.id === currentPersona) || PERSONAS[0];

  const toggleTranslation = (msgId: string) => {
    setShowTranslations((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  const speakText = (
    text: string,
    customSpeed?: number,
    targetPersona?: Persona
  ) => {
    if (!soundEnabled || !text) return;
    const persona = targetPersona || activePersonaObj;
    setIsSpeaking(true);
    speakLessonText(text, {
      lessonId: `ai_tutor_${persona.id}`,
      speakerIndex: persona.speakerIndex,
      accent: persona.accent,
      rate: customSpeed || speechSpeed,
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const handleCycleNextPersona = () => {
    const personaIds: ("emma" | "alex" | "chloe")[] = ["emma", "alex", "chloe"];
    const currentIndex = personaIds.indexOf(currentPersona);
    const nextIndex = (currentIndex + 1) % personaIds.length;
    const nextId = personaIds[nextIndex];
    handleSelectPersona(nextId);

    const nextPersona = PERSONAS.find((p) => p.id === nextId);
    if (nextPersona) {
      addToast({
        type: "info",
        title: `Đổi giọng: ${nextPersona.name} - ${nextPersona.countryName} ${nextPersona.flag}`,
        message: `${nextPersona.role} • Giọng chuẩn ${nextPersona.accent}`,
      });
      if (soundEnabled) {
        speakText(
          `Hello! I'm ${nextPersona.name}. Let's practice English together!`,
          speechSpeed,
          nextPersona
        );
      }
    }
  };

  // 1-Click Interactive Dictionary with lookupWordDeep & Contextual Suggestions
  const handleWordClick = (rawWord: string) => {
    const cleanWord = rawWord.replace(/[^a-zA-Z]/g, "").toLowerCase();
    if (!cleanWord || cleanWord.length < 2) return;

    speakText(cleanWord);

    const deepDef = lookupWordDeep(cleanWord);
    const matchedSuggestion = currentSuggestions.words.find(
      (w) => w.word.toLowerCase() === cleanWord
    );
    const rawMeaning =
      matchedSuggestion?.meaning &&
      deepDef.meaning.includes("Từ vựng giao tiếp")
        ? matchedSuggestion.meaning
        : deepDef.meaning ||
          matchedSuggestion?.meaning ||
          "Từ vựng tiếng Anh thông dụng";
    const cleanMeaning = rawMeaning.replace(/\s*\([^)]*\)/g, "").trim();
    const cleanIpa = (deepDef.ipa || `/${cleanWord}/`)
      .replace(/[()]/g, "")
      .trim();
    setSelectedWordData({
      word: cleanWord,
      ipa: cleanIpa,
      meaning: cleanMeaning,
      example:
        deepDef.example ||
        `Luyện nói thực tế với từ "${cleanWord}" trong hội thoại.`,
    });
  };

  const handleSelectStarterPhrase = (phrase: string) => {
    speakText(phrase);
    const cleaned = phrase.replace(/\.{2,}$/, "").trim();
    setSpokenText((prev) => (prev.trim() ? prev : `${cleaned} `));
  };

  const handleSaveWordToVocab = async () => {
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
  };

  // Audio Visualizer Loop
  const startAudioVisualizer = async () => {
    try {
      if (!audioContextRef.current) {
        const AudioContextClass =
          window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContextClass) {
          audioContextRef.current = new AudioContextClass();
        }
      }

      if (audioContextRef.current?.state === "suspended") {
        await audioContextRef.current.resume();
      }

      if (!micStreamRef.current && navigator.mediaDevices?.getUserMedia) {
        micStreamRef.current = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
      }

      if (audioContextRef.current && micStreamRef.current) {
        const source = audioContextRef.current.createMediaStreamSource(
          micStreamRef.current
        );
        const analyser = audioContextRef.current.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);
        analyserRef.current = analyser;

        const updateFrequencies = () => {
          if (analyserRef.current) {
            const dataArray = new Uint8Array(
              analyserRef.current.frequencyBinCount
            );
            analyserRef.current.getByteFrequencyData(dataArray);
            const freqs = Array.from(dataArray.slice(0, 16)).map((v) =>
              Math.max(10, Math.min(100, Math.round((v / 255) * 100)))
            );
            setAudioFrequencies(freqs);
          }
          animationFrameRef.current = requestAnimationFrame(updateFrequencies);
        };
        updateFrequencies();
      }
    } catch (err) {
      console.warn("Audio visualizer notice:", err);
      const synthetic = () => {
        setAudioFrequencies(
          Array.from({ length: 16 }).map(
            () => Math.floor(Math.random() * 70) + 20
          )
        );
        animationFrameRef.current = requestAnimationFrame(synthetic);
      };
      synthetic();
    }
  };

  const stopAudioVisualizer = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    setAudioFrequencies(new Array(16).fill(10));
  };

  // Continuous Speech Recognition Engine
  const startRecording = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      addToast({
        type: "error",
        title: "Trình duyệt không hỗ trợ Web Speech API",
        message:
          "Vui lòng sử dụng Google Chrome, Edge hoặc Safari để luyện nói trực tiếp qua Micro.",
      });
      return;
    }

    try {
      if (speechRecognitionRef.current) {
        try {
          speechRecognitionRef.current.stop();
        } catch {}
      }

      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.continuous = true;
      recognition.interimResults = true;

      accumulatedTextRef.current = spokenText.trim()
        ? spokenText.trim() + " "
        : "";

      recognition.onstart = () => {
        setIsRecording(true);
        isRecordingRef.current = true;
        setRecordingTime(0);
        recordingTimerRef.current = setInterval(() => {
          setRecordingTime((prev) => prev + 1);
        }, 1000);
        startAudioVisualizer();
      };

      recognition.onresult = (event: any) => {
        let currentInterim = "";
        let newFinals = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            newFinals += transcript + " ";
          } else {
            currentInterim += transcript;
          }
        }

        if (newFinals) {
          accumulatedTextRef.current += newFinals;
        }

        const fullRecognized = (
          accumulatedTextRef.current + currentInterim
        ).trim();
        setSpokenText(fullRecognized);
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition event:", event.error);
      };

      recognition.onend = () => {
        if (isRecordingRef.current) {
          try {
            recognition.start();
          } catch {
            stopRecordingOnly();
          }
        } else {
          stopRecordingOnly();
        }
      };

      speechRecognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.error("Speech Recognition initialization error:", e);
      addToast({
        type: "error",
        title: "Không thể kích hoạt Micro",
        message:
          "Hãy cấp quyền Micro trong trình duyệt của bạn để trò chuyện cùng Gia sư AI.",
      });
    }
  };

  const stopRecordingOnly = () => {
    isRecordingRef.current = false;
    setIsRecording(false);
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    stopAudioVisualizer();
    if (speechRecognitionRef.current) {
      try {
        speechRecognitionRef.current.stop();
      } catch {}
      speechRecognitionRef.current = null;
    }
  };

  const handleResetSpeech = () => {
    accumulatedTextRef.current = "";
    setSpokenText("");
  };

  // Send User Message & Trigger Real Gemini AI
  const handleSendSpokenSpeech = async () => {
    const textToSend = spokenText.trim();
    if (!textToSend || loading) return;

    stopRecordingOnly();
    accumulatedTextRef.current = "";
    setSpokenText("");

    const userMsgId = createTutorMsgId("user");
    const userMessage: ChatMessage = {
      id: userMsgId,
      role: "user",
      text: textToSend,
      pronunciationScore: 90 + (textToSend.length % 8),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    hasUserInteractedRef.current = true; // BUG #5 FIX: Mark user has interacted
    syncActiveSessionToDb(updatedMessages);
    setLoading(true);

    try {
      const response = await fetch("/api/ai/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          persona: currentPersona,
          speed: speechSpeed,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      if (!response.ok) {
        throw new Error("AI response failed");
      }

      const data = await response.json();

      let currentList = updatedMessages;
      if (data.grammarCorrection || data.betterPhrasing) {
        currentList = currentList.map((m) =>
          m.id === userMsgId
            ? {
                ...m,
                grammarCorrection: data.grammarCorrection,
                betterPhrasing: data.betterPhrasing,
              }
            : m
        );
        setMessages(currentList);
      }

      if (data.reply) {
        const aiMsg: ChatMessage = {
          id: createTutorMsgId("ai"),
          role: "ai",
          text: data.reply,
          vietnameseTranslation: data.vietnameseTranslation,
          suggestedWords: (data.suggestedWords || []).slice(0, 3),
          suggestedPhrases: (data.suggestedPhrases || []).slice(0, 2),
        };

        const finalMessages = [...currentList, aiMsg];
        setMessages(finalMessages);
        syncActiveSessionToDb(finalMessages);
        speakText(data.reply);

        if (aiMsg.suggestedWords && aiMsg.suggestedWords.length > 0) {
          setCurrentSuggestions({
            words: aiMsg.suggestedWords,
            phrases: aiMsg.suggestedPhrases || [],
          });
        }

        awardXp(15, "speaking");
      }
    } catch (e) {
      console.error(e);
      const fallbackReply = `That sounds really interesting! Tell me more about what you think.`;
      const fallbackVi = `Nghe thật thú vị! Hãy kể thêm cho tôi nghe về suy nghĩ của bạn nhé.`;

      const aiMsg: ChatMessage = {
        id: createTutorMsgId("ai"),
        role: "ai",
        text: fallbackReply,
        vietnameseTranslation: fallbackVi,
        suggestedWords: [
          { word: "perspective", meaning: "góc nhìn" },
          { word: "experience", meaning: "trải nghiệm" },
          { word: "specifically", meaning: "cụ thể là" },
        ],
        suggestedPhrases: [
          "From my point of view...",
          "The main reason is that...",
        ],
      };
      const fallbackMessages = [...updatedMessages, aiMsg];
      setMessages(fallbackMessages);
      syncActiveSessionToDb(fallbackMessages);
      speakText(fallbackReply);
      setCurrentSuggestions({
        words: aiMsg.suggestedWords || [],
        phrases: aiMsg.suggestedPhrases || [],
      });
    } finally {
      setLoading(false);
    }
  };

  // Session Statistics & Dynamic Voice Evaluation
  const userTurnsCount = useMemo(
    () => messages.filter((m) => m.role === "user").length,
    [messages]
  );

  const sessionEvaluation = useMemo(
    () => evaluateTutorSession(messages, currentPersona),
    [messages, currentPersona]
  );

  const handleFinishConversation = async () => {
    if (isFinishing) return;
    if (userTurnsCount === 0) {
      addToast({
        type: "warning",
        title: "Chưa có dữ liệu trò chuyện 🎙️",
        message:
          "Bạn hãy nói ít nhất 1 câu để Huấn luyện viên có dữ liệu đánh giá và chấm điểm nhé!",
      });
      return;
    }

    if (isRecording) {
      stopRecordingOnly();
    }
    setIsFinishing(true);
    setSelectedWordData(null);

    const evaluation = sessionEvaluation;
    const targetSessionId = sessionId;
    saveTutorResultSnapshot({
      sessionId: targetSessionId,
      personaId: currentPersona,
      messages,
      elapsedTime,
      createdAt: new Date().toISOString(),
      evaluation,
    });

    awardXp(evaluation.xpAward, "speaking");
    useAiSessionStore.getState().resetTutorSession();
    try {
      localStorage.removeItem("xp_active_tutor_session");
    } catch {}

    // Persist full practice transcript & scorecard to PostgreSQL Neon ai_practice_sessions
    try {
      await fetch("/api/ai/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: targetSessionId,
          mode: "tutor",
          personaId: currentPersona,
          messages,
          overallScore: evaluation.overallScore,
          grade: evaluation.grade,
          evaluationMetrics: {
            pronunciationScore: evaluation.pronunciationScore,
            fluencyScore: evaluation.fluencyScore,
            intonationScore: evaluation.intonationScore,
            grammarScore: evaluation.grammarScore,
            coachFeedback: evaluation.coachFeedback,
          },
          timeSpentSeconds: elapsedTime,
          xpEarned: evaluation.xpAward,
          status: "COMPLETED",
        }),
      });
    } catch (err) {
      console.warn("Could not save session to server:", err);
    }

    router.push(`/ai/tutor/result?sessionId=${encodeURIComponent(targetSessionId)}`);
  };

  const handleMicrophoneToggle = () => {
    if (isRecording) {
      if (spokenText.trim()) {
        handleSendSpokenSpeech();
      } else {
        stopRecordingOnly();
      }
    } else {
      startRecording();
    }
  };

  return (
    <div suppressHydrationWarning className="w-full h-[100dvh] max-h-[100dvh] overflow-hidden bg-[#f8fafc] dark:bg-slate-950 flex flex-col font-sans select-none">
      {/* 1. APP TOP HEADER (MOBILE ONLY < 1024px — HIDDEN ON DESKTOP) */}
      <AppTopHeader
        className="lg:hidden"
        showGamificationStats={false}
        customMobileSearchReplacement={
          <button
            type="button"
            onClick={handleOpenHistoryDrawer}
            className="lg:hidden h-8 px-2.5 rounded-lg text-slate-700 hover:text-[#0059bb] hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer shrink-0"
            title="Lịch sử buổi học"
            aria-label="Lịch sử buổi học"
          >
            <History className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400 shrink-0" />
            <span>Lịch sử</span>
          </button>
        }
      />

      {/* 2. MAIN STUDIO WORKSPACE CANVAS (BORDERLESS FULL-VIEWPORT ON DESKTOP & DOCKED ABOVE BOTTOMNAV ON MOBILE) */}
      <div className="flex-1 w-full flex flex-col min-h-0 overflow-hidden pb-[50px] md:pb-0">
        {/* ===== BORDERLESS CHAT CANVAS + RIGHT UTILITY RAIL ===== */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row min-w-0 overflow-hidden">
            {/* CỘT TRÁI: BORDERLESS CHAT CANVAS (SOFT SLATE BACKDROP + EDITORIAL STREAM) */}
            <section className="flex-1 min-w-0 h-full min-h-0 flex flex-col bg-[#f8fafc] dark:bg-slate-950 relative overflow-hidden">
              {/* Flat Top Bar Sticky Across Chat Canvas */}
              <div className="border-b border-slate-200/80 dark:border-slate-800/80 px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 shrink-0 bg-white dark:bg-slate-900">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative shrink-0">
                      <span className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#0059bb] dark:text-sky-300 font-bold text-xs font-mono border border-blue-200/80 dark:border-blue-800/50 flex items-center justify-center">
                        {activePersonaObj.countryCode}
                      </span>
                      <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white dark:border-slate-950" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white font-display truncate">
                          {activePersonaObj.name}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap flex items-center gap-1">
                        <span className="sm:hidden">
                          {activePersonaObj.countryName}
                        </span>
                        <span className="hidden sm:inline">
                          {activePersonaObj.role}
                        </span>
                        <span>•</span>
                        <span className="hidden lg:inline">{speechSpeed}x</span>
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectSpeed(
                              speechSpeed === 1.0
                                ? 1.25
                                : speechSpeed === 1.25
                                ? 0.75
                                : 1.0
                            )
                          }
                          className="lg:hidden font-bold text-[#0059bb] dark:text-sky-400 hover:underline cursor-pointer"
                          title="Nhấn để chuyển nhanh tốc độ nói (0.75x / 1x / 1.25x)"
                        >
                          {speechSpeed}x
                        </button>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    {/* 1. Nút Lịch Sử (Hiện trên Desktop >= lg; Mobile đã có trên AppTopHeader) */}
                    <button
                      type="button"
                      onClick={handleOpenHistoryDrawer}
                      className="hidden lg:inline-flex h-8 sm:h-9 px-3 rounded-xl text-slate-600 hover:text-[#0059bb] hover:bg-slate-100 dark:text-slate-300 dark:hover:text-sky-400 dark:hover:bg-slate-800 text-xs font-bold items-center justify-center gap-1.5 cursor-pointer transition-colors shrink-0"
                      title="Xem lại lịch sử các buổi học trước"
                    >
                      <History className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400 shrink-0" />
                      <span>Lịch sử</span>
                    </button>

                    {/* 2. Nút Chấm Điểm (Khối nổi 3D đồng bộ nút Học ngay, điều hướng sang /ai/tutor/result) */}
                    <div className="shrink-0">
                      <button
                        type="button"
                        onClick={handleFinishConversation}
                        disabled={isFinishing}
                        className="h-8 sm:h-9 px-2.5 sm:px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-70 dark:bg-emerald-600/90 dark:hover:bg-emerald-600 border-b-[3px] border-emerald-800 active:translate-y-[1px] active:border-b-[2px] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer disabled:cursor-wait"
                        title="Hoàn thành và chuyển đến trang đánh giá chi tiết"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.4] shrink-0 text-white" />
                        <span>{isFinishing ? "Đang chấm..." : "Chấm điểm"}</span>
                      </button>
                    </div>

                    {/* 4. Nút Đổi Giọng Nói: Khối nổi 3D Royal Blue (#0059bb) */}
                    <button
                      type="button"
                      onClick={handleCycleNextPersona}
                      className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl text-xs font-extrabold bg-[#0059bb] hover:bg-[#004899] dark:bg-[#0059bb] dark:hover:bg-blue-600 border-b-[3px] border-[#003b7e] active:translate-y-[1px] active:border-b-[2px] text-white transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                      title={`Đang là ${activePersonaObj.name} - ${activePersonaObj.countryName} • Bấm để đổi ngay sang giọng tiếp theo`}
                    >
                      <Shuffle className="w-3.5 h-3.5 text-white stroke-[2.2] shrink-0" />
                      <span>Đổi giọng</span>
                    </button>
                  </div>
                </div>

                {/* Borderless Centered Conversation Stream */}
                <div className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-6 scrollbar-thin overscroll-contain">
                  <div
                    className={`w-full max-w-3xl mx-auto flex flex-col min-h-full py-5 sm:py-7 ${
                      messages.length <= 1 ? "justify-center" : "space-y-4 sm:space-y-5"
                    }`}
                  >
                  {messages.length === 1 && (
                    <div className="mb-5 pb-4 border-b border-slate-200/75 dark:border-slate-800/80 flex items-center justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0059bb] dark:text-sky-400">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Gia sư phản xạ 1-1 • {activePersonaObj.accent}</span>
                        </div>
                        <h1 className="text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-white font-display tracking-tight">
                          Trò chuyện cùng {activePersonaObj.name}
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
                          Bấm Micro để luyện nói trực tiếp hoặc chọn một câu mở đầu gợi ý bên dưới.
                        </p>
                      </div>
                      <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 shrink-0 shadow-2xs">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span>Sẵn sàng nghe</span>
                      </div>
                    </div>
                  )}

                  {messages.map((msg, idx) => {
                    const isAi = msg.role === "ai";
                    const isTranslated = showTranslations[msg.id];

                    return (
                      <div
                        key={`${msg.id || "msg"}_${idx}`}
                        className={`flex items-start gap-2.5 sm:gap-3 ${
                          isAi ? "justify-start" : "justify-end"
                        }`}
                      >
                        {isAi && (
                          <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#0059bb] dark:text-sky-400 flex items-center justify-center shrink-0 mt-0.5 border border-blue-200/80 dark:border-blue-800/50 shadow-2xs text-xs font-mono font-bold">
                            <span>{activePersonaObj.countryCode}</span>
                          </div>
                        )}

                        <div
                          className={`space-y-1.5 max-w-[90%] sm:max-w-[82%] ${
                            isAi ? "w-fit" : "items-end flex flex-col ml-auto w-fit"
                          }`}
                        >
                          {/* Chat Bubble on Warm Cream Canvas */}
                          <div
                            className={`p-3.5 sm:p-4 rounded-2xl text-xs sm:text-sm font-medium leading-relaxed transition-all w-fit ${
                              isAi
                                ? "bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs text-slate-900 dark:text-white rounded-tl-xs"
                                : "bg-gradient-to-r from-[#0059bb] to-blue-600 text-white shadow-xs rounded-tr-xs"
                            }`}
                          >
                            {/* Word-by-word 1-Click Interactive Text Rendering for AI */}
                            {isAi ? (
                              <div className="flex flex-wrap gap-1 leading-relaxed">
                                {msg.text.split(" ").map((w, idx) => (
                                  <span
                                    key={idx}
                                    onClick={() => handleWordClick(w)}
                                    className="cursor-pointer hover:bg-blue-100 dark:hover:bg-sky-400/20 hover:text-[#0059bb] dark:hover:text-sky-300 rounded px-0.5 py-0.2 transition-colors font-medium text-xs sm:text-sm"
                                  >
                                    {w}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs sm:text-sm">{msg.text}</p>
                            )}

                            {/* Vietnamese Translation Display */}
                            {isTranslated && msg.vietnameseTranslation && (
                              <div className="mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-start gap-1.5">
                                <span className="shrink-0 text-[#0059bb] dark:text-sky-400 font-bold font-mono">
                                  [Dịch]
                                </span>
                                <span>{msg.vietnameseTranslation}</span>
                              </div>
                            )}
                          </div>

                          {/* AI Grammar Correction Card */}
                          {!isAi &&
                            (msg.grammarCorrection?.hasError ||
                              msg.betterPhrasing) && (
                              <div className="p-3 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-xs space-y-2 text-left w-full shadow-2xs">
                                {msg.grammarCorrection?.hasError && (
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                                      <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                                      <span>Sửa ngữ pháp:</span>
                                    </div>
                                    <div className="flex items-center flex-wrap gap-1.5 text-xs font-semibold">
                                      <span className="line-through text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded-md border border-rose-200/60 dark:border-rose-900/30">
                                        {msg.grammarCorrection.original}
                                      </span>
                                      <span className="text-slate-400 dark:text-slate-500 font-bold">
                                        ➔
                                      </span>
                                      <span className="font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md border border-emerald-200/60 dark:border-emerald-900/30">
                                        {msg.grammarCorrection.corrected}
                                      </span>
                                    </div>
                                    {msg.grammarCorrection.explanation && (
                                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 pt-0.5">
                                        {msg.grammarCorrection.explanation
                                          .replace(/^\((.*)\)$/, "$1")
                                          .trim()}
                                      </p>
                                    )}
                                  </div>
                                )}

                                {msg.betterPhrasing && (
                                  <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700 space-y-1">
                                    <div className="flex items-center gap-1 text-xs font-bold text-[#0059bb] dark:text-sky-400">
                                      <Sparkles className="w-3.5 h-3.5 text-[#0059bb]" />
                                      <span>Diễn đạt tự nhiên hơn:</span>
                                    </div>
                                    <div className="flex items-center justify-between gap-2">
                                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                        "
                                        {msg.betterPhrasing
                                          .replace(/^["']|["']$/g, "")
                                          .replace(
                                            /^(A more natural way to say that (would be|is)|You could say|A better phrasing is|Try saying),?\s*/i,
                                            ""
                                          )
                                          .replace(/^["']|["']$/g, "")}
                                        "
                                      </p>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          speakText(
                                            msg.betterPhrasing
                                              ?.replace(/^["']|["']$/g, "")
                                              .replace(
                                                /^(A more natural way to say that (would be|is)|You could say|A better phrasing is|Try saying),?\s*/i,
                                                ""
                                              )
                                              .replace(/^["']|["']$/g, "") || ""
                                          )
                                        }
                                        className="p-1 rounded text-slate-400 hover:text-[#0059bb] dark:hover:text-sky-400 transition-colors shrink-0 cursor-pointer"
                                        title="Nghe phát âm câu tự nhiên"
                                      >
                                        <Volume2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}

                          {/* AI Action Strip */}
                          {isAi && (
                            <div className="flex items-center gap-3 px-1">
                              <button
                                type="button"
                                onClick={() => speakText(msg.text)}
                                className="text-xs font-bold text-slate-600 hover:text-[#0059bb] dark:text-slate-300 dark:hover:text-sky-400 flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                <Volume2 className="w-3.5 h-3.5 text-[#0059bb]" /> Nghe lại
                              </button>
                              {msg.vietnameseTranslation && (
                                <button
                                  type="button"
                                  onClick={() => toggleTranslation(msg.id)}
                                  className="text-xs font-bold text-slate-600 hover:text-[#0059bb] dark:text-slate-300 dark:hover:text-sky-400 cursor-pointer"
                                >
                                  {isTranslated ? "Ẩn dịch" : "Xem bản dịch"}
                                </button>
                              )}
                            </div>
                          )}
                        </div>

                        {!isAi && (
                          <UserAvatar
                            avatar={(user as any)?.avatar}
                            avatarUrl={(user as any)?.avatarUrl}
                            imageUrl={user?.imageUrl}
                            emoji={user?.avatarEmoji}
                            name={
                              user?.fullName ||
                              user?.username ||
                              user?.email
                            }
                            size="w-8 h-8"
                            className="mt-0.5 shrink-0"
                          />
                        )}
                      </div>
                    );
                  })}

                  {loading && (
                    <div className="flex items-center gap-2.5 p-3 rounded-xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200/60 dark:border-purple-800/40 text-purple-700 dark:text-purple-300 text-xs font-bold w-fit shadow-2xs">
                      <div className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: "0ms" }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: "150ms" }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: "300ms" }} />
                      </div>
                      <span>{activePersonaObj.name} đang suy nghĩ phản hồi...</span>
                    </div>
                  )}
                  <div ref={chatBottomRef} />
                  </div>
                </div>

                {/* Single-Layer Floating Pill Composer Dock + Inline Suggestion Strip Right Above Input (Desktop & Mobile) */}
                <div className="px-3 sm:px-6 pb-2.5 sm:pb-4 pt-2 bg-gradient-to-t from-[#f8fafc] via-[#f8fafc]/95 to-transparent dark:from-slate-950 dark:via-slate-950/95 shrink-0">
                  <div className="w-full max-w-3xl mx-auto space-y-2">
                    {(currentSuggestions.phrases.length > 0 ||
                      currentSuggestions.words.length > 0) && (
                      <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto hide-scrollbar text-xs px-0.5 py-0.5">
                        <span className="inline-flex items-center gap-1 font-bold text-[#0059bb] dark:text-sky-400 shrink-0 select-none">
                          <Sparkles className="w-3.5 h-3.5 shrink-0" />
                          <span>Gợi ý:</span>
                        </span>
                        {currentSuggestions.phrases.slice(0, 2).map((phrase, idx) => (
                          <button
                            key={`dock_p_${idx}`}
                            type="button"
                            onClick={() => handleSelectStarterPhrase(phrase)}
                            className="px-2.5 py-1 rounded-full bg-white hover:bg-blue-50 dark:bg-slate-900 dark:hover:bg-blue-950/50 text-slate-700 hover:text-[#0059bb] dark:text-slate-200 dark:hover:text-sky-300 text-xs font-semibold transition-colors cursor-pointer shrink-0 shadow-2xs max-w-[230px] sm:max-w-[280px] truncate"
                            title={`Nghe & điền câu gợi ý: ${phrase}`}
                          >
                            "{phrase}"
                          </button>
                        ))}
                        {currentSuggestions.words.slice(0, 3).map((w, idx) => (
                          <button
                            key={`dock_w_${idx}`}
                            type="button"
                            onClick={() => handleWordClick(w.word)}
                            className="px-2 py-1 rounded-full hover:bg-amber-50 dark:hover:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-xs font-bold transition-colors cursor-pointer shrink-0 inline-flex items-center gap-1"
                            title={`Tra từ & nghe phát âm: ${w.word}`}
                          >
                            <Volume2 className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                            <span>{w.word}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-2 p-1.5 sm:p-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-md focus-within:border-[#0059bb] focus-within:ring-2 focus-within:ring-[#0059bb]/15 transition-all">
                      {/* Nút Micro Toggle-to-Send (Khối nổi 3D Primary CTA) */}
                      <button
                        type="button"
                        onClick={handleMicrophoneToggle}
                        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-full flex items-center justify-center transition-all shrink-0 cursor-pointer ${
                          isRecording
                            ? "bg-rose-500 border-b-[3px] border-rose-700 text-white animate-pulse ring-4 ring-rose-500/25 shadow-sm"
                            : spokenText.trim()
                            ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 border-b-[3px] border-b-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:border-b-slate-950 active:translate-y-[1px] active:border-b-[2px]"
                            : "bg-[#0059bb] hover:bg-[#004899] border-b-[3px] border-[#003b7e] active:translate-y-[1px] active:border-b-[2px] text-white shadow-sm"
                        }`}
                        title={
                          isRecording
                            ? "Đang thu âm • Bấm lại nút Micro để DỪNG VÀ TỰ ĐỘNG GỬI ĐI"
                            : spokenText.trim()
                            ? "Bấm để thu âm bổ sung"
                            : "Nhấn nút Micro và bắt đầu nói tiếng Anh"
                        }
                      >
                        {isRecording ? (
                          <Square className="w-4 h-4 fill-white" />
                        ) : (
                          <Mic className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2.2]" />
                        )}
                      </button>

                      {/* Borderless Input Inside Unified Composer Pill */}
                      <div className="relative flex-1 min-w-0">
                        <label htmlFor="ai-tutor-composer-input" className="sr-only">
                          Nhập hoặc nói tiếng Anh với gia sư AI
                        </label>
                        <input
                          id="ai-tutor-composer-input"
                          type="text"
                          readOnly={isRecording}
                          onChange={(e) => setSpokenText(e.target.value)}
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (
                              e.key === "Enter" &&
                              spokenText.trim() &&
                              !loading
                            ) {
                              e.preventDefault();
                              handleSendSpokenSpeech();
                            }
                          }}
                          placeholder={
                            loading
                              ? "Gia sư AI đang phản hồi..."
                              : isRecording
                              ? `🔴 Đang nghe (00:${
                                  recordingTime < 10
                                    ? `0${recordingTime}`
                                    : recordingTime
                                })...`
                              : spokenText
                              ? "Chỉnh sửa hoặc bấm Gửi"
                              : "Nhấn Micro nói hoặc nhập..."
                          }
                          value={spokenText}
                          className={`w-full h-9 sm:h-10 bg-transparent border-0 pl-1.5 sm:pl-2 ${
                            spokenText ? "pr-7" : "pr-2"
                          } text-xs sm:text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none`}
                        />
                        {spokenText && (
                          <button
                            type="button"
                            onClick={handleResetSpeech}
                            className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-500 transition-colors p-1 cursor-pointer"
                            title="Xóa đoạn vừa nói để nói lại (Làm mới)"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Nút Gửi (Khối nổi 3D rõ động từ hành động theo Rule 19) */}
                      <button
                        type="button"
                        onClick={handleSendSpokenSpeech}
                        disabled={!spokenText.trim() || loading}
                        className={`h-9 sm:h-10 px-3 sm:px-4 rounded-xl text-xs sm:text-sm flex items-center gap-1.5 shrink-0 transition-all ${
                          spokenText.trim() && !loading
                            ? "bg-[#0059bb] hover:bg-[#004899] border-b-[3px] border-[#003b7e] active:translate-y-[1px] active:border-b-[2px] text-white font-extrabold shadow-xs cursor-pointer"
                            : "bg-slate-100 dark:bg-slate-800 border border-slate-200/80 border-b-[2px] border-b-slate-300/80 dark:border-slate-700 text-slate-400 font-bold opacity-60 cursor-not-allowed"
                        }`}
                        title="Gửi câu nói đến Gia sư AI (Phím Enter)"
                      >
                        <Send className="w-3.5 h-3.5 stroke-[2] shrink-0" />
                        <span>Gửi</span>
                      </button>
                    </div>
                    <p className="hidden sm:block text-center text-[11px] font-medium text-slate-400 dark:text-slate-500 mt-1.5">
                      Bấm vào bất kỳ từ nào trong lời gia sư để nghe phát âm & tra từ điển tức thì
                    </p>
                  </div>
                </div>
            </section>

            {/* CỘT PHẢI: BORDERLESS UTILITY RAIL BÁM CẠNH PHẢI (3 NHÓM GỌN GÀNG, BỎ KHỐI LỒNG) */}
            <aside className="hidden lg:flex lg:w-[288px] xl:w-[304px] shrink-0 flex-col h-full min-h-0 border-l border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 overflow-y-auto scrollbar-thin p-4 xl:p-5 gap-6">
                {/* 1. GIA SƯ AI & SPEED DOCK */}
                <div className="space-y-2.5 shrink-0">
                  <div className="flex items-center justify-between gap-2 pb-0.5">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[#0059bb] dark:text-sky-400 font-display flex items-center gap-1.5 shrink-0">
                      <Bot className="w-3.5 h-3.5 text-[#0059bb]" /> GIA SƯ AI
                    </h2>
                    {/* Speed Dock Pill */}
                    <div className="p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 inline-flex items-center gap-0.5 shrink-0">
                      {[0.75, 1.0, 1.25].map((spd) => (
                        <button
                          key={spd}
                          type="button"
                          onClick={() => handleSelectSpeed(spd)}
                          className={`px-2 py-0.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                            speechSpeed === spd
                              ? "bg-white dark:bg-slate-900 text-[#0059bb] dark:text-sky-300 shadow-2xs font-extrabold"
                              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                          }`}
                        >
                          {spd}x
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Borderless Persona List Rows (Only Active Item Has Soft Fill) */}
                  <div className="space-y-1">
                    {PERSONAS.map((p) => {
                      const isActive = currentPersona === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleSelectPersona(p.id)}
                          className={`w-full text-left px-2.5 py-2 rounded-xl transition-all flex items-center justify-between gap-2 cursor-pointer ${
                            isActive
                              ? "bg-blue-50/90 dark:bg-blue-950/50 text-[#0059bb] dark:text-sky-300 font-bold"
                              : "bg-transparent hover:bg-slate-100/80 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-8 h-8 rounded-full flex items-center justify-center font-mono font-bold text-xs shrink-0 ${
                                isActive
                                  ? "bg-[#0059bb] text-white shadow-2xs"
                                  : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                              }`}
                            >
                              {p.countryCode}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs sm:text-[13px] font-bold font-display truncate text-slate-900 dark:text-white flex items-center gap-1">
                                <span>{p.name}</span>
                                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                  - {p.countryName}
                                </span>
                              </div>
                              <div className="text-[11.5px] text-slate-600 dark:text-slate-300 font-medium truncate">
                                {p.role}
                              </div>
                            </div>
                          </div>
                          {isActive && (
                            <Check className="w-4 h-4 text-[#0059bb] dark:text-sky-400 shrink-0 stroke-[3]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. TỪ VỰNG NGỮ CẢNH (BORDERLESS DIVIDED LIST) */}
                <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-2.5 shrink-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0059bb] dark:text-sky-400 font-display uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#0059bb]" /> TỪ VỰNG NGỮ CẢNH
                    </span>
                    <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 shrink-0">
                      Click tra/nghe
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {currentSuggestions.words.slice(0, 3).map((w, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleWordClick(w.word)}
                        className="w-full text-left py-2.5 px-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-center justify-between gap-2 cursor-pointer group"
                      >
                        <div className="min-w-0">
                          <span className="text-[13px] font-bold text-slate-900 dark:text-white group-hover:text-[#0059bb] dark:group-hover:text-sky-300 transition-colors block">
                            {w.word}
                          </span>
                          {w.meaning && (
                            <span className="text-xs text-slate-500 dark:text-slate-400 truncate font-medium block">
                              {w.meaning}
                            </span>
                          )}
                        </div>
                        <span className="w-7 h-7 rounded-lg bg-slate-100/80 dark:bg-slate-800 flex items-center justify-center group-hover:bg-[#0059bb] group-hover:text-white transition-all shrink-0">
                          <Volume2 className="w-3.5 h-3.5 text-slate-500 group-hover:text-white transition-colors" />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. MẪU CÂU MỞ ĐẦU (BORDERLESS LEFT-ACCENT QUOTE LIST) */}
                {currentSuggestions.phrases.length > 0 && (
                  <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-2.5 shrink-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                        <Lightbulb className="w-3.5 h-3.5 text-amber-500" /> MẪU CÂU MỞ ĐẦU
                      </span>
                      <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 shrink-0">
                        Click chọn & nghe
                      </span>
                    </div>

                    <div className="space-y-2">
                      {currentSuggestions.phrases.slice(0, 2).map((ph, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSelectStarterPhrase(ph)}
                          className="w-full text-left border-l-2 border-amber-400 hover:border-amber-500 hover:bg-amber-50/65 dark:hover:bg-amber-950/30 pl-2.5 pr-1.5 py-2 rounded-r-lg text-slate-800 dark:text-slate-200 transition-all flex items-center justify-between gap-2 group cursor-pointer"
                        >
                          <span className="text-xs font-semibold leading-snug line-clamp-2 flex-1 group-hover:text-amber-950 dark:group-hover:text-amber-100">
                            "{ph}"
                          </span>
                          <Volume2 className="w-3.5 h-3.5 text-amber-600/80 dark:text-amber-400 group-hover:text-amber-600 group-hover:scale-110 transition-all shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
            </aside>
          </div>
      </div>

      {/* 3. 1-CLICK INTERACTIVE DEEP WORD DICTIONARY COMPACT FLOATING CARD */}
      <AnimatePresence>
        {selectedWordData && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            className="fixed left-3 right-3 bottom-[242px] sm:left-auto sm:right-6 sm:bottom-24 lg:right-[35.5%] lg:bottom-20 z-50 sm:w-[320px] p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 shadow-xl space-y-2 select-none"
          >
            {/* Top Row: Word, Phonetic, Meaning & Top Right Actions (Bookmark & Close) */}
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-1.5 flex-wrap">
                  <h3 className="text-base font-bold text-[#0059bb] dark:text-sky-400 capitalize font-display leading-tight">
                    {selectedWordData.word}
                  </h3>
                  {selectedWordData.ipa && (
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400 font-medium">
                      {selectedWordData.ipa.replace(/[()]/g, "")}
                    </span>
                  )}
                </div>
                {selectedWordData.meaning && (
                  <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1 leading-snug">
                    {selectedWordData.meaning.replace(/\s*\([^)]*\)/g, "")}
                  </p>
                )}
              </div>

              {/* Action Buttons: Lưu Sổ Tay, Đóng (Có viền đồng bộ) */}
              <div className="flex items-center gap-1.5 shrink-0 -mt-0.5">
                <button
                  type="button"
                  onClick={handleSaveWordToVocab}
                  className="w-7 h-7 rounded-lg bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/60 dark:hover:bg-amber-900/50 text-amber-600 dark:text-amber-400 border border-amber-200/80 dark:border-amber-800/60 flex items-center justify-center transition-colors cursor-pointer active:scale-90 shadow-2xs"
                  title="Lưu vào Sổ tay từ vựng"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedWordData(null)}
                  className="w-7 h-7 rounded-lg bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/60 dark:hover:bg-slate-700/60 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 border border-slate-200/90 dark:border-slate-700 flex items-center justify-center transition-colors cursor-pointer active:scale-90 shadow-2xs"
                  title="Đóng"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Bottom Row: Example Sentence & Speaker Icon in Bottom Corner */}
            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2 flex-1 min-w-0">
                {selectedWordData.example || `Luyện tập phát âm chuẩn với "${selectedWordData.word}"`}
              </p>
              <button
                type="button"
                onClick={() => speakText(selectedWordData.word)}
                className="w-7 h-7 rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/50 text-[#0059bb] dark:text-sky-300 border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-center transition-colors cursor-pointer active:scale-90 shadow-2xs shrink-0"
                title="Nghe phát âm chuẩn"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. SESSION HISTORY DRAWER & TRANSCRIPT PREVIEW */}
      <AiTutorHistoryDrawer
        isOpen={isHistoryDrawerOpen}
        onClose={() => setIsHistoryDrawerOpen(false)}
        pastSessions={pastSessions}
        selectedPastSession={selectedPastSession}
        onSelectPastSession={setSelectedPastSession}
        isLoading={isLoadingHistory}
        onOpenSessionResult={(sid) =>
          router.push(`/ai/tutor/result?sessionId=${encodeURIComponent(sid)}`)
        }
      />

    </div>
  );
}
