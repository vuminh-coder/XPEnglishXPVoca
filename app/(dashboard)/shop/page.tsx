"use client";
import React, { useState, useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import {
  Coins,
  Flame,
  Zap,
  Sparkles,
  Check,
  ShoppingBag,
  Shirt,
  ShieldCheck,
  Crown,
  Trophy,
  PackageCheck,
} from "lucide-react";
import { useNotificationStore } from "@/stores/notificationStore";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { ShopSuiteNavTabs } from "@/shared/components/layout/nav-tabs";

interface ShopItem {
  id: string;
  name: string;
  desc: string;
  cost: number;
  icon: React.ReactNode;
  accentBg: string;
  accentText: string;
  category: "consumable" | "cosmetic";
  tag: string;
  comingSoon?: boolean;
}

export default function ShopPage() {
  const { addToast } = useNotificationStore();
  const { user } = useAuthStore();
  const [purchasingId, setPurchasingId] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [purchasedItems, setPurchasedItems] = useState<Set<string>>(new Set());
  const [isEquipping, setIsEquipping] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<"all" | "consumable" | "cosmetic">("all");
  const [renderNowMs, setRenderNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setRenderNowMs(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!user) return;
    fetch("/api/shop/inventory")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.purchaseLogs) {
          const purchased = new Set<string>(
            data.purchaseLogs.map((log: any) => log.itemId)
          );
          setPurchasedItems(purchased);
        }
      })
      .catch((err) => console.error("Error loading shop inventory:", err));
  }, [user]);

  const shopItems: ShopItem[] = [
    {
      id: "streak_freeze",
      name: "Bảo Hộ Lửa (Streak Freeze)",
      desc: "Bảo vệ chuỗi ngọn lửa Streak của bạn không bị ngắt quãng khi bạn lỡ bận 1 ngày không học.",
      cost: 50,
      icon: <Flame className="w-5 h-5 text-orange-500 stroke-[2.2]" />,
      accentBg: "bg-orange-50 dark:bg-orange-950/40 border-orange-200/80 dark:border-orange-800",
      accentText: "text-orange-600 dark:text-orange-400",
      category: "consumable",
      tag: "Vật phẩm Hỗ trợ",
    },
    {
      id: "double_xp",
      name: "Thẻ Nhân Đôi XP (30 Phút)",
      desc: "Tăng gấp đôi 2x toàn bộ số điểm XP nhận được khi luyện tập bài học trong 30 phút kế tiếp.",
      cost: 100,
      icon: <Zap className="w-5 h-5 text-amber-500 stroke-[2.2]" />,
      accentBg: "bg-amber-50 dark:bg-amber-950/40 border-amber-200/80 dark:border-amber-800",
      accentText: "text-amber-600 dark:text-amber-400",
      category: "consumable",
      tag: "Vật phẩm Hỗ trợ",
    },
    {
      id: "energy_boost",
      name: "Bình Tăng Tốc Năng Lượng (Sắp ra mắt)",
      desc: "Tính năng giới hạn năng lượng đang được hoàn thiện. Vật phẩm tạm thời chưa mở bán để bảo vệ Vàng của bạn.",
      cost: 75,
      icon: <Coins className="w-5 h-5 text-slate-400 stroke-[2.2]" />,
      accentBg: "bg-slate-100 dark:bg-slate-800 border-slate-200/80 dark:border-slate-700",
      accentText: "text-slate-500 dark:text-slate-400",
      category: "consumable",
      tag: "Sắp ra mắt",
      comingSoon: true,
    },
    {
      id: "super_streak_shield",
      name: "Khiên Kim Cương (Streak Shield 3 Ngày)",
      desc: "Khiên phòng thủ tối thượng bảo vệ chuỗi Streak liên tục trong 3 ngày vắng mặt không bị mất điểm.",
      cost: 120,
      icon: <ShieldCheck className="w-5 h-5 text-blue-500 stroke-[2.2]" />,
      accentBg: "bg-blue-50 dark:bg-blue-950/40 border-blue-200/80 dark:border-blue-800",
      accentText: "text-[#0059bb] dark:text-sky-400",
      category: "consumable",
      tag: "Vật phẩm Hỗ trợ",
    },
    {
      id: "premium_owl",
      name: "Mũ Cử Nhân Cú Vàng (Owl Graduate Hat)",
      desc: "Trang bị Mũ tốt nghiệp cử nhân cho Avatar Cú của bạn. Tự tin khẳng định đẳng cấp học viên xuất sắc.",
      cost: 250,
      icon: <Crown className="w-5 h-5 text-yellow-500 stroke-[2.2]" />,
      accentBg: "bg-yellow-50 dark:bg-yellow-950/40 border-yellow-200/80 dark:border-yellow-800",
      accentText: "text-yellow-600 dark:text-yellow-400",
      category: "cosmetic",
      tag: "Trang phục Avatar",
    },
    {
      id: "cyber_glasses",
      name: "Kính Cyberpunk Neon (Futuristic Shades)",
      desc: "Cặp kính phát sáng công nghệ tương lai dành riêng cho chiến thần từ vựng PvP đỉnh cao.",
      cost: 200,
      icon: <Sparkles className="w-5 h-5 text-cyan-500 stroke-[2.2]" />,
      accentBg: "bg-cyan-50 dark:bg-cyan-950/40 border-cyan-200/80 dark:border-cyan-800",
      accentText: "text-cyan-600 dark:text-cyan-400",
      category: "cosmetic",
      tag: "Trang phục Avatar",
    },
    {
      id: "golden_badge",
      name: "Vương Miện Hoàng Gia (Royal Gold Crown)",
      desc: "Vương miện lấp lánh biểu trưng cho vị trí Top 1 Bảng xếp hạng XP toàn quốc.",
      cost: 300,
      icon: <Trophy className="w-5 h-5 text-amber-500 stroke-[2.2]" />,
      accentBg: "bg-amber-50 dark:bg-amber-950/40 border-amber-200/80 dark:border-amber-800",
      accentText: "text-amber-600 dark:text-amber-400",
      category: "cosmetic",
      tag: "Trang phục Avatar",
    },
    {
      id: "ielts_champion_cape",
      name: "Áo Choàng Quán Quân IELTS 8.5+ (Champion Cape)",
      desc: "Áo choàng nhung đỏ thêu rồng vàng huyền thoại dành cho học viên vượt ngưỡng 8.5+ IELTS.",
      cost: 350,
      icon: <Shirt className="w-5 h-5 text-purple-500 stroke-[2.2]" />,
      accentBg: "bg-purple-50 dark:bg-purple-950/40 border-purple-200/80 dark:border-purple-800",
      accentText: "text-purple-600 dark:text-purple-400",
      category: "cosmetic",
      tag: "Trang phục Avatar",
    },
  ];

  const itemEmojiMap: Record<string, { emoji: string; name: string }> = {
    premium_owl: { emoji: "🎓", name: "Mũ Cử Nhân Cú Vàng" },
    cyber_glasses: { emoji: "🕶️", name: "Kính Cyberpunk Neon" },
    golden_badge: { emoji: "👑", name: "Vương Miện Hoàng Gia" },
    ielts_champion_cape: { emoji: "🦸", name: "Áo Choàng Quán Quân" },
  };

  const filteredItems = shopItems.filter((item) => {
    if (categoryFilter === "all") return true;
    return item.category === categoryFilter;
  });

  const handlePurchase = async (itemId: string, cost: number) => {
    const currentCoins = user?.coins ?? 0;
    if (currentCoins < cost) {
      addToast({
        type: "error",
        title: "Không đủ Vàng 🪙",
        message: `Bạn cần ${cost} Vàng nhưng hiện chỉ có ${currentCoins} Vàng. Hãy tích cực học tập để tích lũy thêm!`,
      });
      return;
    }

    setPurchasingId(itemId);

    try {
      const res = await fetch("/api/shop/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId }),
      });

      const data = await res.json();

      if (data.success) {
        setPurchasingId(null);
        setSuccessId(itemId);
        setPurchasedItems((prev) => new Set([...prev, itemId]));

        addToast({
          type: "success",
          title: "Mua vật phẩm thành công! 🎉",
          message: data.message || `Bạn đã mua thành công vật phẩm với giá ${cost} Vàng.`,
        });

        if (user) {
          useAuthStore.setState({
            user: {
              ...user,
              coins: typeof data.coins === "number" ? data.coins : currentCoins - cost,
              streakFreezes:
                typeof data.streakFreezes === "number"
                  ? data.streakFreezes
                  : itemId === "streak_freeze"
                  ? (user.streakFreezes || 0) + 1
                  : itemId === "super_streak_shield"
                  ? (user.streakFreezes || 0) + 3
                  : user.streakFreezes,
              doubleXpUntil:
                data.doubleXpUntil !== undefined ? data.doubleXpUntil : user.doubleXpUntil,
            },
          });
        }

        setTimeout(() => setSuccessId(null), 2500);
      } else {
        setPurchasingId(null);
        addToast({
          type: "error",
          title: "Giao dịch thất bại",
          message: data.error || "Có lỗi xảy ra trong quá trình mua vật phẩm.",
        });
      }
    } catch (e) {
      console.error(e);
      setPurchasingId(null);
      addToast({
        type: "error",
        title: "Lỗi kết nối",
        message: "Không thể kết nối đến máy chủ. Vui lòng thử lại sau.",
      });
    }
  };

  const handleEquip = async (itemId: string, equip: boolean) => {
    setIsEquipping(itemId);
    try {
      const res = await fetch("/api/shop/equip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, equip }),
      });
      const data = await res.json();
      if (data.success) {
        const itemInfo = itemEmojiMap[itemId];
        addToast({
          type: "success",
          title: equip ? "Trang bị thành công! ✨" : "Tháo trang bị thành công",
          message: equip
            ? `${itemInfo.name} đã được trang bị cho Avatar của bạn.`
            : "Đã khôi phục Avatar mặc định.",
        });

        if (user) {
          useAuthStore.setState({
            user: {
              ...user,
              avatarEmoji: equip ? itemInfo.emoji : "🦉",
            },
          });
        }
      } else {
        addToast({
          type: "error",
          title: "Không thể trang bị",
          message: data.error || "Giao dịch thất bại.",
        });
      }
    } catch (e) {
      console.error(e);
      addToast({
        type: "error",
        title: "Lỗi hệ thống",
        message: "Không thể kết nối tới máy chủ.",
      });
    } finally {
      setIsEquipping(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#fffefb] dark:bg-[#05070b] space-y-6 pb-24 sm:pb-12 font-sans antialiased text-slate-800 dark:text-slate-200" suppressHydrationWarning>
      {/* ─── APP TOP HEADER (56px Baseline) ─── */}
      <AppTopHeader
        rightDesktopContent={
          <div className="flex items-center gap-2">
            <div className="h-9 px-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200/80 dark:border-amber-800 text-amber-700 dark:text-amber-300 font-bold text-xs flex items-center gap-1.5 shadow-2xs">
              <Coins className="w-4 h-4 text-amber-500" />
              <span className="tabular-nums">{user?.coins ?? 0} <span className="font-normal text-amber-600/80">Vàng</span></span>
            </div>
            <div className="h-9 px-3 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800 text-[#0059bb] dark:text-sky-400 font-bold text-xs flex items-center gap-1.5 shadow-2xs">
              <Flame className="w-4 h-4 text-orange-500" />
              <span className="tabular-nums">{user?.streakFreezes || 0} Khiên</span>
            </div>
          </div>
        }
      >
        <ShopSuiteNavTabs />
      </AppTopHeader>

      <PageEntranceWrapper className="max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-6">
        {/* 1. BENTO GRID LAYOUT (Cột Trái 7/12 - Cột Phải 5/12) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* CỘT TRÁI: SHOP CATALOG (7/12 Width) */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* Category Filter Pills Bar */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
                <h3 className="text-xs font-black uppercase tracking-wider text-[#0059bb] dark:text-sky-400 flex items-center gap-1.5 font-display">
                  <ShoppingBag className="w-4 h-4 stroke-[2.2]" /> DANH MỤC VẬT PHẨM
                </h3>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">{filteredItems.length} Vật phẩm</span>
              </div>

              <div className="p-1 bg-[#f5f7fa] dark:bg-slate-950/70 rounded-xl flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setCategoryFilter("all")}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer text-center ${
                    categoryFilter === "all"
                      ? "bg-[#0059bb] text-white shadow-xs font-extrabold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  Tất cả ({shopItems.length})
                </button>
                <button
                  type="button"
                  onClick={() => setCategoryFilter("consumable")}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer text-center ${
                    categoryFilter === "consumable"
                      ? "bg-[#0059bb] text-white shadow-xs font-extrabold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  Hỗ trợ
                </button>
                <button
                  type="button"
                  onClick={() => setCategoryFilter("cosmetic")}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer text-center ${
                    categoryFilter === "cosmetic"
                      ? "bg-[#0059bb] text-white shadow-xs font-extrabold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  Avatar
                </button>
              </div>
            </div>

            {/* Shop Item Cards Stream */}
            <div className="space-y-3.5">
              {filteredItems.map((item) => {
                const isPurchasing = purchasingId === item.id;
                const isSuccess = successId === item.id;
                const canAfford = (user?.coins ?? 0) >= item.cost;
                const isPurchased = purchasedItems.has(item.id);
                const isEquipped = item.id in itemEmojiMap && user?.avatarEmoji === itemEmojiMap[item.id].emoji;

                return (
                  <div
                    key={item.id}
                    className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3.5 transition-all hover:border-[#0059bb]/40 hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className={`w-11 h-11 rounded-xl ${item.accentBg} flex items-center justify-center shrink-0`}>
                          {item.icon}
                        </div>

                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display">
                              {item.name}
                            </h3>
                            <span className={`px-2.5 py-0.5 rounded-lg text-xs font-bold ${item.accentBg} ${item.accentText}`}>
                              {item.tag}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                            {item.desc}
                          </p>
                        </div>
                      </div>

                      {/* Price Pill */}
                      <div className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60 text-xs font-black font-mono tabular-nums shrink-0 flex items-center gap-1">
                        <Coins className="w-4 h-4 text-amber-500" />
                        <span>{item.cost} Vàng</span>
                      </div>
                    </div>

                    {/* Action Bar Strip */}
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {item.category === "cosmetic"
                          ? isPurchased ? "Đã mở khóa vĩnh viễn" : "Trang phục vĩnh viễn"
                          : "Vật phẩm tiêu hao"}
                      </span>

                      {item.category === "cosmetic" && isPurchased ? (
                        <button
                          type="button"
                          onClick={() => handleEquip(item.id, !isEquipped)}
                          disabled={isEquipping === item.id}
                          className={`h-9 px-4 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1 active:translate-y-[1px] ${
                            isEquipped
                              ? "bg-emerald-600 hover:bg-emerald-700 border-b-2 border-emerald-800 text-white"
                              : "bg-[#0059bb] hover:bg-[#004ba0] border-b-2 border-[#003d82] text-white"
                          }`}
                        >
                          {isEquipping === item.id ? (
                            "Đang xử lý..."
                          ) : isEquipped ? (
                            <>
                              <Check className="w-3.5 h-3.5" /> Đang sử dụng
                            </>
                          ) : (
                            "Trang bị ngay"
                          )}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handlePurchase(item.id, item.cost)}
                          disabled={Boolean((item as { comingSoon?: boolean }).comingSoon) || isPurchasing || isSuccess || !canAfford}
                          className={`h-9 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                            (item as { comingSoon?: boolean }).comingSoon
                              ? "bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
                              : isSuccess
                              ? "bg-emerald-600 text-white border-b-2 border-emerald-800 cursor-default"
                              : canAfford
                              ? "bg-[#0059bb] hover:bg-[#004ba0] border-b-[3px] border-[#003d82] text-white cursor-pointer active:translate-y-[1px] shadow-xs"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-500 cursor-not-allowed"
                          }`}
                        >
                          {(item as { comingSoon?: boolean }).comingSoon ? (
                            "Sắp ra mắt"
                          ) : isSuccess ? (
                            <>
                              <Check className="w-3.5 h-3.5" /> Mua thành công!
                            </>
                          ) : isPurchasing ? (
                            "Đang xử lý..."
                          ) : canAfford ? (
                            "Mua ngay"
                          ) : (
                            "Không đủ Vàng"
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

          </div>

          {/* CỘT PHẢI: MY INVENTORY & GOLD EARNING TIPS (5/12 Width) */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* Widget 1: My Inventory & Active Boosts */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white font-display flex items-center gap-1.5 uppercase tracking-wider">
                  <PackageCheck className="w-4 h-4 text-[#0059bb] dark:text-sky-400" /> TỦ ĐỒ & VẬT PHẨM SỞ HỮU
                </h3>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#0059bb] dark:text-sky-400">
                  Kho đồ
                </span>
              </div>

              {/* Current Equipped Avatar Box */}
              <div className="p-4 rounded-xl bg-[#f5f7fa] dark:bg-slate-800/50 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#0059bb] text-white flex items-center justify-center font-black text-2xl shrink-0 font-display">
                    {user?.avatarEmoji || "🦉"}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white font-display">
                      Avatar Hiện Tại
                    </h4>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      {user?.avatarEmoji === "🎓" ? "Cú Tốt Nghiệp 🎓"
                        : user?.avatarEmoji === "🕶️" ? "Kính Cyberpunk 🕶️"
                        : user?.avatarEmoji === "👑" ? "Vương Miện Hoàng Gia 👑"
                        : user?.avatarEmoji === "🦸" ? "Áo Choàng IELTS 8.5+ 🦸"
                        : "Avatar Mặc Định 🦉"}
                    </p>
                  </div>
                </div>

                {/* Purchased cosmetics quick equip list */}
                {Array.from(purchasedItems).filter(id => id in itemEmojiMap).length > 0 && (
                  <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800 space-y-2">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block">Trang phục đã sở hữu:</span>
                    <div className="flex flex-wrap gap-2">
                      {Array.from(purchasedItems).filter(id => id in itemEmojiMap).map((itemId) => {
                        const item = itemEmojiMap[itemId];
                        const isEquipped = user?.avatarEmoji === item.emoji;
                        return (
                          <button
                            key={itemId}
                            type="button"
                            onClick={() => handleEquip(itemId, !isEquipped)}
                            disabled={isEquipping === itemId}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
                              isEquipped
                                ? "bg-[#0059bb] text-white border-[#0059bb] shadow-xs"
                                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50"
                            }`}
                          >
                            <span>{item.emoji}</span>
                            <span>{isEquipped ? "Đang mặc" : "Mặc"}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Active Consumables Inventory Strip */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="p-3 rounded-xl bg-orange-50/70 dark:bg-orange-950/30 flex items-center gap-2.5">
                  <Flame className="w-5 h-5 text-orange-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-400 block">Bảo Hộ Lửa</span>
                    <span className="text-sm font-black text-slate-900 dark:text-white font-mono tabular-nums">{user?.streakFreezes || 0} bình</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 flex items-center gap-2.5">
                  <Zap className="w-5 h-5 text-amber-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-400 block">Nhân Đôi XP</span>
                    <span className="text-sm font-black text-slate-900 dark:text-white font-mono">
                      {user?.isPremium
                        ? "VIP 2X vĩnh viễn"
                        : user?.doubleXpUntil && new Date(user.doubleXpUntil).getTime() > renderNowMs
                        ? `Đang bật (${Math.max(1, Math.ceil((new Date(user.doubleXpUntil).getTime() - renderNowMs) / 60_000))}p)`
                        : "Chưa kích hoạt"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Widget 2: How to Earn Gold Tips */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
                <div className="flex items-center gap-2 text-amber-500">
                  <Coins className="w-4 h-4 stroke-[2.2]" />
                  <span className="text-xs font-bold text-slate-900 dark:text-white font-display uppercase tracking-wider">
                    MẸO TÍCH LŨY VÀNG
                  </span>
                </div>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Cơ chế thưởng</span>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300">
                <div className="py-3 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 truncate">
                    🔥 Điểm danh chuỗi Streak mỗi ngày
                  </span>
                  <span className="text-xs font-black text-amber-600 dark:text-amber-400 font-mono tabular-nums shrink-0">+15 Vàng</span>
                </div>

                <div className="py-3 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 truncate">
                    🎯 Hoàn thành Thử thách Hàng ngày
                  </span>
                  <span className="text-xs font-black text-amber-600 dark:text-amber-400 font-mono tabular-nums shrink-0">+20 Vàng</span>
                </div>

                <div className="py-3 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 truncate">
                    ⚔️ Chiến thắng trận đấu PvP Từ Vựng
                  </span>
                  <span className="text-xs font-black text-amber-600 dark:text-amber-400 font-mono tabular-nums shrink-0">+50 Vàng</span>
                </div>
              </div>
            </div>

          </div>

        </div>

      </PageEntranceWrapper>
    </div>
  );
}
