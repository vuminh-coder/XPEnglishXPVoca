"use client";

import React, { useState, useEffect } from "react";
import { AlertTriangle, Plus, RotateCcw, X } from "lucide-react";
import { useGroupsData } from "../../hooks/useGroupsData";
import { StudyGroup } from "../../types";
import { GroupFilterNav } from "./GroupFilterNav";
import { GroupListGrid } from "./GroupListGrid";
import { MyJoinedGroupsWidget } from "./MyJoinedGroupsWidget";
import { GroupCreatorPerkWidget } from "./GroupCreatorPerkWidget";
import { GroupDetailModal } from "./GroupDetailModal";

interface CommunityGroupsViewProps {
  user: any;
  awardXp?: (amt: number) => void;
}

export const CommunityGroupsView: React.FC<CommunityGroupsViewProps> = ({ user, awardXp }) => {
  const {
    groups,
    loading,
    loadError,
    filter,
    setFilter,
    handleJoinGroup,
    handleCreateGroup,
    filteredGroups,
    myJoinedGroups,
    refetch,
  } = useGroupsData(user, awardXp);

  const [createOpen, setCreateOpen] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupDesc, setGroupDesc] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  const isAuthenticatedUser = Boolean(user?.id && user.id !== "local_user");
  const userLevel = Number(user?.level || 1);

  useEffect(() => {
    const onOpenCreate = () => {
      setCreateOpen(true);
      setTimeout(() => {
        const input = document.getElementById("group-name-input") as HTMLInputElement | null;
        if (input) {
          input.focus();
          input.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 40);
    };
    window.addEventListener("xp-community-open-group-create", onOpenCreate);
    return () => window.removeEventListener("xp-community-open-group-create", onOpenCreate);
  }, []);

  const selectedGroup = groups.find((g) => g.id === selectedGroupId) || null;

  const handleSubmitCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim() || submitting) return;
    setSubmitting(true);
    try {
      const ok = await handleCreateGroup(groupName, groupDesc);
      if (ok) {
        setGroupName("");
        setGroupDesc("");
        setCreateOpen(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-0">
        {/* Left 8/12: Editorial Unboxed Study Groups Stage */}
        <div className="lg:col-span-8 lg:pr-8 space-y-5 min-w-0">
          <GroupFilterNav
            filter={filter}
            setFilter={setFilter}
            isCreateOpen={createOpen}
            onToggleCreate={() => setCreateOpen((prev) => !prev)}
          />

          {createOpen && (
            <form
              id="group-create-panel"
              onSubmit={handleSubmitCreate}
              className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white font-display">
                  Khởi tạo Câu lạc bộ học tập mới
                </h2>
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  aria-label="Đóng biểu mẫu tạo nhóm"
                  className="w-7 h-7 rounded-full hover:bg-slate-200/80 dark:hover:bg-slate-800 text-slate-500 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {(!isAuthenticatedUser || userLevel < 15) && (
                <p className="text-xs font-medium text-amber-700 dark:text-amber-300 bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 rounded-xl px-3 py-2">
                  {!isAuthenticatedUser
                    ? "Bạn cần đăng nhập và đạt Cấp 15 trở lên để khởi tạo nhóm học mới."
                    : `Yêu cầu Cấp 15 trở lên để tạo câu lạc bộ mới (bạn đang ở Cấp ${userLevel}).`}
                </p>
              )}

              <div className="space-y-1">
                <label
                  htmlFor="group-name-input"
                  className="block text-[0.6875rem] font-bold uppercase tracking-wider text-sub"
                >
                  Tên nhóm học tập
                </label>
                <input
                  id="group-name-input"
                  type="text"
                  required
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="Ví dụ: CLB Luyện Nghe TOEIC 750+"
                  className="w-full h-9 px-3 rounded-xl border border-theme bg-surface-input text-xs sm:text-sm text-main placeholder:text-muted-theme focus:outline-none focus:border-brand"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="group-desc-input"
                  className="block text-[0.6875rem] font-bold uppercase tracking-wider text-sub"
                >
                  Mô tả mục tiêu &amp; lịch sinh hoạt (tùy chọn)
                </label>
                <textarea
                  id="group-desc-input"
                  rows={2}
                  value={groupDesc}
                  onChange={(e) => setGroupDesc(e.target.value)}
                  placeholder="Mô tả ngắn gọn mục tiêu luyện tập cùng nhau..."
                  className="w-full px-3 py-2 rounded-xl border border-theme bg-surface-input text-xs sm:text-sm text-main placeholder:text-muted-theme focus:outline-none focus:border-brand resize-y min-h-[3.75rem]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="h-8 px-3 rounded-lg bg-canvas-subtle hover:bg-surface-hover border border-theme text-main text-xs font-semibold cursor-pointer transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting || !groupName.trim()}
                  className="h-8 px-3.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{submitting ? "Đang tạo..." : "Khởi tạo nhóm"}</span>
                </button>
              </div>
            </form>
          )}

          {loadError && filteredGroups.length === 0 ? (
            <div
              role="alert"
              data-testid="community-groups-error"
              className="p-4 rounded-xl bg-amber-tint border border-amber-accent/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2.5 text-xs font-medium text-amber-text">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{loadError}</span>
              </div>
              <button
                type="button"
                onClick={refetch}
                className="h-8 px-3 rounded-lg bg-surface hover:bg-surface-hover border border-theme text-main text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Thử lại</span>
              </button>
            </div>
          ) : (
            <GroupListGrid
              groups={filteredGroups}
              loading={loading}
              onJoinGroup={handleJoinGroup}
              onOpenDetail={(group: StudyGroup) => setSelectedGroupId(group.id)}
            />
          )}
        </div>

        {/* Right 4/12: Hairline-Split Joined Groups & Creator Rules */}
        <aside className="lg:col-span-4 lg:border-l border-slate-200/80 dark:border-slate-800/80 lg:pl-7 space-y-5 divide-y divide-slate-200/70 dark:divide-slate-800/70 [&>*:not(:first-child)]:pt-5">
          <MyJoinedGroupsWidget
            myJoinedGroups={myJoinedGroups}
            onSelectGroup={(group) => setSelectedGroupId(group.id)}
          />
          <GroupCreatorPerkWidget userLevel={userLevel} />
        </aside>
      </div>

      <GroupDetailModal
        groupId={selectedGroupId}
        isJoined={Boolean(selectedGroup?.joined)}
        onClose={() => setSelectedGroupId(null)}
        onJoinToggle={handleJoinGroup}
      />
    </>
  );
};
