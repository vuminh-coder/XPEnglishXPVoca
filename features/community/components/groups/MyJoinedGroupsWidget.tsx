"use client";

import React from "react";
import { Users, ArrowRight } from "lucide-react";
import { StudyGroup } from "../../types";

interface MyJoinedGroupsWidgetProps {
  myJoinedGroups: StudyGroup[];
  onSelectGroup?: (group: StudyGroup) => void;
}

export const MyJoinedGroupsWidget: React.FC<MyJoinedGroupsWidgetProps> = ({
  myJoinedGroups,
  onSelectGroup,
}) => {
  return (
    <section aria-label="Nhóm bạn đang tham gia" className="space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-muted-theme">
          <Users className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
          <span>Nhóm Của Bạn</span>
        </div>
        <span className="text-xs font-extrabold tabular-nums text-brand-text">
          {myJoinedGroups.length}
        </span>
      </div>

      {myJoinedGroups.length === 0 ? (
        <p className="text-xs text-sub leading-relaxed">
          Bạn chưa tham gia câu lạc bộ nào. Chọn một nhóm phù hợp bên trái để đồng hành!
        </p>
      ) : (
        <ul className="divide-y divide-[var(--xp-border)]">
          {myJoinedGroups.map((group) => (
            <li key={group.id} className="py-2">
              <button
                type="button"
                onClick={() => onSelectGroup?.(group)}
                className="w-full text-left flex items-center justify-between gap-2 group cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-main truncate group-hover:text-brand-text">
                    {group.name}
                  </p>
                  <p className="text-[0.6875rem] font-medium text-muted-theme">
                    {group.memberCount} thành viên
                  </p>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-muted-theme group-hover:text-brand-text shrink-0" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
