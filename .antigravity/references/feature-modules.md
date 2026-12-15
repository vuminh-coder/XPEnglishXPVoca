# Tài Liệu Tra Cứu: Các Phân Hệ Tính Năng & Kho Học Liệu

> **`[khi cần tra]`** — Mô tả chuyên sâu từng phân hệ chức năng và quy mô học liệu được chắt lọc từ `README.md`.

---

## 1. Dashboard Trung Tâm (`/dashboard`) & Phân Tích (`/analytics`)
- **Kiến trúc Dashboard (`features/dashboard/`):** Tách 3 hooks chuyên biệt (`useDashboardOverview` có Snapshot & Rollback khi điểm danh/nhận thưởng lỗi, `useDashboardLeaderboard`, `useActiveRoadmapMission` đọc cache theo `userId` và đồng bộ 2 chiều `/api/roadmap/progress` + `getStepPracticeUrl`), đồng bộ trạng thái qua `useDashboardStore`, bọc 8 widget trong `React.memo` + `DashboardWidgetErrorBoundary` và tuân thủ `M01–M14` (WCAG 2.1 AA, không lồng `<button>` trong `<Link>`, không vòng đo DOM).
- **Khu Điểm Danh (`DashboardStreakStudio`):** Mascot 3D `StreakFlame3D` (hỗ trợ `useReducedMotion`), stepper 7 ngày và **Primary Green CTA** nổi bật (`from-emerald-600 to-teal-600 text-white` cho nút Điểm danh `+15 XP & +20 Coins`; tự hiển thị gợi ý thân thiện nếu khách `401` chưa đăng nhập) thay cho nút nhạt cũ, kèm đường dẫn hành động rõ ràng sau điểm danh.
- **Tương thích Mobile & Desktop:** Grid 12 cột Bento (Desktop Row 3 `LeaderboardCard` toàn chiều rộng, Mobile Segmented Tab Switcher + `DashboardQuickActionsGrid`), `AppTopHeader` ẩn trên Desktop (`lg:hidden`) để giải phóng không gian first-fold.
- **Analytics (`/analytics`):** Single Root Query (`private, no-store`, fail-closed `503`), Ma trận hoạt động 6 tháng chuẩn lịch `T2→CN` `+07:00` (168 ô đa nguồn + ô tương lai mờ `aria-disabled`), Biểu đồ 30 ngày Interval Bucketing (7 mốc thời gian, `DD/MM`) đồng bộ style 1:1 với biểu đồ Dashboard (header icon + `Tổng:` + `Đỉnh:` `AnimatePresence`, 5 mốc lưới ngang 0%–100%, nội suy đường cong Bezier `320ms` qua `useInterpolatedYPoints`, phím tắt WAI-ARIA `ArrowLeft`/`ArrowRight`, dải CTA nhanh theo kỹ năng chuẩn hóa `ai_ask → speaking`, nút Viết trỏ `/study/practice?tab=sentence`), Tab Bảng xếp hạng Podium Top 3 + danh sách Top 50 (ghim vị trí `"Bạn"` ngoài Top 50, tối thiểu hóa PII cho khách, ẩn mình/biệt danh cấu hình tại `/settings`), và cô lập cache RAM + `localStorage` theo `ownerUserId`.
- **Bộ đếm thời gian (`useStudyTimeTracker`):** Theo dõi phút học thực ở tất cả phòng học, tự lọc treo máy `> 90s` và gửi batch mỗi `30s`.

---

## 2. Lộ Trình S-Curve (`/roadmap`) & Trợ Lý AI Toàn Cầu (`FloatingAiChatbot`)
- **Lộ trình AI (`features/roadmap/`):** Chế độ *Đường cong Duolingo S-Curve* **24 Units / 144 Steps** với `ZiczacUnitHeader` (`position: sticky`), thanh tóm tắt `StudyPlan` & nhảy nhanh cấp độ, cập nhật URL `?unit=N` có kiểm soát (`unitScrollSpy.ts`), modal Sổ Tay Hướng Dẫn `useDialogA11y` Portal `z-[500]`, đồng bộ tiến độ chỉ trong ngữ cảnh lộ trình/chặng hiện tại, và trao thưởng Milestone Checkpoint idempotent phía server.
- **Messenger AI Mentor (`features/ai/components/FloatingAiChatbot/`):** Nhúng tại Root Layout (tự động ẩn trong phòng thi `/study/exam-prep`), vật lý kéo thả `snap-to-edge` 60fps, phím tắt **`Ctrl + /`** (`Cmd + /`, `Alt + C`), Markdown parser sạch, 4 nút thao tác nhanh, Dual-mode STT (`EN`/`VI`) và thẻ gợi ý từ Neon DB (`/api/ai/chatbot/recommendations`).

---

## 3. Kho Từ Vựng, Ôn Tập SM-2 & Vocabulary Practice Studio
- **Kho Từ Vựng Kép (`/vocabulary`, `/vocabulary/[id]`):**
  - **Kho Cơ bản (A1–A2, `basicVocabularies.ts`):** **60 chủ đề** / **1.248+ từ vựng** (đầy đủ IPA, POS, 2 câu ví dụ song ngữ).
  - **Kho Nâng cao (B1–C2, `advancedVocabularies.ts`):** **155 chủ đề** / **8.900+ từ vựng** học thuật, TOEIC, IELTS & chuyên ngành.
  - **4 chế độ học tại `/vocabulary/[id]`:** Flashcard 3D Active Recall, List View lọc 4 trạng thái, Quiz Arena phím tắt `1–4`, AI Coach Tutor + lối tắt chuyển sang `Nối từ` & `Ghép câu` (`from=vocab`).
- **Sổ Từ & Ôn Tập Ngắt Quãng (`/myvocab`, `/review`):** Thuật toán SM-2 (`interval`, `easeFactor`, `repetitions`, `proficiency`), ranh giới ngày theo `Asia/Ho_Chi_Minh`.
- **Trung Tâm Hợp Nhất `Luyện Từ & Câu` (`/study/practice`, tương thích `/study/word-link`, `/study/sentence-builder`):**
  - **Tầng 1 — Kho bài học (`VocabSentenceCatalogHub`):** Gộp 3 mục trên Sidebar thành 1 mục **`Luyện Từ & Câu`**; hiển thị đầu trang phẳng gắn liền 3 tab gạch chân (`Ôn từ` · `Nối từ` · `Ghép câu`), cụm chia 2 vùng không đóng khung (*Lộ trình AI Unit đang học* kèm 1 nút CTA chính `#0059bb` bên trái và danh sách ledger 3 hàng đường kẻ mảnh không cắt chữ cho *Từ hay sai*, *Sổ từ đã lưu*, *Đề phản xạ 25 từ* bên phải), thanh lọc chữ mảnh không cắt chữ trên mobile cùng lưới 215 chủ đề (`2` cột mobile / `3` tablet / `5` desktop).
  - **Tầng 2 — Phòng Focus Studio `100dvh` (`UnifiedVocabSentenceStudio`, `vocabDeckResolver.ts`):** Chuyển đổi `0ms` giữa 6 chế độ trên 1 thanh gạch chân phẳng (`Trắc nghiệm`, `Flashcard`, `Gõ từ`, `Phát âm` | `Nối từ`, `Ghép câu`) tự cuộn giữa màn hình hẹp và dải gợi ý phím tắt đồng trục `max-w-2xl`; bảo toàn 100% luồng vào thẳng từ `/roadmap` (`roadmapVocabBridge`, `Part 1/2`, `Checkpoint >= 70%`) và điều hướng thoát theo ngữ cảnh (`resolveStudioReturnTarget`).

---

## 4. Phòng Đọc, Nghe Chép Chính Tả, Nhại Giọng & Video YouTube
- **Reading Studio (`/study/reading` & `/study/reading/[id]`):** **40 bài đọc Master Edition** (`passage_r1.ts`..`passage_r40.ts`, A1–C2) + 8 bài lộ trình, 100% `Exact WordCount` & đối ứng đoạn văn song ngữ 1:1, **200 câu hỏi** (5 câu chuẩn CEFR/bài), đồng bộ Sổ từ SM-2 (`useSaveVocabularyWord` rollback khi lỗi + `AbortController` `4s`), cô lập `readingCatalogStore` theo `ownerUserId`, siết tiến độ Lộ trình `STORY`, `useStudyTimeTracker("reading")` không ghi nhầm sang `vocab`, Audio 1.0x/0.75x & tuân thủ `theme_system.test.tsx`.
- **Trung Tâm Hợp Nhất `Luyện Nghe – Nói` (`/study/listening-speaking/{audio,video}` — gộp `Dictation` & `Shadowing` trên Sidebar/BottomNav):**
  - **Kiến trúc Hợp nhất & Chuyển đổi `0ms` (`ListeningSpeakingPageContent`, `UnifiedListeningSpeakingHub`, `UnifiedListeningSpeakingStudio`, `ShadowingInteractionDeck`, `UnifiedCompletionScreen`):** Trên thanh điều hướng chỉ hiển thị 1 mục **`Luyện Nghe – Nói`**, còn bên trong Kho bài học và Phòng Studio giữ nguyên 2 chế độ chuyên sâu **`Dictation`** & **`Shadowing`**. Bấm đổi `Dictation ⇄ Shadowing` trong Studio (`history.replaceState`, mở khóa cho cả Mobile & Desktop) giữ nguyên `currentSentenceIndex` và giữ cố định `StudioMediaPlayerContainer` (`VideoCinemaFrame` / `StudioWaveformCard`) không reload video/audio; mở khóa công tắc `Audio | Video` và nút ghép câu `+1` cho cả 2 chế độ.
  - **Tách bạch Tiến độ Kép & Thống kê 5 Kỹ năng:** Lưu độc lập `inlineAiScores.__dictationDone` và `inlineAiScores.__shadowingDone` (giữ hợp trong `completedSentences` không cần migration phá vỡ), đồng thời tiếp tục ghi `skill: "dictation"` và `skill: "shadowing"` vào `DailySkillPractice` để biểu đồ 5 kỹ năng trên `/dashboard` & `/profile` chính xác tuyệt đối.
  - **Quy mô học liệu:** **159 bài Audio (1.019 câu độc nhất 100%, đầy đủ `:: IPA:` từ `cmudict.dict` & từ điển chuẩn)** cho Dictation TOEIC Q3, Level A1–C1, Daily Life, Roadmap & Shadowing Masterclass, kết hợp **Kho Video Tuyển Chọn Sạch (75 video YouTube đã hiệu chỉnh 5.863 segment kèm `ipaUs` trong `curatedVideoCatalog.ts`)**.
  - **Cơ chế kỹ thuật đặc trưng:**
    - Chống lộ đáp án câu đang học (`•••••`), **kiểm tra tuần tự từ trái sang phải**, nhận diện viết tắt tương đương (`don't` ⟷ `do not`), phím tắt **`Space`** phát/tạm dừng cả Audio lẫn Video, **`W`** trỏ nhanh vào ô viết và **`Enter`** kiểm tra từ (tự động chuyển câu sau `5s` khi hoàn thành nếu bật `Tự động tiếp`, có nút **`Làm lại`** độc lập).
    - Phản hồi **Gần đúng (`analyzeNearMissFeedback`)** tinh gọn tối giản: tự động chuyển màu Vàng Amber trực tiếp trên **khối chứa từ** + **từ mục tiêu** + **ô input** khi gõ gần khớp (dung sai Damerau-Levenshtein hỗ trợ cả từ 3–4 ký tự) mà không chèn khối phụ gây rối giao diện.
    - Thanh từ **Single-Row Horizontal Track** không đóng hộp (`border-b`) trượt ngang tự động cô lập qua `container.scrollTo({ left })` (`0px` ảnh hưởng `window.scrollY`).
    - Audio Spectrum `95-spikes` Zero-Rerender (`xp:audio-energy` CSS var), Shadowing WebRTC VAD + Ma trận AI 6 tiêu chí (*Fluency, Pronunciation, Intonation, Completeness, WPM, Stress*) với phím tắt **`Space`** (phát/dừng câu mẫu cả Audio & Video) và **`W`** (bật/dừng thu âm).
    - **Thanh điều khiển Capsule & Dải phản hồi không đóng khối (`ShadowingActionDeck`, `ShadowingEvaluationStrip`, `DictationWorkspace`, `StudioHelperPanels`):** Đồng bộ nút `h-9 rounded-full` 3 tầng thị giác (Primary `#0059bb` / Crimson `#e11d48` kèm equalizer 3 vạch GPU, Soft Tonal `bg-slate-100` không nhét phím tắt hộp con bên trong, Ghost tách riêng 2 nút **`Hiện dịch / Ẩn dịch`** và **`Xem IPA / Ẩn IPA`** cho phép hiển thị song song IPA + Bản dịch `border-l-4` kèm nút sao chép IPA và nút `Làm lại` ngữ cảnh) và dải kết quả/hoàn thành 1 dòng phân tách bằng hairline `border-t` kèm Skeleton Shimmer khi AI chấm điểm.
    - Tải đồng bộ SWR Frame-0 + phân giải ID `resolveCanonicalLessonId` (`lessonIdHelper.ts`) chống kẹt Loading / Blank Screen.
- **MyVideo (`/myvideo`) & Trích Xuất Phụ Đề YouTube:** Đón đầu âm thanh **`+0.400s` Audio Anticipation Lead Time** (tách biệt real-time cho Sentence Loop & Karaoke word highlighting), `0.0s` Zero-Time Deadlock elimination, Linger Window `200ms`, Anti-Rubber-Banding Seek Lock `800ms`, 4-tier external proxy bypass + Same-Origin SSRF Proxy + **PostgreSQL `UserSavedVideo` (`/api/myvideo`)** + Sổ từ DB sync (`/api/user/vocab`) + AI Study Set Flashcard/Quiz dock tab (`Bộ Thẻ AI`) + Rescue `.SRT` / Dán Transcript thật & Export BOM-safe.

---

## 5. Thi Thử Quốc Tế (39 Đề), Gia Sư AI & Hội Thoại AI
- **Exam Prep (`/study/exam-prep`, `/study/exam-prep/result`):**
  - **Ngân hàng 39 đề thi chuẩn hóa** (`2.908 câu hỏi` đồng bộ PostgreSQL qua `prisma/seedExamsData.ts`): TOEIC Full L&R 200Q (`toeic_lr_2026_01..05`), IELTS Academic 4-Skills (`ielts_academic_4k_01..07`), IELTS General (`ielts_general_4k_01`), TOEIC/IELTS Speaking & Writing Pro, Single-Skill Sprints, 10 Combo 2 kỹ năng và Master 4-Skills `toeic_full_4k_01` (219Q).
  - **Bố cục 3 chế độ & Gia cố A11y/Bảo mật:** Exam Hub (+ AI Exam Generator với HMAC `aiExamToken` + snapshot `AI_EXAM_POOL_ID` + rate limit & trần XP ngày `+07:00`), Live Test Split View 60/40 (fix Speaking/Writing/Reading workspace, `<h1>` top bar, `useDialogA11y` cho Mobile Answer Drawer & Submit Modal, semantic tokens, dọn 4 file di sản `ExamCategoryBadge`, `ExamStarRating`, `SkillTransitionBridge`, `examGrader`), Master-Detail Review Studio (Radial Gauge + Giải thích chi tiết + AI Diagnostic trỏ `/review` + DB attempt fallback). Cô lập phiên `useExamCatalogStore` theo `userId`. Điểm nhấn semantic crimson/amber/brand.
- **Hội thoại AI hợp nhất (`/ai/conversation` & `/ai/conversation/result`, legacy `/ai/tutor` redirect; đã loại bỏ module chết `features/ai-tutor` & `/api/ai/tutor`):**
  - **Mặc định Trò chuyện tự do (`DEFAULT_FREE_TALK_TOPIC`) + AI Topic Init:** Khi mới vào, dùng chủ đề tự do (`"Trò chuyện tự do"`, từ vựng `hobby`/`routine`/`experience` & mẫu câu mở đầu cố định); khi chọn hoặc nhập chủ đề mới, reset phiên chat và gọi AI `mode: "conversation_init"` để sinh lời chào, từ vựng ngữ cảnh & mẫu câu mở đầu; điểm phát âm dùng speech `confidence` + `POST /api/ai/pronunciation`.
  - **6 Personas & Accent (`aiPersonas.ts`):** *Alex (`en-US`)*, *Emma (`en-GB`)*, *Chloe (`en-AU`)*, *Ms. Eleanor (`en-GB`)*, *David (`en-US`)*, *Victor (`en-US`)* kèm chỉnh tốc độ giọng `0.75x / 1.0x / 1.25x`.
  - `shared/data/deepDictionary.ts` chuẩn hóa hậu tố (`-ies`, `-es`, `-s`, `-ed`, `-ing`, `-ly`) về từ gốc lemma khi tra 1-chạm; tự sửa ngữ pháp & gợi ý `betterPhrasing`; CEFR Score Card & Share Modal; gộp lịch sử `mode IN ('conversation', 'tutor')`; cô lập dữ liệu trình duyệt đa tài khoản qua `shared/utils/storageKeys.ts`.

---

## 6. Mini-Games, PvP, Study Rooms, Shop, Mùa Giải, Cộng Đồng & Zero Blank Screen
- **Mini-Games (`/study/games`, `match`, `word-link`, `sentence-builder`):** Ma trận 3x3 trò chơi (Word Scramble, Memory Match, Wordle English, Sentence Builder, 1v1 PvP, Gauntlet...), nạp tức thì 150 từ via `gameCatalogStore` SWR, khóa Z-index Toolbar chống che dropdown.
- **Shop & Season Rank:** 6 hạng E-Sports (**Đồng -> Bạc -> Vàng -> Bạch Kim -> Kim Cương -> Thách Đấu**), vật phẩm Streak Freeze Shield, 2X XP, khung avatar, nón cử nhân (`GraduationCap`).
- **Community Hub (`/community`):** 4 tab (Feed, Leaderboard, Friends, Groups) chuyển route thực qua `router.push`, semantic tokens & `useDialogA11y` trên `GroupDetailModal`, cô lập toàn bộ hook state theo `userId`, đối soát thứ hạng nghiêm ngặt theo `id` + `currentUser`, thưởng xã hội server-authoritative tách khỏi kỹ năng `/analytics`.
- **Zero Blank Screen (`DEFAULT_LEARNER_USER`):** `userStore.ts` tự khởi tạo hồ sơ học viên mẫu `150 XP / 100 Coins / Lv.1` khi chưa đăng nhập, loại bỏ mọi `if (!user) return null` trên UI để không bao giờ trắng trang.
