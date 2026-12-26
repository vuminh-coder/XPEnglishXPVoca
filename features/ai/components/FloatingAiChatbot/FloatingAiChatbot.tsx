"use client";

import React, { Suspense, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import { useAiChatbotStore } from "@/stores/aiChatbotStore";
import { useNotificationStore } from "@/stores/notificationStore";
import ChatbotHeader from "./ChatbotHeader";
import SmartChatConversation from "./SmartChatConversation";
import ProactiveNudgeBubble from "./ProactiveNudgeBubble";
import { AiSparkleAvatar } from "@/shared/components/ui/AiSparkleIcon";
import { X } from "lucide-react";

const BUBBLE_SIZE = 44; // Compact 44px floating bubble (meets 44px touch target)
const PADDING = 16;
const DRAG_THRESHOLD = 5;

function ChatbotSearchSync({ onSearchChange }: { onSearchChange: (search: string) => void }) {
  const searchParams = useSearchParams();
  useEffect(() => {
    onSearchChange(searchParams?.toString() || "");
  }, [searchParams, onSearchChange]);
  return null;
}

export default function FloatingAiChatbot() {
  const pathname = usePathname();
  const [searchStr, setSearchStr] = useState("");
  const {
    isOpen,
    toggleOpen,
    bubblePosition,
    setBubblePosition,
    isDismissed,
    setIsDismissed,
    initPositionFromStorage,
    dbData,
  } = useAiChatbotStore();

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [isOverDismiss, setIsOverDismiss] = useState(false);
  const [isDraggingLocal, setIsDraggingLocal] = useState(false);

  const bubbleContainerRef = useRef<HTMLDivElement>(null);
  const startPointerPos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const hasDraggedRef = useRef(false);

  // Motion values for smooth 60fps drag & spring physics
  const motionX = useMotionValue(0);
  const motionY = useMotionValue(0);
  const springX = useSpring(motionX, { stiffness: 400, damping: 28 });
  const springY = useSpring(motionY, { stiffness: 400, damping: 28 });

  useEffect(() => {
    initPositionFromStorage();
  }, [initPositionFromStorage]);

  // Global Keyboard Shortcut: Ctrl + / (or Cmd + / or Alt + C) to quickly toggle / restore chatbot
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing normally without modifier
      if (
        ((e.ctrlKey || e.metaKey) && e.key === "/") ||
        (e.altKey && e.key.toLowerCase() === "c")
      ) {
        e.preventDefault();
        const store = useAiChatbotStore.getState();
        if (store.isDismissed) {
          store.resetDismissed();
        } else {
          store.toggleOpen();
        }
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  // Set initial position once mounted & clamp on window resize
  useEffect(() => {
    if (!mounted || typeof window === "undefined") return;

    const clampPosition = () => {
      const screenW = window.innerWidth;
      const screenH = window.innerHeight;

      let initX = bubblePosition.x;
      let initY = bubblePosition.y;

      if (initX === 0 && initY === 0) {
        initX = Math.max(PADDING, screenW - BUBBLE_SIZE - PADDING);
        initY = Math.max(PADDING + 52, screenH - BUBBLE_SIZE - (screenW < 768 ? 104 : 90));
      } else {
        // Keep the bubble anchored cleanly to its snapped screen edge across viewport resizes
        initX =
          bubblePosition.side === "left"
            ? PADDING
            : Math.max(PADDING, screenW - BUBBLE_SIZE - PADDING);
        const bottomReserve = screenW < 768 ? 104 : PADDING + 40;
        initY = Math.max(PADDING + 52, Math.min(initY, screenH - BUBBLE_SIZE - bottomReserve));
      }

      motionX.set(initX);
      motionY.set(initY);
      if (typeof springX.jump === "function") {
        springX.jump(initX);
        springY.jump(initY);
      } else {
        springX.set(initX);
        springY.set(initY);
      }
    };

    clampPosition();
    window.addEventListener("resize", clampPosition);
    return () => window.removeEventListener("resize", clampPosition);
  }, [mounted, bubblePosition.x, bubblePosition.y, bubblePosition.side, motionX, motionY, springX, springY]);

  // Snap to edge handler with live DOM bounding box detection
  const handleSnapToEdge = () => {
    if (typeof window === "undefined") return;

    const screenW = window.innerWidth;
    const screenH = window.innerHeight;

    let currentX = motionX.get();
    let currentY = motionY.get();

    if (bubbleContainerRef.current) {
      const rect = bubbleContainerRef.current.getBoundingClientRect();
      currentX = rect.left;
      currentY = rect.top;
    }

    const boundedY = Math.max(
      PADDING + 40,
      Math.min(currentY, screenH - BUBBLE_SIZE - PADDING - 50)
    );
    const midX = screenW / 2;
    const snapToRight = currentX + BUBBLE_SIZE / 2 >= midX;
    const targetX = snapToRight ? screenW - BUBBLE_SIZE - PADDING : PADDING;

    motionX.set(targetX);
    motionY.set(boundedY);

    setBubblePosition({
      x: targetX,
      y: boundedY,
      side: snapToRight ? "right" : "left",
    });
  };

  // Auto-hide when in Exam Prep testing room or active practice studio to avoid blocking controls & buttons
  const isExamMode =
    pathname?.startsWith("/study/exam-prep") || pathname?.startsWith("/study/exams");

  const isDedicatedStudioRoute =
    pathname?.startsWith("/study/practice") ||
    pathname?.startsWith("/study/word-link") ||
    pathname?.startsWith("/study/sentence-builder") ||
    pathname?.startsWith("/myvideo") ||
    Boolean(pathname && pathname.startsWith("/study/reading/") && pathname !== "/study/reading") ||
    Boolean(pathname && pathname.startsWith("/study/grammar/") && pathname !== "/study/grammar") ||
    Boolean(pathname && pathname.startsWith("/vocabulary/") && pathname !== "/vocabulary");

  const isStudioPractice =
    isDedicatedStudioRoute ||
    (Boolean(
      pathname === "/vocabulary" ||
      pathname?.startsWith("/study/listening-speaking") ||
      pathname?.startsWith("/study/dictation") ||
      pathname?.startsWith("/study/listening") ||
      pathname?.startsWith("/study/shadowing") ||
      pathname?.startsWith("/study/reading")
    ) &&
      (searchStr.includes("id=") ||
        searchStr.includes("lessonId=") ||
        searchStr.includes("theme=") ||
        searchStr.includes("themeId=") ||
        searchStr.includes("unit=") ||
        searchStr.includes("deck=") ||
        searchStr.includes("wordId=") ||
        searchStr.includes("mode=checkpoint") ||
        searchStr.includes("mode=review") ||
        searchStr.includes("mode=early-review") ||
        searchStr.includes("mode=focus-review") ||
        pathname?.includes("/comprehension")));

  const isAiWorkspace =
    pathname?.startsWith("/ai/tutor") || pathname?.startsWith("/ai/conversation");

  const isPublicMarketingOrAuthRoute =
    pathname === "/" ||
    pathname?.startsWith("/login") ||
    pathname?.startsWith("/register") ||
    pathname?.startsWith("/forgot-password") ||
    pathname?.startsWith("/privacy") ||
    pathname?.startsWith("/terms");

  // When dismissed by user, on public/auth routes, in exam mode, active studio practice, or dedicated AI workspace, render nothing on-screen
  if (!mounted || isDismissed || isPublicMarketingOrAuthRoute || isExamMode || isStudioPractice || isAiWorkspace) {
    return (
      <Suspense fallback={null}>
        <ChatbotSearchSync onSearchChange={setSearchStr} />
      </Suspense>
    );
  }

  const questCount = dbData?.dailyQuests?.filter((q) => !q.isCompleted).length ?? 0;

  return (
    <>
      <Suspense fallback={null}>
        <ChatbotSearchSync onSearchChange={setSearchStr} />
      </Suspense>
      {/* 1. Messenger-Style Draggable Bubble (Refined 48px) */}
      <motion.div
        ref={bubbleContainerRef}
        style={{
          x: springX,
          y: springY,
          position: "fixed",
          top: 0,
          left: 0,
          zIndex: isOpen ? 100 : 45,
          touchAction: "none",
        }}
        drag
        dragMomentum={false}
        onPointerDown={(e) => {
          startPointerPos.current = { x: e.clientX, y: e.clientY };
          hasDraggedRef.current = false;
        }}
        onDragStart={() => {
          setIsDraggingLocal(true);
        }}
        onDrag={(_, info) => {
          const dx = Math.abs(info.point.x - startPointerPos.current.x);
          const dy = Math.abs(info.point.y - startPointerPos.current.y);
          if (Math.hypot(dx, dy) > DRAG_THRESHOLD) {
            hasDraggedRef.current = true;
          }

          if (typeof window !== "undefined") {
            const screenW = window.innerWidth;
            const screenH = window.innerHeight;
            const distFromDismiss = Math.hypot(
              info.point.x - screenW / 2,
              info.point.y - (screenH - 60)
            );
            setIsOverDismiss(distFromDismiss < 60);
          }
        }}
        onDragEnd={() => {
          setIsDraggingLocal(false);

          if (isOverDismiss) {
            setIsDismissed(true);
            setIsOverDismiss(false);
            useNotificationStore.getState().addToast({
              type: "info",
              title: "Đã tạm ẩn trợ lý XP Mentor",
              message: "Bạn có thể nhấn phím Ctrl + / (hoặc Cmd + /) để mở lại bất kỳ lúc nào.",
              duration: 4000,
            });
            return;
          }

          handleSnapToEdge();
        }}
        className="cursor-grab active:cursor-grabbing select-none"
      >
        {/* Proactive Nudge Tooltip */}
        {!isOpen && !isDraggingLocal && <ProactiveNudgeBubble />}

        {/* The Chat Head Bubble with 4-point Diamond Avatar — hides cleanly while drawer is open */}
        <motion.div
          role="button"
          tabIndex={isOpen ? -1 : 0}
          aria-hidden={isOpen}
          aria-label="Mở trợ lý học tập XP Mentor (Phím tắt: Ctrl + /)"
          aria-expanded={isOpen}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              toggleOpen();
            }
          }}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => {
            if (!hasDraggedRef.current) {
              toggleOpen();
            }
          }}
          className={`relative w-[44px] h-[44px] rounded-full bg-surface border border-theme shadow-lg flex items-center justify-center transition-all cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand hover:border-brand/50 ${
            isOpen ? "opacity-0 scale-75 pointer-events-none" : "opacity-100 scale-100"
          }`}
          title="XP Mentor (Ctrl + /)"
        >
          <AiSparkleAvatar label="XP Mentor" size="sm" />

          {/* Single Clean Quest Counter Dot */}
          {questCount > 0 && !isOpen && (
            <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 bg-amber-500 text-white text-[0.5625rem] font-bold rounded-full flex items-center justify-center border-2 border-[var(--color-surface)] tabular-nums">
              {questCount}
            </span>
          )}
        </motion.div>
      </motion.div>

      {/* 2. Dismiss Drop Target Zone with Refined, Harmonious Palette */}
      <AnimatePresence>
        {isDraggingLocal && (
          <motion.div
            initial={{ opacity: 0, y: 25, scale: 0.85 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: isOverDismiss ? 1.12 : 1,
            }}
            exit={{ opacity: 0, y: 25, scale: 0.85 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[110] flex flex-col items-center gap-1.5 pointer-events-none"
          >
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center shadow-xl transition-all duration-200 ${
                isOverDismiss
                  ? "bg-rose-500 text-white ring-4 ring-rose-500/25 shadow-rose-500/30 scale-105"
                  : "bg-surface/95 text-sub border border-theme shadow-slate-900/10 backdrop-blur-xl"
              }`}
            >
              <X className="w-5 h-5 stroke-[2]" />
            </div>
            <span
              className={`text-[0.6875rem] font-semibold px-2.5 py-0.5 rounded-full backdrop-blur-md shadow-xs transition-colors duration-200 ${
                isOverDismiss
                  ? "bg-rose-500 text-white shadow-rose-500/20"
                  : "bg-surface/95 text-main border border-theme"
              }`}
            >
              {isOverDismiss ? "Thả để ẩn" : "Kéo vào đây để ẩn"}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Compact & Sleek Chatbot Window with Safe Viewport Dimensions */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
            }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            style={{
              position: "fixed",
              bottom: "max(18px, calc(env(safe-area-inset-bottom, 0px) + 14px))",
              right: bubblePosition.side === "right" ? PADDING : "auto",
              left: bubblePosition.side === "left" ? PADDING : "auto",
              zIndex: 100,
              height: "min(484px, calc(100dvh - 48px))",
            }}
            className="w-[calc(100vw-32px)] sm:w-[368px] max-w-[calc(100vw-24px)] max-md:!z-[350] max-md:!bottom-[calc(62px+env(safe-area-inset-bottom,0px))] max-md:!h-[min(448px,calc(100dvh-132px))] rounded-2xl bg-surface shadow-2xl shadow-slate-900/15 border border-theme flex flex-col overflow-hidden"
          >
            {/* Minimalist Agency Header */}
            <ChatbotHeader />

            {/* Conversational Stream */}
            <div className="flex-1 overflow-hidden">
              <SmartChatConversation />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
