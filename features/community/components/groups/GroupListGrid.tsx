"use client";

import React from "react";
import { Users } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";
import { StudyGroup } from "../../types";
import { GroupCardItem } from "./GroupCardItem";

interface GroupListGridProps {
  groups: StudyGroup[];
  loading: boolean;
  onJoinGroup: (id: string) => void;
  onOpenDetail: (group: StudyGroup) => void;
}

const SKELETON_ROWS = [0, 1, 2, 3];

export const GroupListGrid: React.FC<GroupListGridProps> = ({
  groups,
  loading,
  onJoinGroup,
  onOpenDetail,
}) => {
  if (loading) {
    return (
      <div className="divide-y divide-[var(--xp-border)]">
        {SKELETON_ROWS.map((i) => (
          <div key={i} className="py-4 flex items-center justify-between gap-4">
            <div className="space-y-2 flex-1">
              <ShimmerBox className="h-4 w-48 rounded" />
              <ShimmerBox className="h-3 w-72 max-w-full rounded" />
            </div>
            <ShimmerBox className="h-8 w-24 rounded-lg shrink-0" />
          </div>
        ))}
      </div>
    );
  }

  if (groups.length === 0) {
    return (
      <div className="py-12 text-center space-y-2">
        <Users className="w-8 h-8 text-muted-theme mx-auto" />
        <p className="text-sm font-bold text-main">
          Không tìm thấy nhóm học nào phù hợp
        </p>
        <p className="text-xs text-sub">
          Thử chọn bộ lọc khác hoặc tự khởi tạo câu lạc bộ học tập mới.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-[var(--xp-border)]">
      {groups.map((group) => (
        <GroupCardItem
          key={group.id}
          group={group}
          onJoinGroup={onJoinGroup}
          onOpenDetail={onOpenDetail}
        />
      ))}
    </div>
  );
};
