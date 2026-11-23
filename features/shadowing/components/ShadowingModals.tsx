"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, BookOpen, Check } from "lucide-react";
import type { DeepWordDefinition } from "@/features/vocabulary/data/deepDictionary";
import { speakLessonText } from "@/shared/utils/ttsEngine";
import { LessonCoverImage } from "@/shared/components/feedback/LessonCoverImage";
import {
  DeepDictionaryModal as SharedDeepDictionaryModal,
  SentenceReportModal as SharedSentenceReportModal,
} from "@/features/listening/components/ListeningModals";

// Level label helper
export const getLevelLabel = (level?: string): string => {
  const map: Record<string, string> = {
    Easy: "A1-A2",
    Beginner: "A1",
    A1: "A1",
    A2: "A2",
    Intermediate: "B1-B2",
    B1: "B1",
    B2: "B2",
    Hard: "C1-C2",
    Advanced: "C1",
    C1: "C1",
    C2: "C2",
  };
  return map[level || ""] || level || "A1";
};

/**
 * 1. Deep Dictionary Modal (Compat Wrapper delegating to shared unboxed view)
 */
interface DeepDictionaryModalProps {
  selectedWord: DeepWordDefinition | null;
  onClose: () => void;
  lessonId?: string;
  isLoading?: boolean;
}

export function DeepDictionaryModal({
  selectedWord,
  onClose,
  lessonId,
  isLoading = false,
}: DeepDictionaryModalProps) {
  return (
    <SharedDeepDictionaryModal
      selectedWord={selectedWord}
      isLoading={isLoading}
      onClose={onClose}
      onSpeak={(word) => speakLessonText(word, { lessonId, rate: 1.0 })}
    />
  );
}

/**
 * 2. Sentence Report Modal (Delegates to shared accessible modal)
 */
interface SentenceReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  sentenceIndex: number;
  onSubmit: (e: React.FormEvent, reason: string, description: string) => void;
}

export function SentenceReportModal({
  isOpen,
  onClose,
  sentenceIndex,
  onSubmit,
}: SentenceReportModalProps) {
  return (
    <SharedSentenceReportModal
      isOpen={isOpen}
      onClose={onClose}
      sentenceIndex={sentenceIndex}
      onSubmit={(e, reason = "spelling", description = "") =>
        onSubmit(e, reason, description)
      }
    />
  );
}

/**
 * 3. Lesson Explorer Modal (Unboxed Flat Hairline Dashboard Style)
 */
interface LessonExplorerModalProps {
  isOpen: boolean;
  onClose: () => void;
  lessonsList: any[];
  selectedLessonId: string | null;
  onSelectLesson: (id: string | number) => void;
}

export function LessonExplorerModal({
  isOpen,
  onClose,
  lessonsList,
  selectedLessonId,
  onSelectLesson,
}: LessonExplorerModalProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredLessons = lessonsList.filter((l) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      l.title?.toLowerCase().includes(q) ||
      l.category?.toLowerCase().includes(q) ||
      l.level?.toLowerCase().includes(q)
    );
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="w-full max-w-2xl max-h-[85vh] rounded-2xl bg-[#fffefb] dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-lg flex flex-col overflow-hidden font-sans"
          >
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-4 h-4 text-[#0059bb] dark:text-sky-400 shrink-0" />
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white font-display">
                    Tất Cả Bài Luyện Nói (Shadowing)
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Tổng số: {lessonsList.length} bài nghe & nói chuẩn TOEIC Part 3 & Part 4
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng"
                title="Đóng"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search within Modal */}
            <div className="px-5 py-2.5 border-b border-slate-200/75 dark:border-slate-800">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm nhanh bài học trong danh sách..."
                className="w-full h-9 px-3 text-xs rounded-xl bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-[#0059bb]"
              />
            </div>

            {/* Scrollable Flat Hairline List */}
            <div className="overflow-y-auto max-h-[55vh] divide-y divide-slate-200/75 dark:divide-slate-800">
              {filteredLessons.map((lesson) => {
                const isSelected = lesson.id === selectedLessonId;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => {
                      onSelectLesson(lesson.id);
                      onClose();
                    }}
                    className={`w-full px-5 py-3 text-left transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? "bg-[#0059bb]/6 dark:bg-sky-500/10 border-l-2 border-l-[#0059bb] dark:border-l-sky-400"
                        : "hover:bg-slate-50/90 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-slate-200/70 dark:border-slate-700">
                        <LessonCoverImage
                          lesson={lesson}
                          className="w-full h-full object-cover"
                          showBadge={false}
                        />
                      </div>
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono font-bold text-[#0059bb] dark:text-sky-400">
                            {getLevelLabel(lesson.level)}
                          </span>
                          <span className="text-slate-300 dark:text-slate-600">·</span>
                          <span className="font-mono text-slate-500 dark:text-slate-400">
                            {lesson.totalSentences || lesson.transcript?.length || 10} câu ·{" "}
                            {lesson.duration || "5 min"}
                          </span>
                        </div>
                        <h4 className="text-xs sm:text-sm font-bold font-sans truncate text-slate-900 dark:text-white">
                          {lesson.title}
                        </h4>
                      </div>
                    </div>

                    {isSelected && (
                      <span className="text-xs font-bold text-[#0059bb] dark:text-sky-400 inline-flex items-center gap-1 shrink-0">
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" /> Đang chọn
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="px-5 py-3 border-t border-slate-200/80 dark:border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-[#f5f7fa] hover:bg-slate-200/75 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/90 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer transition-colors"
              >
                Đóng
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
