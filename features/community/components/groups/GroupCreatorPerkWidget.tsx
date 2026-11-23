"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";

interface GroupCreatorPerkWidgetProps {
  userLevel?: number;
}

export const GroupCreatorPerkWidget: React.FC<GroupCreatorPerkWidgetProps> = ({
  userLevel = 1,
}) => {
  const isEligible = userLevel >= 15;

  return (
    <section aria-label="Điều kiện lập câu lạc bộ" className="space-y-2">
      <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        <ShieldCheck className="w-4 h-4 text-emerald-500" />
        <span>Quyền Trưởng Nhóm</span>
      </div>
      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
        Thành viên đạt <strong className="font-bold text-slate-900 dark:text-white">Cấp 15 trở lên</strong> có thể tự khởi tạo câu lạc bộ chuyên đề riêng và xem thống kê luyện tập nội bộ hàng tuần.
      </p>
      <p className="text-[11px] font-bold text-[#0059bb] dark:text-sky-400">
        {isEligible
          ? `Bạn đang ở Cấp ${userLevel} · Đủ điều kiện tạo nhóm mới`
          : `Cấp hiện tại: ${userLevel}/15 · Luyện thêm để mở khóa`}
      </p>
    </section>
  );
};
