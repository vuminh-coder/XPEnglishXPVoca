"use client";

import React, { useEffect } from "react";
import {
  AlertCircle,
  AtSign,
  Check,
  Loader2,
  Pencil,
  Quote,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { AVAILABLE_EMOJIS } from "../../services/achievementCatalog";
import {
  AvatarEmblemIcon,
  getAvatarEmblemMeta,
} from "../shared/AvatarEmblemIcon";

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
  "w-full h-11 sm:h-10 px-4 rounded-full border border-theme bg-surface-input text-base sm:text-sm font-normal text-main placeholder:text-muted-theme focus:outline-none focus:bg-surface focus:border-brand focus:ring-2 focus:ring-[var(--color-primary-ring)] transition-all";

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
  useEffect(() => {
    if (!isEditing) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSaving) {
        event.preventDefault();
        onCancel();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isEditing, isSaving, onCancel]);

  if (!isEditing) return null;

  return (
    <section
      aria-label="Chỉnh sửa thông tin hồ sơ"
      className="py-5 border-t border-theme"
    >
      <div className="flex items-center justify-between gap-3 pb-4">
        <div className="flex items-center gap-2 min-w-0">
          <Pencil className="w-4 h-4 text-brand-text shrink-0" aria-hidden="true" />
          <h3 className="font-display text-base font-bold text-main">
            Chỉnh sửa thông tin
          </h3>
        </div>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          aria-label="Đóng trình chỉnh sửa"
          className="w-9 h-9 rounded-full inline-flex items-center justify-center text-sub hover:text-main hover:bg-surface-hover transition-colors cursor-pointer disabled:opacity-50 shrink-0"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={onSave} className="space-y-4">
        {saveError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 border-l-2 border-crimson-accent bg-crimson-tint px-3.5 py-2.5 rounded-r-lg text-xs font-medium text-crimson-text"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{saveError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Left: Identity Fields */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-fullname"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-sub"
                >
                  <User className="w-3.5 h-3.5 text-sub" aria-hidden="true" />
                  <span>
                    Tên hiển thị <span className="text-crimson-text">*</span>
                  </span>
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
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-sub"
                >
                  <AtSign className="w-3.5 h-3.5 text-sub" aria-hidden="true" />
                  <span>Username định danh</span>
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
                <p className="text-xs text-sub">
                  Chữ thường, số hoặc _, tối thiểu 3 ký tự.
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="profile-bio"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sub"
              >
                <Quote className="w-3.5 h-3.5 text-sub" aria-hidden="true" />
                <span>Khẩu hiệu học tập</span>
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
          </div>

          {/* Right: Avatar Icon Presets + Form Actions */}
          <div className="lg:col-span-5 lg:border-l lg:border-theme lg:pl-8 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sub">
                  <Sparkles className="w-3.5 h-3.5 text-sub" aria-hidden="true" />
                  <span>Biểu tượng đại diện</span>
                </span>
                {hasPhotoAvatar && setUseEmojiAvatar && (
                  <button
                    type="button"
                    onClick={() => setUseEmojiAvatar(!useEmojiAvatar)}
                    className="px-2.5 py-1 rounded-full text-xs font-semibold text-brand-text hover:bg-brand-tint transition-colors cursor-pointer"
                  >
                    {useEmojiAvatar ? "Dùng ảnh hiện có" : "Dùng biểu tượng"}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-2">
                {AVAILABLE_EMOJIS.map((emoji) => {
                  const active = selectedEmoji === emoji && useEmojiAvatar;
                  const meta = getAvatarEmblemMeta(emoji);
                  return (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setSelectedEmoji(emoji)}
                      aria-label={`Chọn biểu tượng ${emoji}`}
                      aria-pressed={active}
                      className={`min-h-10 sm:min-h-9 px-3 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95 ${
                        active
                          ? "border-brand bg-brand-tint text-brand-text font-semibold"
                          : "border-theme bg-transparent text-sub hover:text-main hover:border-theme-strong"
                      }`}
                    >
                      <AvatarEmblemIcon
                        emoji={emoji}
                        className={`w-3.5 h-3.5 shrink-0 ${
                          active ? "text-brand-text" : "text-sub"
                        }`}
                      />
                      <span className="truncate">{meta?.label ?? emoji}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-theme lg:border-t-0 lg:pt-0 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={onCancel}
                disabled={isSaving}
                className="h-10 sm:h-9 px-4 rounded-full border border-theme text-xs font-semibold text-sub hover:text-main hover:bg-surface-hover transition-colors cursor-pointer disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="h-10 sm:h-9 px-5 rounded-full bg-brand hover:bg-brand-hover disabled:opacity-60 text-[var(--color-primary-contrast)] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer active:scale-[0.985]"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    Đang lưu...
                  </>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Lưu thay đổi
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </section>
  );
}
