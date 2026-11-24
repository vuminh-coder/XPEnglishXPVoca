"use client";

import React from "react";
import { AlertCircle, Check, Loader2, X } from "lucide-react";
import { AVAILABLE_EMOJIS } from "../../services/achievementCatalog";

interface ProfileEditDrawerProps {
  isEditing: boolean;
  isSaving?: boolean;
  saveError?: string | null;
  fullName: string;
  setFullName: (val: string) => void;
  username: string;
  setUsername: (val: string) => void;
  bio: string;
  setBio: (val: string) => void;
  selectedEmoji: string;
  setSelectedEmoji: (emoji: string) => void;
  useEmojiAvatar?: boolean;
  setUseEmojiAvatar?: (useEmoji: boolean) => void;
  hasPhotoAvatar?: boolean;
  onSave: (e?: React.FormEvent) => void;
  onCancel: () => void;
}

const INPUT_CLASS =
  "w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0059bb] focus:ring-3 focus:ring-[#0059bb]/15 transition-all";

export function ProfileEditDrawer({
  isEditing,
  isSaving = false,
  saveError = null,
  fullName,
  setFullName,
  username,
  setUsername,
  bio,
  setBio,
  selectedEmoji,
  setSelectedEmoji,
  useEmojiAvatar = true,
  setUseEmojiAvatar,
  hasPhotoAvatar = false,
  onSave,
  onCancel,
}: ProfileEditDrawerProps) {
  if (!isEditing) return null;

  return (
    <section
      aria-label="Chỉnh sửa thông tin hồ sơ"
      className="pb-6 border-b border-slate-200/80 dark:border-slate-800"
    >
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200/70 dark:border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Chỉnh sửa thông tin cá nhân
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Tên hiển thị, username và biểu tượng đại diện sẽ được lưu trực tiếp lên tài khoản.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Đóng biểu mẫu chỉnh sửa"
          className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <form onSubmit={onSave} className="mt-5 space-y-5 max-w-3xl">
        {saveError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{saveError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="profile-fullname"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Tên hiển thị <span className="text-rose-500">*</span>
            </label>
            <input
              id="profile-fullname"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ví dụ: Nguyễn Văn Minh"
              maxLength={80}
              required
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="profile-username"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Username định danh
            </label>
            <input
              id="profile-username"
              type="text"
              value={username}
              onChange={(e) =>
                setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))
              }
              placeholder="minh_ielts8"
              maxLength={30}
              className={INPUT_CLASS}
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Từ 3 ký tự trở lên (chữ thường không dấu, số hoặc dấu gạch dưới _).
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="profile-bio"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Khẩu hiệu học tập (lưu trên trình duyệt hiện tại)
          </label>
          <input
            id="profile-bio"
            type="text"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Mục tiêu IELTS 7.5 trong 6 tháng tới"
            maxLength={140}
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Biểu tượng đại diện
            </span>
            {hasPhotoAvatar && setUseEmojiAvatar && (
              <button
                type="button"
                onClick={() => setUseEmojiAvatar(!useEmojiAvatar)}
                className="text-xs font-semibold text-[#0059bb] dark:text-sky-400 hover:underline"
              >
                {useEmojiAvatar ? "Giữ nguyên ảnh đại diện hiện có" : "Chuyển sang dùng biểu tượng Emoji"}
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {AVAILABLE_EMOJIS.map((emoji) => {
              const active = selectedEmoji === emoji && useEmojiAvatar;
              return (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setSelectedEmoji(emoji)}
                  aria-label={`Chọn biểu tượng ${emoji}`}
                  aria-pressed={active}
                  className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center border transition-all ${
                    active
                      ? "border-[#0059bb] bg-[#0059bb]/10 ring-2 ring-[#0059bb]/20"
                      : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 hover:border-slate-300 dark:hover:border-slate-600"
                  }`}
                >
                  {emoji}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-1 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="h-10 px-5 rounded-xl bg-[#0059bb] hover:bg-[#004a9f] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Đang lưu...
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5" />
                Lưu thay đổi
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
