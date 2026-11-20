"use client";

import React, { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Award, History } from "lucide-react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { useUiStore } from "@/stores/uiStore";
import { useAiSessionStore } from "@/stores/aiSessionStore";
import type { TutorResultSnapshot } from "@/features/ai-tutor/types";
import {
  fetchTutorHistorySessions,
  loadTutorResultSnapshot,
  saveTutorResultSnapshot,
  sessionRecordToSnapshot,
} from "@/features/ai-tutor/utils/evaluation";
import { AiTutorResultView } from "@/features/ai-tutor/components/AiTutorResultView";
import { AiTutorHistoryDrawer } from "@/features/ai-tutor/components/AiTutorHistoryDrawer";
import AiTutorResultLoading from "./loading";

const emptySubscribe = () => () => {};

function AiTutorResultContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionIdParam = searchParams.get("sessionId");

  const [fetchedSnapshot, setFetchedSnapshot] = useState<{
    key: string | null;
    data: TutorResultSnapshot | null;
  } | null>(null);

  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState(false);
  const [pastSessions, setPastSessions] = useState<any[]>([]);
  const [selectedPastSession, setSelectedPastSession] = useState<any | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // Restore standard sidebar and bottom nav on result page
  useEffect(() => {
    useUiStore.getState().setHideBottomNav(false);
    useUiStore.getState().setSidebarCollapsed(false);
  }, []);

  const localSnapshot = loadTutorResultSnapshot(sessionIdParam);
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
          const snap = sessionRecordToSnapshot(data.session);
          saveTutorResultSnapshot(snap);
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

  const handleStartNewSession = () => {
    useAiSessionStore.getState().resetTutorSession();
    try {
      localStorage.removeItem("xp_active_tutor_session");
    } catch {}
    router.push("/ai/tutor");
  };

  if (isLoadingRemote) {
    return <AiTutorResultLoading />;
  }

  return (
    <div className="min-h-screen w-full bg-[#f8fafc] dark:bg-slate-950 flex flex-col font-sans pb-20 lg:pb-8">
      {/* Mobile Top Header */}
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

      {resolvedSnapshot ? (
        <AiTutorResultView
          snapshot={resolvedSnapshot}
          onStartNewSession={handleStartNewSession}
          onOpenHistoryDrawer={handleOpenHistoryDrawer}
        />
      ) : (
        <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-md p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-[#0059bb] dark:text-sky-400 border border-blue-200/70 dark:border-blue-800/50 flex items-center justify-center mx-auto">
              <Award className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-lg font-extrabold text-slate-900 dark:text-white font-display">
                Chưa có kết quả buổi luyện nói
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Hãy trò chuyện cùng Gia sư AI và bấm nút Chấm điểm để xem báo cáo đánh giá chi tiết tại đây.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <Link
                href="/ai/tutor"
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#0059bb] hover:bg-[#004899] border-b-[3px] border-[#003b7e] active:translate-y-[1px] active:border-b-[2px] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 shadow-xs transition-all"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>Vào Luyện Nói AI</span>
              </Link>
              <button
                type="button"
                onClick={handleOpenHistoryDrawer}
                className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200/70 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <History className="w-4 h-4 text-[#0059bb] dark:text-sky-400 shrink-0" />
                <span>Lịch sử</span>
              </button>
            </div>
          </div>
        </div>
      )}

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

export default function AiTutorResultPage() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!isClient) {
    return <AiTutorResultLoading />;
  }

  return (
    <Suspense fallback={<AiTutorResultLoading />}>
      <AiTutorResultContent />
    </Suspense>
  );
}
