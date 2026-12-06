"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Check, Crown, Gift, Sparkles } from "lucide-react";
import { ExamType, PlanKey } from "../../types";
import { PLANS, SUCCESS_STORIES } from "../../constants";
import { useUserStore } from "@/stores/userStore";

export interface PremiumPlanDeckProps {
  selectedPlanKey: PlanKey;
  onSelectPlan: (key: PlanKey) => void;
  targetExam?: ExamType;
  currentScore?: number;
  setCurrentScore?: (score: number) => void;
  estimatedProScore?: number;
  onSelectExam?: (exam: ExamType) => void;
  onOpenComparisonTab?: () => void;
  onOpenFaqTab?: () => void;
}

const PLAN_ORDER: PlanKey[] = ["monthly", "yearly", "lifetime"];

const ROADMAP_PHASES = [
  { step: "Tuần 1–2", desc: "Vá nền tảng 215 chủ đề SM-2" },
  { step: "Tuần 3–5", desc: "Chỉnh IPA & phản xạ Dictation" },
  { step: "Tuần 6–8", desc: "Luyện đề tổng hợp và giữ vững Streak" },
];

/**
 * Tab 1 ("Gói & Bảng giá"):
 * 1) Bảng giá 3 cột căn đều tuyệt đối (symmetric padding -> cùng bề rộng nút CTA, zero lệch px).
 * 2) Dải tương tác bên dưới (7/12 Bộ dự báo điểm + 5/12 Trải nghiệm thực tế học viên)
 *    giúp lấp đầy hoàn hảo khung hình 1440×900 mà không đóng khung nặng nề.
 */
export function PremiumPlanDeck({
  selectedPlanKey,
  onSelectPlan,
  targetExam = "toeic",
  currentScore = 600,
  setCurrentScore,
  estimatedProScore = 860,
  onSelectExam,
  onOpenComparisonTab,
  onOpenFaqTab,
}: PremiumPlanDeckProps) {
  const user = useUserStore((s) => s.user);
  const isToeic = targetExam === "toeic";
  const minScore = isToeic ? 300 : 3.0;
  const maxScore = isToeic ? 900 : 8.0;
  const scoreStep = isToeic ? 10 : 0.5;
  const scoreGain = isToeic ? 260 : 1.5;
  const fmt = (val: number) => (isToeic ? String(Math.round(val)) : val.toFixed(1));

  return (
    <div className="space-y-6">
      {/* 1. Symmetric 3-Column Hairline Pricing Deck */}
      <section aria-label="Bảng giá gói Premium">
        <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-[var(--xp-border)] border-b border-theme">
          {PLAN_ORDER.map((key) => {
            const plan = PLANS[key];
            const isYearly = key === "yearly";
            const isSelected = selectedPlanKey === key;
            const isCurrentActive = Boolean(user?.isPremium && user?.premiumTier === key);
            const shortName = plan.name.split("(")[0].trim();
            const mainGift = plan.gifts[0];
            const GiftIcon = key === "lifetime" ? Crown : Gift;

            return (
              <article
                key={key}
                onClick={() => onSelectPlan(key)}
                aria-current={isSelected ? "true" : undefined}
                className={`relative flex flex-col p-4 sm:p-5 transition-colors cursor-pointer ${
                  isYearly
                    ? "bg-brand-tint"
                    : isSelected
                    ? "bg-canvas-subtle"
                    : "hover:bg-surface-hover"
                }`}
              >
                {isYearly && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-0 right-0 h-[2.5px] bg-brand"
                  />
                )}

                {/* Eyebrow */}
                <div className="flex items-center justify-between gap-2 min-h-5">
                  <span
                    className={`text-xs font-bold uppercase tracking-wider ${
                      isCurrentActive
                        ? "text-emerald-600 dark:text-emerald-400"
                        : isYearly
                        ? "text-brand-text"
                        : key === "lifetime"
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-sub"
                    }`}
                  >
                    {isCurrentActive
                      ? "Gói đang sử dụng"
                      : isYearly
                      ? "Phổ biến nhất · Tiết kiệm 45%"
                      : key === "lifetime"
                      ? "Trả 1 lần · Trọn đời"
                      : "Linh hoạt từng tháng"}
                  </span>
                  {isCurrentActive && <Check className="w-4 h-4 text-emerald-500 stroke-[2.8]" />}
                </div>

                {/* Title & Price */}
                <h2 className="mt-2 text-sm font-bold text-sub">{plan.name}</h2>
                <div className="mt-1.5 flex items-baseline gap-2 flex-wrap">
                  <span className="text-3xl font-black text-main font-display tabular-nums tracking-tight">
                    {plan.pricePerMonthFormatted}
                  </span>
                  {key !== "lifetime" && (
                    <span className="text-xs font-semibold text-sub">/ tháng</span>
                  )}
                  {isYearly && (
                    <span className="text-xs font-medium text-muted-theme line-through tabular-nums">
                      99.000 đ
                    </span>
                  )}
                </div>

                <p className="mt-1 text-xs font-medium text-sub min-h-5 leading-relaxed">
                  {key === "yearly" ? (
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                      Tổng 828.000 đ/năm · chỉ ~2.300 đ/ngày
                    </span>
                  ) : key === "lifetime" ? (
                    "Đầu tư 1 lần duy nhất, nhận mọi cập nhật mới"
                  ) : (
                    "Thanh toán từng tháng, hủy bất kỳ lúc nào"
                  )}
                </p>

                {/* Concise highlights */}
                <ul className="mt-3.5 space-y-1.5 text-xs font-medium text-sub flex-1">
                  {mainGift && (
                    <li className="flex items-start gap-2 font-bold text-amber-700 dark:text-amber-300">
                      <GiftIcon className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-500" />
                      <span className="leading-snug">
                        {mainGift.text.replace(/\s*\(.*?\)\s*/g, " ").trim()}
                      </span>
                    </li>
                  )}
                  {plan.keyHighlights.slice(0, 4).map((hl) => (
                    <li key={hl} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400 stroke-[2.6]" />
                      <span className="leading-snug">{hl}</span>
                    </li>
                  ))}
                </ul>

                {/* Symmetric CTA (Rule 18: Single Primary Button on Yearly) */}
                <div className="mt-4">
                  {isCurrentActive && key === "lifetime" ? (
                    <Link
                      href="/profile"
                      className="w-full h-10 px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 transition-colors"
                    >
                      <Crown className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
                      <span>Đang sở hữu trọn đời</span>
                    </Link>
                  ) : (
                    <Link
                      href={`/premium/checkout?plan=${key}`}
                      onClick={() => onSelectPlan(key)}
                      className={`w-full h-10 px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)] ${
                        isYearly
                          ? "bg-brand hover:bg-brand-hover text-white"
                          : "bg-canvas-subtle hover:bg-surface-hover border border-theme text-main"
                      }`}
                    >
                      <span>
                        {isCurrentActive
                          ? `Gia hạn ${shortName}`
                          : user?.isPremium
                          ? `Nâng cấp ${shortName}`
                          : isYearly
                          ? "Kích hoạt gói 1 năm"
                          : `Chọn ${shortName}`}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 2. Lower Interactive Decision Band (7/12 Score Simulator + 5/12 Real Outcomes & Links) */}
      <section
        aria-label="Dự báo hiệu quả và cảm nhận học viên"
        className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-0 lg:divide-x lg:divide-[var(--xp-border)] items-start"
      >
        {/* Left (7/12): Interactive Score Simulator */}
        <div className="lg:col-span-7 lg:pr-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-main font-display flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-brand-text" />
                <span>Dự báo bứt phá sau 8 tuần học XP Pro</span>
              </h2>
              <p className="text-xs text-sub font-medium mt-0.5">
                Kéo mức điểm hiện tại để xem lộ trình dự kiến khi luyện đều 20 phút/ngày
              </p>
            </div>

            <div
              role="group"
              aria-label="Chọn kỳ thi mục tiêu"
              className="flex items-center gap-4 border-b border-theme"
            >
              {(["toeic", "ielts"] as ExamType[]).map((exam) => {
                const active = targetExam === exam;
                return (
                  <button
                    key={exam}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelectExam?.(exam)}
                    className={`pb-1.5 text-xs border-b-2 -mb-px transition-colors cursor-pointer ${
                      active
                        ? "border-brand text-brand-text font-extrabold"
                        : "border-transparent text-sub hover:text-main font-semibold"
                    }`}
                  >
                    {exam.toUpperCase()}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center py-1">
            <div className="sm:col-span-7 space-y-2">
              <div className="flex items-baseline justify-between">
                <label
                  htmlFor="premium-tab1-score-range"
                  className="text-xs font-semibold text-sub"
                >
                  Điểm {targetExam.toUpperCase()} hiện tại
                </label>
                <span className="text-sm font-black text-main tabular-nums">
                  {fmt(currentScore)}
                </span>
              </div>
              <input
                id="premium-tab1-score-range"
                type="range"
                min={minScore}
                max={maxScore}
                step={scoreStep}
                value={currentScore}
                onChange={(e) => setCurrentScore?.(Number(e.target.value))}
                className="w-full accent-[var(--color-primary)] cursor-pointer"
              />
              <div className="flex justify-between text-xs font-medium text-muted-theme tabular-nums">
                <span>{fmt(minScore)}</span>
                <span>{fmt(maxScore)}</span>
              </div>
            </div>

            <div className="sm:col-span-5 sm:pl-5 sm:border-l border-theme flex items-end justify-between sm:block">
              <p className="text-xs font-semibold text-sub">
                Mục tiêu dự kiến
              </p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span
                  data-testid="premium-projected-score"
                  className="text-3xl font-black font-display text-emerald-600 dark:text-emerald-400 tabular-nums leading-none"
                >
                  {fmt(estimatedProScore)}
                </span>
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                  +{isToeic ? scoreGain : scoreGain.toFixed(1)}
                </span>
              </div>
            </div>
          </div>

          {/* 3 timeline phases */}
          <dl className="grid grid-cols-1 min-[400px]:grid-cols-3 gap-3 sm:gap-4 pt-3 border-t border-theme text-xs">
            {ROADMAP_PHASES.map((phase) => (
              <div key={phase.step}>
                <dt className="font-bold text-brand-text">{phase.step}</dt>
                <dd className="text-sub font-medium mt-0.5 leading-snug">
                  {phase.desc}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Right (5/12): Concise Learner Proof & Quick Tab Cross-Links (clears bottom-right FAB) */}
        <div className="lg:col-span-5 lg:pl-8 lg:pr-14 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-sm sm:text-base font-bold text-main font-display">
              Học viên đạt mục tiêu
            </h2>
            {onOpenComparisonTab && (
              <button
                type="button"
                onClick={onOpenComparisonTab}
                className="text-xs font-semibold text-brand-text hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>So sánh Free vs Pro</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="divide-y divide-[var(--xp-border)] border-y border-theme">
            {SUCCESS_STORIES.slice(0, 2).map((story) => (
              <div key={story.name} className="py-2.5 space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-main truncate">
                    {story.name}{" "}
                    <span className="font-medium text-muted-theme">· {story.role}</span>
                  </span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                    {story.badge}
                  </span>
                </div>
                <p className="text-xs text-sub leading-relaxed line-clamp-2">
                  &ldquo;{story.quote}&rdquo;
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-sub font-medium">
            <span>Gói đang chọn: <strong className="text-main">{PLANS[selectedPlanKey].name.split("(")[0].trim()}</strong></span>
            {onOpenFaqTab && (
              <button
                type="button"
                onClick={onOpenFaqTab}
                className="font-semibold text-sub hover:text-brand-text cursor-pointer min-h-[2.25rem] sm:min-h-0 inline-flex items-center"
              >
                Xem hỏi đáp và trạng thái gói
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
