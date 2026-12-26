"use client";

import React, { useState } from "react";
import { CompanionMascot3D } from "@/shared/components/feedback/mascot/CompanionMascot3D";
import { useMascotAnimation } from "@/shared/components/feedback/mascot/hooks/useMascotAnimation";
import { XP_CHARACTERS } from "@/features/games/data/characterRoster";
import type {
  CompanionCharacterId,
  MascotAction,
  OwlViewAngle,
} from "@/shared/components/feedback/mascot/types";

const FORENSIC_CASES: {
  id: string;
  title: string;
  characterId: CompanionCharacterId;
  action: MascotAction;
  note: string;
}[] = [
  {
    id: "case-1",
    title: "Ảnh 1: Minh — Happy (Nhảy)",
    characterId: "minh",
    action: "happy",
    note: "Chân gắn liền hông khi nhảy, xóa vòm xám mắt cười, nách liền khối",
  },
  {
    id: "case-2",
    title: "Ảnh 2: Cô Linh — Thinking",
    characterId: "linh",
    action: "thinking",
    note: "Sách gấp kẹp nách trái, tay phải chạm đúng dưới cằm, kính thoáng mỏ",
  },
  {
    id: "case-3",
    title: "Ảnh 3: Cô Linh — Encourage",
    characterId: "linh",
    action: "encourage",
    note: "Sách kẹp gọn bên trái không rơi, hai vai đối xứng tự nhiên",
  },
  {
    id: "case-4",
    title: "Ảnh 4: Mai — Cầm bút chì",
    characterId: "mai",
    action: "writing",
    note: "Ngón cánh ôm thân bút chì (0ms lệch pha), cách xa nơ cổ, mí mắt đều",
  },
  {
    id: "case-5",
    title: "Ảnh 5: Mai — Thinking & Blink",
    characterId: "mai",
    action: "thinking",
    note: "Mí cong cao 38px khép kín 100% hốc mắt, tự cất bút khi chống cằm",
  },
  {
    id: "case-6",
    title: "Ảnh 6: Ăn mừng nâng Cúp XP",
    characterId: "mai",
    action: "celebrating",
    note: "Hai tay nắm quai cúp nâng cùng nhịp nhảy, bỏ 3 răng đuôi nhọn",
  },
  {
    id: "case-7",
    title: "Ảnh 7: Sam — Kính lúp & Kính trán",
    characterId: "sam",
    action: "curious",
    note: "Cánh nắm chặt cán kính lúp cùng xương tay, kính trán gọn dưới tai",
  },
];

const SHOWCASE_ACTIONS: { action: MascotAction; label: string }[] = [
  { action: "pacing", label: "Đi lại chờ đáp án (Pacing)" },
  { action: "idle", label: "Thở nhẹ (Idle)" },
  { action: "waving", label: "Vẫy cánh chào (Waving)" },
  { action: "thinking", label: "Đang suy nghĩ (Thinking)" },
  { action: "happy", label: "Vui mừng (Happy)" },
  { action: "celebrating", label: "Ăn mừng + Cúp (Celebrating)" },
  { action: "clapping", label: "Vỗ tay (Clapping)" },
  { action: "speaking", label: "Đang phát âm (Speaking)" },
  { action: "recording", label: "Đang nghe/thu âm (Recording)" },
  { action: "reading", label: "Đang đọc sách (Reading)" },
  { action: "writing", label: "Đang viết bài (Writing)" },
  { action: "encourage", label: "Động viên (Encourage)" },
];

export default function DevMascotPreviewPage() {
  const [selectedChar, setSelectedChar] = useState<CompanionCharacterId>("linh");
  const [viewAngle, setViewAngle] = useState<OwlViewAngle>("front");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(true);
  const [roundKey, setRoundKey] = useState(1);

  const liveAction = useMascotAnimation({
    baseAction: "idle",
    isSpeaking,
    isAnswered,
    isCorrect,
    comboCount: 2,
    roundKey,
    idlePacingMs: 1200,
    idleThinkingMs: 15000,
  });

  return (
    <main className="min-h-screen bg-[#f6f8fb] text-[#121b28] p-6 sm:p-10 space-y-8">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0b4ea2]">
            XP Owl Smooth 2-Layer Spring Rig — Đối chiếu 7 ảnh đã sửa
          </h1>
          <p className="text-sm text-[#505f74] mt-1">
            Kiến trúc Pose Spring + Micro-Loop triệt tiêu giật 0ms khi chuyển trạng thái, khóa chặt đạo cụ theo xương cánh.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setViewAngle(viewAngle === "front" ? "three-quarter" : "front")}
            className="px-3.5 py-2 rounded-xl bg-white border border-[#d7e0ec] text-sm font-medium hover:bg-[#edf1f7]"
          >
            Góc: {viewAngle === "front" ? "Chính diện" : "Nghiêng 3/4"}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsAnswered(false);
              setIsSpeaking(false);
              setRoundKey((k) => k + 1);
            }}
            className="px-3.5 py-2 rounded-xl bg-[#0b4ea2] text-white text-sm font-medium hover:bg-[#083d82]"
          >
            Reset câu mới (thở → đi lại)
          </button>
          <button
            type="button"
            onClick={() => {
              setIsAnswered(true);
              setIsCorrect(true);
            }}
            className="px-3.5 py-2 rounded-xl bg-[#0e6b47] text-white text-sm font-medium"
          >
            Chọn Đúng
          </button>
          <button
            type="button"
            onClick={() => {
              setIsAnswered(true);
              setIsCorrect(false);
            }}
            className="px-3.5 py-2 rounded-xl bg-[#d97706] text-white text-sm font-medium"
          >
            Chọn Sai
          </button>
          <button
            type="button"
            onClick={() => setIsSpeaking((s) => !s)}
            className="px-3.5 py-2 rounded-xl bg-white border border-[#d7e0ec] text-sm font-medium"
          >
            {isSpeaking ? "Tắt nói" : "Đang nói"}
          </button>
        </div>
      </div>

      {/* Section 1: 1-to-1 Forensic Verification of All 7 Reported Screenshots */}
      <section className="max-w-6xl mx-auto bg-white rounded-2xl border border-[#d7e0ec] p-6 space-y-4">
        <h2 className="font-semibold text-[#185bb5]">
          1. Đối chiếu trực tiếp 7 tình huống lỗi đã khắc phục (Live Motion)
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {FORENSIC_CASES.map((item) => (
            <div
              key={item.id}
              data-testid={item.id}
              className="flex flex-col items-center justify-between gap-2 p-4 rounded-xl bg-[#f6f8fb] border border-[#d7e0ec]"
            >
              <CompanionMascot3D
                characterId={item.characterId}
                name={item.title}
                action={item.action}
                view={viewAngle}
                pixelSize={136}
              />
              <div className="text-center space-y-0.5">
                <p className="text-xs font-bold text-[#0b4ea2]">{item.title}</p>
                <p className="text-[11px] text-[#505f74] leading-snug">{item.note}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Interactive Transition Stage */}
      <section className="max-w-6xl mx-auto bg-white rounded-2xl border border-[#d7e0ec] p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        <div className="md:col-span-2 flex flex-col items-center justify-center py-6 bg-[#f6f8fb] rounded-xl border border-[#d7e0ec] min-h-[260px]">
          <CompanionMascot3D
            characterId={selectedChar}
            name={XP_CHARACTERS.find((c) => c.id === selectedChar)?.name ?? "XP Owl"}
            action={liveAction}
            view={viewAngle}
            pixelSize={180}
          />
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs text-[#505f74]">
            <span className="px-2.5 py-1 rounded-full bg-white border border-[#d7e0ec] font-mono">
              action: <strong className="text-[#0b4ea2]">{liveAction}</strong>
            </span>
            <span>Rê chuột / bấm Đúng / Sai bất kỳ lúc nào — chuyển mượt qua Spring không giật 0ms</span>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="font-semibold text-[#185bb5] text-sm uppercase tracking-wider">
            Chọn 7 nhân vật xem thử
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {XP_CHARACTERS.map((char) => (
              <button
                key={char.id}
                type="button"
                onClick={() => setSelectedChar(char.id)}
                className={`px-3 py-2 rounded-xl text-left text-sm border transition ${
                  selectedChar === char.id
                    ? "bg-[#eaf1fb] border-[#0b4ea2] text-[#0b4ea2] font-semibold"
                    : "bg-[#f6f8fb] border-[#d7e0ec] text-[#121b28]"
                }`}
              >
                {char.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Full 12-State Motion Grid + 4 Glasses Styles Preview */}
      <section className="max-w-6xl mx-auto bg-white rounded-2xl border border-[#d7e0ec] p-6 space-y-6">
        <div className="space-y-3">
          <h2 className="font-semibold text-[#185bb5]">
            2. Kiểm tra 4 kiểu kính (Cô Linh, Thầy Robert, Nam, Sam)
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {(["linh", "robert", "nam", "sam"] as const).map((cid) => (
              <div
                key={`glass-${cid}`}
                className="flex flex-col items-center gap-2 p-3 rounded-xl bg-[#f6f8fb] border border-[#d7e0ec]"
              >
                <CompanionMascot3D
                  characterId={cid}
                  name={`Kính ${cid}`}
                  action={cid === "sam" ? "curious" : "idle"}
                  view={viewAngle}
                  pixelSize={128}
                />
                <span className="text-xs font-medium text-[#0b4ea2]">
                  {XP_CHARACTERS.find((c) => c.id === cid)?.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        <h2 className="font-semibold text-[#185bb5] pt-2 border-t border-[#d7e0ec]">
          3. Toàn bộ 12 trạng thái chuyển động của nhân vật đang chọn
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {SHOWCASE_ACTIONS.map((item) => (
            <div
              key={item.action}
              className="flex flex-col items-center gap-2 p-4 rounded-xl bg-[#f6f8fb] border border-[#d7e0ec]"
            >
              <CompanionMascot3D
                characterId={selectedChar}
                name={item.label}
                action={item.action}
                view={viewAngle}
                pixelSize={128}
              />
              <span className="text-xs font-medium text-[#121b28] text-center">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
