"use client";

import React from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { StudyGroup } from "../../types";

interface GroupCardItemProps {
  group: StudyGroup;
  onJoinGroup: (id: string) => void;
  onOpenDetail: (group: StudyGroup) => void;
}

export const GroupCardItem: React.FC<GroupCardItemProps> = ({
  group,
  onJoinGroup,
  onOpenDetail,
}) => {
  return (
    <article className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group/row">
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <button
            type="button"
            onClick={() => onOpenDetail(group)}
            className="text-left cursor-pointer"
          >
            <h3 className="text-sm sm:text-[0.9375rem] font-bold text-main group-hover/row:text-brand-text transition-colors">
              {group.name}
            </h3>
          </button>

          <span className="text-xs text-muted-theme tabular-nums">
            · {group.memberCount} thành viên · {group.tag || "Cộng đồng"}
          </span>
        </div>

        <p className="text-xs text-sub leading-relaxed line-clamp-2">
          {group.description ||
            "Cùng nhau duy trì mục tiêu học từ vựng và luyện phản xạ tiếng Anh mỗi ngày."}
        </p>

        <button
          type="button"
          onClick={() => onOpenDetail(group)}
          className="inline-flex items-center gap-0.5 text-xs font-semibold text-sub hover:text-brand-text transition-colors cursor-pointer pt-0.5"
        >
          <span>Bảng xếp hạng nhóm</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="shrink-0 flex items-center sm:pl-4">
        <button
          type="button"
          onClick={() => onJoinGroup(group.id)}
          className={`h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors border ${
            group.joined
              ? "bg-emerald-50/70 hover:bg-rose-50 dark:bg-emerald-950/30 dark:hover:bg-rose-950/30 border-emerald-200/80 hover:border-rose-200 dark:border-emerald-800/60 text-emerald-700 hover:text-rose-600 dark:text-emerald-300 dark:hover:text-rose-400"
              : "bg-canvas-subtle hover:bg-surface-hover border-theme text-main hover:text-brand-text"
          }`}
        >
          {group.joined && <Check className="w-3.5 h-3.5" />}
          <span>{group.joined ? "Đã tham gia" : "Tham gia"}</span>
        </button>
      </div>
    </article>
  );
};
