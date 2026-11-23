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
        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <Users className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
          <span>Nhóm Của Bạn</span>
        </div>
        <span className="text-xs font-extrabold tabular-nums text-[#0059bb] dark:text-sky-400">
          {myJoinedGroups.length}
        </span>
      </div>

      {myJoinedGroups.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Bạn chưa tham gia câu lạc bộ nào. Chọn một nhóm phù hợp bên trái để đồng hành!
        </p>
      ) : (
        <ul className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
          {myJoinedGroups.map((group) => (
            <li key={group.id} className="py-2">
              <button
                type="button"
                onClick={() => onSelectGroup?.(group)}
                className="w-full text-left flex items-center justify-between gap-2 group cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-[#0059bb] dark:group-hover:text-sky-400">
                    {group.name}
                  </p>
                  <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    {group.memberCount} thành viên
                  </p>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0059bb] shrink-0" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
