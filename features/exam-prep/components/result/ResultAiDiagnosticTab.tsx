import React from "react";
import Link from "next/link";
import {
  BookOpen,
  Sparkles,
  Headphones,
  ShieldAlert,
  Clock,
  BarChart3,
  Target,
  Wand2,
  RefreshCw,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Check,
  Layers,
  Bookmark,
} from "lucide-react";
import { ExamResultSummary } from "@/features/exam-prep/utils/examScoringEngine";

export interface ResultAiDiagnosticTabProps {
  examResult: ExamResultSummary;
  overallAiAdvice: {
    loading: boolean;
    content?: string;
    potentialScore?: string;
    topFocus?: string;
  } | null;
  onGetOverallAiAdvice: () => void;
  onNavigateToReview: () => void;
  onNavigateToReviewPart: (partNumber: number) => void;
}

export function ResultAiDiagnosticTab({
  examResult,
  overallAiAdvice,
  onGetOverallAiAdvice,
  onNavigateToReview,
  onNavigateToReviewPart,
}: ResultAiDiagnosticTabProps) {
  // Calculate 5-axis competency scores from examResult
  const listeningParts = examResult.partAnalysis.filter((p) => p.partNumber <= 4);
  const readingParts = examResult.partAnalysis.filter((p) => p.partNumber > 4);

  const listeningAcc =
    listeningParts.length > 0
      ? Math.round(
          listeningParts.reduce((acc, p) => acc + p.accuracyPercent, 0) /
            listeningParts.length,
        )
      : examResult.accuracyPercent;

  const readingAcc =
    readingParts.length > 0
      ? Math.round(
          readingParts.reduce((acc, p) => acc + p.accuracyPercent, 0) /
            readingParts.length,
        )
      : examResult.accuracyPercent;

  const grammarAcc = Math.max(
    25,
    Math.min(95, Math.round(readingAcc * 0.95 + 10)),
  );
  const vocabAcc = Math.max(
    30,
    Math.min(95, Math.round((listeningAcc + readingAcc) / 2)),
  );
  const trapDefenseAcc = Math.max(
    25,
    Math.min(
      90,
      Math.round(
        100 - (examResult.incorrectCount / examResult.totalQuestions) * 75,
      ),
    ),
  );
  const speedScore = Math.max(
    40,
    Math.min(
      98,
      Math.round(100 - Math.max(0, examResult.avgTimePerQuestion - 15) * 2.5),
    ),
  );

  const powerIndex = Math.round(
    (vocabAcc + grammarAcc + listeningAcc + trapDefenseAcc + speedScore) / 5,
  );

  const isBandScale = examResult.maxScore <= 10;
  const maxRemainingGap = Math.max(0, examResult.maxScore - examResult.scaledScore);
  const projDeltaMin = isBandScale
    ? Math.min(maxRemainingGap, 0.5)
    : Math.min(maxRemainingGap, 150);
  const projDeltaMax = isBandScale
    ? Math.min(maxRemainingGap, 1.0)
    : Math.min(maxRemainingGap, 220);

  const targetProjectionMin = isBandScale
    ? Number(Math.min(examResult.maxScore, examResult.scaledScore + projDeltaMin).toFixed(1))
    : Math.min(examResult.maxScore, Math.round(examResult.scaledScore + projDeltaMin));
  const targetProjectionMax = isBandScale
    ? Number(Math.min(examResult.maxScore, examResult.scaledScore + projDeltaMax).toFixed(1))
    : Math.min(examResult.maxScore, Math.round(examResult.scaledScore + projDeltaMax));
  const projectionDeltaLabel = isBandScale
    ? projDeltaMax > 0
      ? `+${projDeltaMin.toFixed(1)} ~ +${projDeltaMax.toFixed(1)} Band`
      : "Tối đa Band"
    : projDeltaMax > 0
      ? `+${projDeltaMin} ~ +${projDeltaMax}đ`
      : "Mức tối đa";
  const stageGainLabels = isBandScale
    ? ["+0.2", "+0.5", "+0.3"]
    : ["+50đ", "+90đ", "+60đ"];

  const angles = [
    -Math.PI / 2,
    -Math.PI / 2 + (2 * Math.PI) / 5,
    -Math.PI / 2 + (4 * Math.PI) / 5,
    -Math.PI / 2 + (6 * Math.PI) / 5,
    -Math.PI / 2 + (8 * Math.PI) / 5,
  ];

  const competencies = [
    {
      label: "Từ vựng ETS",
      shortLabel: "Từ vựng ETS",
      val: vocabAcc,
      icon: BookOpen,
      status:
        vocabAcc >= 70
          ? "Thành thạo"
          : vocabAcc >= 50
            ? "Khá"
            : "Cần bổ sung",
    },
    {
      label: "Ngữ pháp cốt lõi",
      shortLabel: "Ngữ pháp",
      val: grammarAcc,
      icon: Sparkles,
      status:
        grammarAcc >= 70
          ? "Vững vàng"
          : grammarAcc >= 50
            ? "Trung bình"
            : "Cần củng cố",
    },
    {
      label: "Phản xạ âm thanh",
      shortLabel: "Phản xạ âm",
      val: listeningAcc,
      icon: Headphones,
      status:
        listeningAcc >= 70
          ? "Nhạy bén"
          : listeningAcc >= 50
            ? "Khá"
            : "Ưu tiên luyện",
    },
    {
      label: "Bắt bẫy đề thi",
      shortLabel: "Bắt bẫy đề",
      val: trapDefenseAcc,
      icon: ShieldAlert,
      status:
        trapDefenseAcc >= 70
          ? "Cảnh giác cao"
          : trapDefenseAcc >= 50
            ? "Cẩn thận"
            : "Dễ mắc bẫy",
    },
    {
      label: "Tốc độ đọc lướt",
      shortLabel: "Tốc độ đọc",
      val: speedScore,
      icon: Clock,
      status:
        speedScore >= 80
          ? "Rất nhanh"
          : speedScore >= 60
            ? "Tốt"
            : "Cần tăng tốc",
    },
  ];

  const cornerOffsets = [
    { anchor: "middle" as const, dx: 0, dy: -12 },
    { anchor: "start" as const, dx: 10, dy: 4 },
    { anchor: "start" as const, dx: 10, dy: 14 },
    { anchor: "end" as const, dx: -10, dy: 14 },
    { anchor: "end" as const, dx: -10, dy: 4 },
  ];

  return (
    <div className="space-y-6">
      {/* TẦNG 1: UNIFIED FOLIO RADAR & TARGET SHEET (8 cols vs 4 cols split cleanly by hairline) */}
      <div className="rounded-2xl bg-surface border border-theme grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[var(--xp-border)]">
        {/* Left: 5-Axis Radar & Unboxed Skill Rows */}
        <div className="lg:col-span-8 p-5 sm:p-6 flex flex-col justify-between space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-theme pb-3.5">
            <div className="flex items-center gap-2 min-w-0">
              <BarChart3 className="w-4 h-4 text-brand-text shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <h2 className="text-base sm:text-lg font-bold text-main font-display truncate">
                Biểu đồ năng lực 5 kỹ năng cốt lõi
              </h2>
            </div>
            <span className="text-xs font-semibold text-sub font-sans tabular-nums">
              Chỉ số tổng hợp:{" "}
              <strong className="text-brand-text font-bold">{powerIndex}/100</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
            {/* Calm Monochrome Ink Pentagon Radar */}
            <div className="sm:col-span-6 flex items-center justify-center">
              <div className="w-full max-w-[21rem] aspect-[380/310] flex items-center justify-center">
                <svg className="w-full h-full" viewBox="-16 0 412 310" aria-label="Biểu đồ năng lực 5 trục">
                  {[0.2, 0.4, 0.6, 0.8, 1.0].map((scale, ringIdx) => {
                    const ringPoints = angles
                      .map((angle) => {
                        const x = 190 + 106 * scale * Math.cos(angle);
                        const y = 155 + 106 * scale * Math.sin(angle);
                        return `${x},${y}`;
                      })
                      .join(" ");
                    return (
                      <polygon
                        key={ringIdx}
                        points={ringPoints}
                        fill="none"
                        stroke="var(--color-border)"
                        strokeWidth={ringIdx === 4 ? "1.4" : "1"}
                        strokeDasharray={ringIdx === 4 ? "none" : "3 3"}
                      />
                    );
                  })}

                  {angles.map((angle, lineIdx) => (
                    <line
                      key={lineIdx}
                      x1={190}
                      y1={155}
                      x2={190 + 106 * Math.cos(angle)}
                      y2={155 + 106 * Math.sin(angle)}
                      stroke="var(--color-border)"
                      strokeWidth="1"
                    />
                  ))}

                  <polygon
                    points={competencies
                      .map((c, i) => {
                        const r = (106 * Math.max(15, c.val)) / 100;
                        return `${190 + r * Math.cos(angles[i])},${155 + r * Math.sin(angles[i])}`;
                      })
                      .join(" ")}
                    fill="var(--color-primary)"
                    fillOpacity="0.1"
                    stroke="var(--color-primary)"
                    strokeWidth="2"
                    strokeLinejoin="round"
                    className="transition-all duration-700 ease-out"
                  />

                  {competencies.map((c, i) => {
                    const r = (106 * Math.max(15, c.val)) / 100;
                    const cx = 190 + r * Math.cos(angles[i]);
                    const cy = 155 + r * Math.sin(angles[i]);
                    return (
                      <circle
                        key={i}
                        cx={cx}
                        cy={cy}
                        r="3.5"
                        fill="var(--color-primary)"
                        stroke="var(--xp-surface)"
                        strokeWidth="1.5"
                      />
                    );
                  })}

                  {competencies.map((c, i) => {
                    const cfg = cornerOffsets[i];
                    const tx = 190 + 106 * Math.cos(angles[i]) + cfg.dx;
                    const ty = 155 + 106 * Math.sin(angles[i]) + cfg.dy;
                    return (
                      <text
                        key={i}
                        x={tx}
                        y={ty}
                        textAnchor={cfg.anchor}
                        className="text-xs font-semibold font-sans fill-current text-main select-none"
                      >
                        {c.shortLabel}
                      </text>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* 5 Unboxed Hairline Rows */}
            <div className="sm:col-span-6 divide-y divide-[var(--xp-border)] font-sans">
              {competencies.map((c, idx) => {
                const IconComp = c.icon;
                const barTone =
                  c.val >= 70
                    ? "bg-emerald-accent"
                    : c.val < 50
                      ? "bg-crimson-accent"
                      : "bg-brand";
                return (
                  <div key={idx} className="py-2.5 first:pt-0 last:pb-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-main flex items-center gap-1.5 min-w-0">
                        <IconComp className="w-3.5 h-3.5 text-sub shrink-0" strokeWidth={1.85} aria-hidden="true" />
                        <span className="truncate">{c.label}</span>
                      </span>
                      <div className="flex items-center gap-2 shrink-0 tabular-nums">
                        <span className="text-xs font-medium text-sub">{c.status}</span>
                        <span className="font-bold text-main text-xs">{c.val}%</span>
                      </div>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-canvas-subtle overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barTone} transition-all duration-700`}
                        style={{ width: `${c.val}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-xs text-sub font-sans">
            Chỉ số được chuẩn hóa tự động theo tốc độ xử lý câu và độ chính xác từng phần thi.
          </p>
        </div>

        {/* Right: Target Projection & AI Advice */}
        <div className="lg:col-span-4 p-5 sm:p-6 flex flex-col justify-between space-y-5">
          <div className="flex items-center justify-between gap-2 border-b border-theme pb-3.5">
            <div className="flex items-center gap-2 min-w-0">
              <Target className="w-4 h-4 text-brand-text shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <h2 className="text-base sm:text-lg font-bold text-main font-display truncate">
                Dự phóng 14 ngày
              </h2>
            </div>
            <span className="text-xs font-bold text-brand-text font-sans tabular-nums shrink-0">
              {projectionDeltaLabel}
            </span>
          </div>

          {/* Unboxed Current vs Target Comparison Split by Hairline */}
          <div className="grid grid-cols-2 divide-x divide-[var(--xp-border)] border-y border-theme py-3.5 text-center font-sans">
            <div className="px-2 space-y-1">
              <span className="text-xs font-medium text-sub block">
                Điểm bài thi này
              </span>
              <div className="text-2xl font-bold font-display tabular-nums text-main">
                {examResult.scaledScore}
              </div>
              <span className="text-xs text-sub tabular-nums block">
                Đúng {examResult.accuracyPercent}%
              </span>
            </div>

            <div className="px-2 space-y-1">
              <span className="text-xs font-semibold text-brand-text block">
                Mục tiêu khả thi
              </span>
              <div className="text-2xl font-bold font-display tabular-nums text-brand-text flex items-center justify-center gap-1">
                <span>{targetProjectionMin}</span>
                {targetProjectionMax > targetProjectionMin && (
                  <>
                    <span className="text-sm font-sans text-sub">–</span>
                    <span>{targetProjectionMax}</span>
                  </>
                )}
              </div>
              <span className="text-xs font-medium text-emerald-text block">
                Sau 14 ngày ôn luyện
              </span>
            </div>
          </div>

          {/* Unboxed 3-Step Gain Breakdown */}
          <div className="space-y-2 text-xs font-sans">
            <div className="flex items-center justify-between text-sub font-semibold">
              <span>Lộ trình tích lũy</span>
              <span className="text-brand-text tabular-nums">
                Mục tiêu {targetProjectionMax}
              </span>
            </div>

            <div className="divide-y divide-[var(--xp-border)]">
              <div className="py-1.5 flex items-center justify-between">
                <span className="text-main">1. Sửa bẫy câu sai</span>
                <span className="font-semibold text-emerald-text tabular-nums">{stageGainLabels[0]}</span>
              </div>
              <div className="py-1.5 flex items-center justify-between">
                <span className="text-main">2. Luyện Dictation nghe chép</span>
                <span className="font-semibold text-emerald-text tabular-nums">{stageGainLabels[1]}</span>
              </div>
              <div className="py-1.5 flex items-center justify-between">
                <span className="text-main">3. Ôn 50 từ Flashcard SRS</span>
                <span className="font-semibold text-emerald-text tabular-nums">{stageGainLabels[2]}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5" aria-live="polite">
            {!overallAiAdvice ? (
              <button
                type="button"
                onClick={onGetOverallAiAdvice}
                className="w-full py-2.5 px-4 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors font-sans"
              >
                <Wand2 className="w-4 h-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
                <span>Nhận lời khuyên chiến lược AI</span>
              </button>
            ) : overallAiAdvice.loading ? (
              <div className="py-2.5 px-3 border-t border-theme flex items-center gap-2 text-xs text-sub font-sans">
                <RefreshCw className="w-4 h-4 animate-spin text-brand-text shrink-0" strokeWidth={1.85} aria-hidden="true" />
                <span>AI Tutor đang phân tích bài thi và lộ trình 14 ngày...</span>
              </div>
            ) : (
              <div className="pt-3 border-t border-theme space-y-2 text-xs font-sans">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-brand-text flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
                    <span>Nhận xét từ AI Coach</span>
                  </span>
                  <button
                    type="button"
                    onClick={onGetOverallAiAdvice}
                    className="text-xs text-brand-text hover:underline flex items-center gap-1 cursor-pointer font-semibold"
                  >
                    <RefreshCw className="w-3 h-3" strokeWidth={1.85} aria-hidden="true" />
                    <span>Làm mới</span>
                  </button>
                </div>
                <div className="text-main leading-relaxed whitespace-pre-line select-text max-h-36 overflow-y-auto pr-1">
                  {overallAiAdvice.content}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* TẦNG 2A: WEAKNESSES (Section header on canvas + single-level cards, zero double wrapping) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-crimson-text shrink-0" strokeWidth={1.85} aria-hidden="true" />
            <h2 className="text-base sm:text-lg font-bold text-main font-display">
              Lỗ hổng trọng điểm & bẫy đề thi cần sửa
            </h2>
          </div>
          <span className="text-xs font-medium text-sub font-sans tabular-nums">
            {examResult.weaknesses.length} phần trọng tâm
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {examResult.weaknesses.slice(0, 3).map((w, idx) => {
            const isHigh = w.priority === "HIGH";
            return (
              <div
                key={idx}
                className="p-4 sm:p-5 rounded-2xl bg-surface border border-theme flex flex-col justify-between space-y-3 font-sans"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-main text-sm font-display truncate">
                      {w.partTitle}
                    </span>
                    <span
                      className={`text-xs font-semibold shrink-0 ${
                        isHigh ? "text-crimson-text" : "text-amber-text"
                      }`}
                    >
                      {isHigh ? "Khẩn cấp" : "Cần lưu ý"}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-sub leading-relaxed select-text">
                    {w.issue}
                  </p>
                </div>

                <div className="pt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-theme text-xs">
                  <span className="text-sub font-medium tabular-nums">
                    Độ đúng:{" "}
                    <strong className="text-crimson-text font-bold">
                      {w.accuracyPercent || 0}%
                    </strong>{" "}
                    ({w.correctCount || 0}/{w.totalQuestions || 0})
                  </span>

                  {w.partNumber && (
                    <button
                      type="button"
                      onClick={() => onNavigateToReviewPart(w.partNumber!)}
                      className="text-brand-text hover:underline font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <span>Xem Part {w.partNumber}</span>
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* TẦNG 2B: STRENGTHS & DAILY 45-MIN SPLIT (Single flat split sheet) */}
      <div className="rounded-2xl bg-surface border border-theme grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[var(--xp-border)]">
        <div className="lg:col-span-7 p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-emerald-text shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <h2 className="text-base sm:text-lg font-bold text-main font-display truncate">
                Điểm mạnh đã làm chủ
              </h2>
            </div>
            <span className="text-xs font-medium text-sub font-sans tabular-nums shrink-0">
              {examResult.strengths.length} điểm mạnh
            </span>
          </div>

          <ul className="divide-y divide-[var(--xp-border)] border-t border-theme font-sans">
            {examResult.strengths.map((s, idx) => (
              <li
                key={idx}
                className="py-2.5 flex items-start gap-2.5 text-xs sm:text-sm text-main leading-relaxed"
              >
                <Check className="w-4 h-4 text-emerald-text shrink-0 mt-0.5" strokeWidth={2} aria-hidden="true" />
                <span className="select-text">{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between space-y-4 font-sans">
          <div className="flex items-center gap-2 text-main">
            <Clock className="w-4 h-4 text-brand-text shrink-0" strokeWidth={1.85} aria-hidden="true" />
            <span className="text-sm sm:text-base font-bold font-display">
              Khung thời lượng ôn luyện (45 phút/ngày)
            </span>
          </div>

          <div className="grid grid-cols-3 divide-x divide-[var(--xp-border)] border-y border-theme py-3.5 text-center tabular-nums">
            <div className="px-2">
              <span className="font-bold text-brand-text text-base sm:text-lg block">20p</span>
              <span className="text-xs text-sub font-medium">Dictation</span>
            </div>
            <div className="px-2">
              <span className="font-bold text-main text-base sm:text-lg block">15p</span>
              <span className="text-xs text-sub font-medium">Sửa bẫy đề</span>
            </div>
            <div className="px-2">
              <span className="font-bold text-amber-text text-base sm:text-lg block">10p</span>
              <span className="text-xs text-sub font-medium">Flashcard SRS</span>
            </div>
          </div>

          <p className="text-xs text-sub leading-relaxed">
            Duy trì đều đặn 45 phút mỗi ngày theo nhịp này giúp củng cố phản xạ nghe và trí nhớ dài hạn ổn định nhất.
          </p>
        </div>
      </div>

      {/* TẦNG 3: 14-DAY 3-STAGE PLAN (Section header on canvas + unified 3-column sheet) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-brand-text shrink-0" strokeWidth={1.85} aria-hidden="true" />
            <h2 className="text-base sm:text-lg font-bold text-main font-display">
              Lộ trình 3 chặng hành động
            </h2>
          </div>
          <span className="text-xs font-medium text-sub font-sans">
            Chu kỳ 14 ngày
          </span>
        </div>

        <div className="rounded-2xl bg-surface border border-theme grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--xp-border)]">
          {/* Stage 1 */}
          <div className="p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs font-sans">
                <span className="font-semibold text-crimson-text">
                  Chặng 1 · Ngày 1–3
                </span>
                <span className="font-semibold text-sub">Ưu tiên #1</span>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-main font-display">
                Giải mã bẫy câu sai
              </h3>
              <p className="text-xs sm:text-sm text-sub leading-relaxed font-sans">
                {examResult.recommendations[0] ||
                  "Đọc kỹ mục Lời giải chi tiết ở Tab 2 để nắm rõ cấu trúc gây nhiễu và từ vựng cốt lõi."}
              </p>
            </div>

            <button
              type="button"
              onClick={onNavigateToReview}
              className="w-full py-2 px-4 rounded-full bg-surface-input border border-theme hover:border-brand text-main hover:text-brand-text text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer font-sans transition-colors"
            >
              <BookOpen className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
              <span>Xem lời giải Tab 2</span>
            </button>
          </div>

          {/* Stage 2 */}
          <div className="p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs font-sans">
                <span className="font-semibold text-emerald-text">
                  Chặng 2 · Ngày 4–8
                </span>
                <span className="font-semibold text-emerald-text tabular-nums">+50 XP</span>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-main font-display">
                Luyện Dictation nghe
              </h3>
              <p className="text-xs sm:text-sm text-sub leading-relaxed font-sans">
                {examResult.recommendations[1] ||
                  "Luyện thêm chế độ Dictation nghe chép chính tả để nâng phản xạ âm thanh cho phần Nghe."}
              </p>
            </div>

            <Link
              href="/study/listening-speaking?mode=dictation"
              className="w-full py-2 px-4 rounded-full bg-surface-input border border-theme hover:border-brand text-main hover:text-brand-text text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer font-sans transition-colors"
            >
              <Headphones className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
              <span>Vào phòng Dictation</span>
            </Link>
          </div>

          {/* Stage 3 */}
          <div className="p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs font-sans">
                <span className="font-semibold text-amber-text">
                  Chặng 3 · Ngày 9–14
                </span>
                <span className="font-semibold text-amber-text tabular-nums">+30 Vàng</span>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-main font-display">
                Ôn trí nhớ từ vựng SRS
              </h3>
              <p className="text-xs sm:text-sm text-sub leading-relaxed font-sans">
                {examResult.recommendations[2] ||
                  "Ôn tập từ vựng Flashcard ngắt quãng để mở rộng vốn từ thương mại và học thuật."}
              </p>
            </div>

            <Link
              href="/review"
              className="w-full py-2 px-4 rounded-full bg-surface-input border border-theme hover:border-brand text-main hover:text-brand-text text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer font-sans transition-colors"
            >
              <Bookmark className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
              <span>Ôn Flashcard SRS</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
