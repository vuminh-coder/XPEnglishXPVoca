"use client";

import React, { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Award, History } from "lucide-react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { useAuthStore } from "@/stores/authStore";
import { useUiStore } from "@/stores/uiStore";
import { useAiSessionStore } from "@/stores/aiSessionStore";
import { removeScopedStorageItem } from "@/shared/utils/storageKeys";
import {
  aiTopics,
  createCustomTopic,
  AiConversationHistoryDrawer,
  AiConversationScoreCard,
  ConversationResultSnapshot,
  PastSession,
  Topic,
  extractConversationGrammarCorrections,
  countSubstantiveConversationTurns,
  fetchConversationHistorySessions,
  formatElapsedTime,
  getConversationPersona,
  getConversationTopic,
  loadConversationResultSnapshot,
  saveConversationResultSnapshot,
  sessionRecordToConversationSnapshot,
} from "@/features/ai/conversation";
import AiConversationResultLoading from "./loading";

const emptySubscribe = () => () => {};

function buildWelcomeMessage(topic: Topic) {
  return {
    id: `welcome_${topic.id}_${Date.now()}`,
    role: "ai" as const,
    text: topic.welcomeMessage.text,
    vietnameseTranslation: topic.welcomeMessage.vi,
    suggestedWords: topic.suggestedWords,
    suggestedPhrases: topic.suggestions,
  };
}

function AiConversationResultContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionIdParam = searchParams.get("sessionId");
  const { user } = useAuthStore();

  const [fetchedSnapshot, setFetchedSnapshot] = useState<{
    key: string | null;
    data: ConversationResultSnapshot | null;
  } | null>(null);

  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState(false);
  const [pastSessions, setPastSessions] = useState<PastSession[]>([]);
  const [selectedPastSession, setSelectedPastSession] = useState<PastSession | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // Restore standard sidebar and bottom nav when viewing scorecard
  useEffect(() => {
    useUiStore.getState().setHideBottomNav(false);
    useUiStore.getState().setSidebarCollapsed(false);
  }, []);

  const localSnapshot = loadConversationResultSnapshot(sessionIdParam);
  const resolvedSnapshot =
    localSnapshot ||
    (fetchedSnapshot && fetchedSnapshot.key === sessionIdParam
      ? fetchedSnapshot.data
      : null);

  const isLoadingRemote =
    Boolean(sessionIdParam) &&
    !localSnapshot &&
    (!fetchedSnapshot || fetchedSnapshot.key !== sessionIdParam);

  useEffect(() => {
    if (localSnapshot || !sessionIdParam) return;
    let cancelled = false;

    fetch(`/api/ai/sessions?sessionId=${encodeURIComponent(sessionIdParam)}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data.success && data.session) {
          const snap = sessionRecordToConversationSnapshot(data.session);
          saveConversationResultSnapshot(snap);
          setFetchedSnapshot({ key: sessionIdParam, data: snap });
        } else {
          setFetchedSnapshot({ key: sessionIdParam, data: null });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFetchedSnapshot({ key: sessionIdParam, data: null });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [localSnapshot, sessionIdParam]);

  const handleOpenHistoryDrawer = async () => {
    setIsHistoryDrawerOpen(true);
    setIsLoadingHistory(true);
    try {
      setPastSessions(await fetchConversationHistorySessions());
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const resetActiveConversation = (targetTopic?: Topic, personaId?: string) => {
    useAiSessionStore.getState().resetConversationSession();
    removeScopedStorageItem("xp_active_conv_session", user?.id);
    if (targetTopic) {
      const isCustom = targetTopic.id.startsWith("custom_");
      const suggestions = {
        words: targetTopic.suggestedWords,
        phrases: targetTopic.suggestions,
      };
      useAiSessionStore.getState().setConversationSession({
        selectedTopicId: targetTopic.id,
        customTopic: isCustom ? targetTopic : null,
        ...(personaId ? { selectedPersonaId: personaId } : {}),
        messages: [buildWelcomeMessage(targetTopic)],
        currentSuggestions: suggestions,
      });
    }
    router.push("/ai/conversation");
  };

  if (isLoadingRemote) {
    return <AiConversationResultLoading />;
  }

  return (
    <div className="min-h-screen w-full bg-canvas flex flex-col font-sans pb-20 lg:pb-8">
      <AppTopHeader
        className="lg:hidden"
        showGamificationStats={false}
        customMobileSearchReplacement={
          <button
            type="button"
            onClick={handleOpenHistoryDrawer}
            className="lg:hidden h-8 px-2.5 rounded-lg text-main hover:text-brand-text hover:bg-surface-hover text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer shrink-0"
            title="Lịch sử buổi hội thoại"
            aria-label="Lịch sử buổi hội thoại"
          >
            <History className="w-3.5 h-3.5 text-brand-text shrink-0" />
            <span>Lịch sử</span>
          </button>
        }
      />

      {resolvedSnapshot ? (
        (() => {
          const topic = getConversationTopic(
            resolvedSnapshot.topicId,
            resolvedSnapshot.customTopic
          );
          const persona = getConversationPersona(resolvedSnapshot.personaId);
          const grammarCorrections = extractConversationGrammarCorrections(
            resolvedSnapshot.messages
          );
          const userTurnsCount = resolvedSnapshot.messages.filter(
            (m) => m.role === "user"
          ).length;
          const substantiveTurnsCount = countSubstantiveConversationTurns(
            resolvedSnapshot.messages
          );
          const rawCompletedGoals = resolvedSnapshot.completedGoalIds.filter((id) =>
            id.startsWith(topic.id)
          ).length;
          const completedGoalsCount =
            substantiveTurnsCount === 0
              ? 0
              : topic.id === "free_talk"
              ? Math.max(
                  rawCompletedGoals,
                  Math.min(topic.goals.length || 3, substantiveTurnsCount)
                )
              : rawCompletedGoals;

          return (
            <AiConversationScoreCard
              currentTopic={topic}
              allTopics={aiTopics}
              onSelectTopic={(t) => resetActiveConversation(t, persona.id)}
              onSelectCustomTopic={(title) =>
                resetActiveConversation(
                  createCustomTopic(title, resolvedSnapshot.difficulty),
                  persona.id
                )
              }
              onOpenHistoryDrawer={handleOpenHistoryDrawer}
              sessionEvaluation={resolvedSnapshot.evaluation}
              completedGoalsCount={completedGoalsCount}
              userTurnsCount={userTurnsCount}
              elapsedTime={resolvedSnapshot.elapsedTime}
              formatElapsedTime={formatElapsedTime}
              grammarCorrections={grammarCorrections}
              messages={resolvedSnapshot.messages}
              onRestartNewSession={() => resetActiveConversation(topic, persona.id)}
              currentPersona={persona}
              difficulty={resolvedSnapshot.difficulty}
              speechSpeed={resolvedSnapshot.speechSpeed}
              sm2SyncedCount={resolvedSnapshot.sm2SyncedCount}
              xpQuotaReached={resolvedSnapshot.xpQuotaReached}
              userName={user?.fullName || user?.username || "Học viên XP"}
            />
          );
        })()
      ) : (
        <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-md p-6 sm:p-8 rounded-2xl bg-surface border border-theme shadow-xs text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-tint text-brand-text border border-brand-subtle flex items-center justify-center mx-auto">
              <Award className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-lg font-extrabold text-main font-display">
                Chưa có kết quả buổi hội thoại
              </h1>
              <p className="text-xs sm:text-sm text-sub leading-relaxed">
                Hãy trò chuyện cùng AI theo tình huống và bấm Chấm điểm để xem đánh giá chi tiết tại đây.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <Link
                href="/ai/conversation"
                className="flex-1 py-2.5 px-4 rounded-xl bg-brand hover:bg-brand-hover border-b-[3px] border-[var(--xp-brand-lip)] active:translate-y-[1px] active:border-b-[2px] text-[var(--color-primary-contrast)] text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 shadow-xs transition-all"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>Vào Hội Thoại AI</span>
              </Link>
              <button
                type="button"
                onClick={handleOpenHistoryDrawer}
                className="py-2.5 px-4 rounded-xl bg-canvas-subtle hover:bg-surface-hover text-main text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <History className="w-4 h-4 text-brand-text shrink-0" />
                <span>Lịch sử</span>
              </button>
            </div>
          </div>
        </div>
      )}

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
        onDeletePastSession={async (sid) => {
          const res = await fetch(`/api/ai/sessions?sessionId=${encodeURIComponent(sid)}`, {
            method: "DELETE",
          }).catch(() => null);
          if (!res?.ok) return false;
          removeScopedStorageItem(`xp_conv_result_${sid}`, user?.id);
          setPastSessions((prev) => prev.filter((s) => s.sessionId !== sid));
          setSelectedPastSession((prev) => (prev?.sessionId === sid ? null : prev));
          return true;
        }}
      />
    </div>
  );
}

export default function AiConversationResultPage() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!isClient) {
    return <AiConversationResultLoading />;
  }

  return (
    <Suspense fallback={<AiConversationResultLoading />}>
      <AiConversationResultContent />
    </Suspense>
  );
}
