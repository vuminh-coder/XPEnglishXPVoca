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
  const tone = active ? "text-brand-text" : "text-muted-theme";

  switch (itemId) {
    case "premium_owl":
      return <GraduationCap className={`w-4 h-4 shrink-0 ${tone}`} />;
    case "cyber_glasses":
      return <Glasses className={`w-4 h-4 shrink-0 ${tone}`} />;
    case "golden_badge":
      return <Crown className={`w-4 h-4 shrink-0 ${active ? "text-amber-text" : tone}`} />;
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
  const ownedEquippable = inventory.filter((item) => item.equippable && item.owned);

  return (
    <section aria-label="Trang bị và vật phẩm XP Shop" className="space-y-3">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-display text-base font-bold tracking-tight text-main">
          Kho đồ
        </h2>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-text hover:underline"
        >
          XP Shop
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="divide-y divide-[var(--xp-border)]">
        <div className="py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-4 h-4 text-brand-text shrink-0" aria-hidden="true" />
            <p className="text-sm font-semibold text-main truncate">
              Bùa Bảo Vệ Streak
            </p>
          </div>
          <span className="text-sm font-bold text-brand-text tabular-nums shrink-0">
            {streakFreezes}
          </span>
        </div>

        {ownedEquippable.length === 0 ? (
          <div className="py-3 flex items-center justify-between gap-3">
            <p className="text-xs text-sub">Chưa có vật phẩm trang bị</p>
            <Link
              href="/shop"
              className="min-h-9 inline-flex items-center text-xs font-semibold text-brand-text hover:underline shrink-0"
            >
              Mở Shop
            </Link>
          </div>
        ) : (
          ownedEquippable.map((item) => {
            const isBusy = equippingItemId === item.id;
            return (
              <div
                key={item.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <CosmeticVectorIcon itemId={item.id} active={item.owned} />
                  <p className="text-sm font-semibold text-main truncate">
                    {item.name}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isBusy || !onEquipItem}
                  onClick={() => onEquipItem?.(item.id, !item.equipped)}
                  className={`min-h-9 sm:min-h-8 px-3.5 py-1 rounded-full text-xs font-semibold border transition-colors shrink-0 inline-flex items-center gap-1 cursor-pointer active:scale-95 ${
                    item.equipped
                      ? "border-emerald-accent/35 bg-emerald-tint text-emerald-text"
                      : "border-theme bg-surface text-sub hover:border-brand hover:text-brand-text"
                  }`}
                >
                  {isBusy ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : item.equipped ? (
                    "Tháo"
                  ) : (
                    "Trang bị"
                  )}
                </button>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
