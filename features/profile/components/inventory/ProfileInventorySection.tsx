"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  Crown,
  Glasses,
  GraduationCap,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { ShopCosmeticItem } from "../../types";

interface ProfileInventorySectionProps {
  streakFreezes: number;
  inventory: ShopCosmeticItem[];
  equippingItemId?: string | null;
  onEquipItem?: (itemId: string, equip: boolean) => void;
}

function CosmeticVectorIcon({
  itemId,
  active,
}: {
  itemId: string;
  active: boolean;
}) {
  const tone = active
    ? "text-[#0059bb] dark:text-sky-400"
    : "text-slate-400 dark:text-slate-500";

  switch (itemId) {
    case "premium_owl":
      return <GraduationCap className={`w-4 h-4 shrink-0 ${tone}`} />;
    case "cyber_glasses":
      return <Glasses className={`w-4 h-4 shrink-0 ${tone}`} />;
    case "golden_badge":
      return <Crown className={`w-4 h-4 shrink-0 ${active ? "text-amber-500" : tone}`} />;
    case "ielts_champion_cape":
      return <Award className={`w-4 h-4 shrink-0 ${tone}`} />;
    default:
      return <Sparkles className={`w-4 h-4 shrink-0 ${tone}`} />;
  }
}

export function ProfileInventorySection({
  streakFreezes,
  inventory,
  equippingItemId = null,
  onEquipItem,
}: ProfileInventorySectionProps) {
  const equippableItems = inventory.filter((item) => item.equippable);

  return (
    <section
      aria-label="Trang bị và vật phẩm XP Shop"
      className="space-y-3 pb-6 border-b border-slate-200/80 dark:border-slate-800"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
          Kho đồ & Trang bị
        </h2>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0059bb] dark:text-sky-400 hover:underline"
        >
          XP Shop
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Unified hairline list — no separate boxed sub-card */}
      <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
        <div className="py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-4 h-4 text-[#0059bb] dark:text-sky-400 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                Bùa Bảo Vệ Streak
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Tự động giữ chuỗi khi lỡ 1 ngày
              </p>
            </div>
          </div>
          <span className="text-sm font-bold text-[#0059bb] dark:text-sky-400 tabular-nums shrink-0">
            {streakFreezes}
          </span>
        </div>

        {equippableItems.map((item) => {
          const isBusy = equippingItemId === item.id;
          return (
            <div
              key={item.id}
              className="py-2.5 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <CosmeticVectorIcon itemId={item.id} active={item.owned} />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                    {item.name}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {item.owned
                      ? item.equipped
                        ? "Đang hiển thị trên Avatar"
                        : "Đã sở hữu"
                      : "Chưa sở hữu"}
                  </p>
                </div>
              </div>

              {item.owned ? (
                <button
                  type="button"
                  disabled={isBusy || !onEquipItem}
                  onClick={() => onEquipItem?.(item.id, !item.equipped)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-semibold border transition-colors shrink-0 inline-flex items-center gap-1 ${
                    item.equipped
                      ? "border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100"
                      : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-[#0059bb] hover:text-[#0059bb]"
                  }`}
                >
                  {isBusy ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : item.equipped ? (
                    "Tháo"
                  ) : (
                    "Trang bị"
                  )}
                </button>
              ) : (
                <Link
                  href="/shop"
                  className="text-[11px] font-semibold text-[#0059bb] dark:text-sky-400 hover:underline shrink-0"
                >
                  Mua tại Shop
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
