"use client";

import React, { useState, useEffect } from "react";
import { CheckCircle2, Volume2, XCircle } from "lucide-react";
import { GrammarLesson, GrammarTopic } from "../../types/grammarTypes";
import { safeSpeakText, stopTTS } from "@/shared/utils/mobileAudio";

export interface GrammarTheoryStudioProps {
  topic: GrammarTopic;
  lessonData: GrammarLesson | null;
  onStartPractice: () => void;
  loadingPractice?: boolean;
  nextTopic?: GrammarTopic | null;
}

export function GrammarTheoryStudio({
  topic,
  lessonData,
  onStartPractice,
}: GrammarTheoryStudioProps) {
  const [playingText, setPlayingText] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      stopTTS();
    };
  }, [topic.id]);

  const handlePlayAudio = (text: string) => {
    if (!text) return;
    if (playingText === text) {
      stopTTS();
      setPlayingText(null);
      return;
    }
    setPlayingText(text);
    safeSpeakText(text, {
      rate: 0.92,
      onEnd: () => setPlayingText(null),
      onError: () => setPlayingText(null),
    });
  };

  if (!lessonData) {
    return (
      <div className="py-12 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          Chưa tìm thấy dữ liệu lý thuyết chi tiết cho chuyên đề {topic.name}.
        </p>
        <button
          type="button"
          onClick={onStartPractice}
          className="h-9 px-4 rounded-lg bg-[#0059bb] hover:bg-[#004696] text-white text-xs sm:text-sm font-semibold cursor-pointer transition-colors"
        >
          Luyện tập trắc nghiệm ngay
        </button>
      </div>
    );
  }

  return (
    <article className="space-y-8">
      {/* 1. Editorial Memory Tip Pull-Quote */}
      {lessonData.memoryTip && (
        <section aria-labelledby="grammar-tip-heading">
          <div className="border-l-2 border-[#0059bb] dark:border-sky-400 pl-4 py-0.5 space-y-1">
            <h2
              id="grammar-tip-heading"
              className="text-[11px] font-bold uppercase tracking-wider text-[#0059bb] dark:text-sky-400"
            >
              Mẹo ghi nhớ nhanh
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
              {lessonData.memoryTip}
            </p>
          </div>
        </section>
      )}

      {/* 2. Core Formula Table */}
      {lessonData.formulas && lessonData.formulas.length > 0 && (
        <section aria-labelledby="grammar-formula-heading" className="space-y-3">
          <h2
            id="grammar-formula-heading"
            className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-display tracking-tight"
          >
            Công thức cốt lõi
          </h2>
          <div className="border-y border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-900">
            {lessonData.formulas.map((formulaStr, idx) => {
              const isPos = formulaStr.includes("(+)");
              const isNeg = formulaStr.includes("(-)");
              const isQ = formulaStr.includes("(?)");
              const tagLabel = isPos
                ? "(+) Khẳng định"
                : isNeg
                ? "(-) Phủ định"
                : isQ
                ? "(?) Nghi vấn"
                : `Mẫu ${idx + 1}`;
              const tagClass = isPos
                ? "text-emerald-700 dark:text-emerald-300"
                : isNeg
                ? "text-rose-700 dark:text-rose-300"
                : "text-[#0059bb] dark:text-sky-400";

              return (
                <div
                  key={`${formulaStr}-${idx}`}
                  className="py-3 flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-4"
                >
                  <span className={`text-xs font-bold w-28 shrink-0 ${tagClass}`}>
                    {tagLabel}
                  </span>
                  <code className="text-sm sm:text-[15px] font-mono font-semibold text-slate-900 dark:text-slate-100 break-words">
                    {formulaStr.replace(/^\(\+\)|^\(-\)|^\(\?\)\s*/i, "").trim()}
                  </code>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Signal Words */}
      {lessonData.signalWords && lessonData.signalWords.length > 0 && (
        <section aria-labelledby="grammar-signals-heading" className="space-y-3">
          <h2
            id="grammar-signals-heading"
            className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-display tracking-tight"
          >
            Dấu hiệu nhận biết nhanh
          </h2>
          <div className="flex flex-wrap gap-2">
            {lessonData.signalWords.map((sig, idx) => (
              <span
                key={`${sig}-${idx}`}
                className="px-2.5 py-1 rounded-lg bg-[#f5f7fa] dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-xs font-mono font-semibold text-slate-800 dark:text-slate-200"
              >
                {sig}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* 4. Key Usages */}
      {lessonData.usages && lessonData.usages.length > 0 && (
        <section aria-labelledby="grammar-usages-heading" className="space-y-3">
          <h2
            id="grammar-usages-heading"
            className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-display tracking-tight"
          >
            Trường hợp sử dụng trọng tâm
          </h2>
          <div className="border-t border-slate-200/80 dark:border-slate-800 divide-y divide-slate-200/70 dark:divide-slate-800/80">
            {lessonData.usages.map((usage, idx) => {
              const isPlaying = playingText === usage.example;
              return (
                <div key={`${usage.context}-${idx}`} className="py-4 space-y-2">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-xs font-mono font-bold text-slate-400 dark:text-slate-500 tabular-nums shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      {usage.context}
                    </h3>
                  </div>

                  {usage.note && (
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed pl-6">
                      {usage.note}
                    </p>
                  )}

                  {usage.example && (
                    <div className="pl-6 flex items-start justify-between gap-3 pt-0.5">
                      <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 italic leading-relaxed">
                        &ldquo;{usage.example}&rdquo;
                      </p>
                      <button
                        type="button"
                        onClick={() => handlePlayAudio(usage.example)}
                        aria-label={`Nghe ví dụ: ${usage.example}`}
                        title="Nghe phát âm mẫu"
                        className={`shrink-0 h-7 px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                          isPlaying
                            ? "bg-[#0059bb] border-[#0059bb] text-white"
                            : "bg-[#f5f7fa] dark:bg-slate-900 border-slate-200/90 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:border-[#0059bb]/40"
                        }`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{isPlaying ? "Đang đọc" : "Nghe"}</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 5. Bilingual Examples */}
      {lessonData.examples && lessonData.examples.length > 0 && (
        <section aria-labelledby="grammar-examples-heading" className="space-y-3">
          <h2
            id="grammar-examples-heading"
            className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-display tracking-tight"
          >
            Ví dụ song ngữ thực tế
          </h2>
          <div className="border-t border-slate-200/80 dark:border-slate-800 divide-y divide-slate-200/70 dark:divide-slate-800/80">
            {lessonData.examples.map((ex, idx) => {
              const isPlaying = playingText === ex.en;
              return (
                <div
                  key={`${ex.en}-${idx}`}
                  className="py-3.5 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                        {ex.en}
                      </p>
                      {ex.highlight && (
                        <span className="px-1.5 py-0.5 rounded bg-[#f5f7fa] dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-[11px] font-mono font-semibold text-[#0059bb] dark:text-sky-400">
                          {ex.highlight}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                      {ex.vi}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handlePlayAudio(ex.en)}
                    aria-label={`Phát âm ví dụ ${idx + 1}`}
                    title="Nghe câu tiếng Anh"
                    className={`shrink-0 w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer transition-colors ${
                      isPlaying
                        ? "bg-[#0059bb] border-[#0059bb] text-white"
                        : "bg-[#f5f7fa] dark:bg-slate-900 border-slate-200/90 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:border-[#0059bb]/40"
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 6. Extra Rules (when present) */}
      {lessonData.extraRules && lessonData.extraRules.length > 0 && (
        <section aria-labelledby="grammar-extra-rules-heading" className="space-y-2.5">
          <h2
            id="grammar-extra-rules-heading"
            className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-display tracking-tight"
          >
            Lưu ý mở rộng
          </h2>
          <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 list-disc pl-5 leading-relaxed">
            {lessonData.extraRules.map((rule, idx) => (
              <li key={idx}>{rule}</li>
            ))}
          </ul>
        </section>
      )}

      {/* 7. Common Mistakes (Wrong vs Correct) */}
      {lessonData.commonMistakes && lessonData.commonMistakes.length > 0 && (
        <section aria-labelledby="grammar-mistakes-heading" className="space-y-3">
          <h2
            id="grammar-mistakes-heading"
            className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-display tracking-tight"
          >
            Lỗi bẫy đề thi hay gặp
          </h2>
          <div className="border-t border-slate-200/80 dark:border-slate-800 divide-y divide-slate-200/70 dark:divide-slate-800/80">
            {lessonData.commonMistakes.map((m, idx) => (
              <div key={`${m.wrong}-${idx}`} className="py-4 space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="flex items-start gap-2 text-xs sm:text-sm">
                    <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                    <span className="text-rose-800 dark:text-rose-300 line-through">
                      {m.wrong}
                    </span>
                  </div>
                  <div className="flex items-start gap-2 text-xs sm:text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span className="text-emerald-800 dark:text-emerald-300 font-semibold">
                      {m.correct}
                    </span>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {m.explanation}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

    </article>
  );
}
