"use client";

import React from "react";
import { Flame, Swords } from "lucide-react";

export const StudyBuddyCardWidget: React.FC = () => {
  return (
    <aside className="space-y-4 divide-y divide-[var(--xp-border)] [&>*:not(:first-child)]:pt-4">
      <section aria-label="Lợi ích bạn đồng hành" className="space-y-2.5">
        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-muted-theme">
          <Flame className="w-4 h-4 text-amber-accent" />
          <span>Đặc Quyền Bạn Học</span>
        </div>
        <ul className="space-y-2 text-xs text-sub leading-relaxed">
          <li className="flex items-start gap-2">
            <span className="font-extrabold text-brand-text tabular-nums">1.</span>
            <span>Nhận ngay +10 XP khi gửi và chấp nhận kết bạn mới.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-extrabold text-brand-text tabular-nums">2.</span>
            <span>Theo dõi tiến độ streak hàng ngày để nhắc nhau học đều.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="font-extrabold text-brand-text tabular-nums">3.</span>
            <span>Mời bạn bè vào đấu trường PvP 1v1 để luyện phản xạ từ vựng.</span>
          </li>
        </ul>
      </section>

      <section aria-label="Đấu trường 1v1" className="space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-muted-theme">
          <Swords className="w-4 h-4 text-crimson-accent" />
          <span>Mẹo Thi Đấu Nhanh</span>
        </div>
        <p className="text-xs text-sub leading-relaxed">
          Duy trì ít nhất 3 bạn đồng hành hoạt động mỗi tuần giúp tăng 40% tỷ lệ hoàn thành mục tiêu XP.
        </p>
      </section>
    </aside>
  );
};
