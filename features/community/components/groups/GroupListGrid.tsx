"use client";

import React from "react";
import { Users } from "lucide-react";
import { CommunityGroupsListSkeleton } from "../skeletons";
import { StudyGroup } from "../../types";
import { GroupCardItem } from "./GroupCardItem";

interface GroupListGridProps {
  groups: StudyGroup[];
  loading: boolean;
  onJoinGroup: (id: string) => void;
  onOpenDetail: (group: StudyGroup) => void;
}

export const GroupListGrid: React.FC<GroupListGridProps> = ({
  groups,
  loading,
  onJoinGroup,
  onOpenDetail,
}) => {
  if (loading) {
    return <CommunityGroupsListSkeleton />;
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
