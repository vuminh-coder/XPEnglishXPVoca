# BÁO CÁO ĐÁNH GIÁ & KIỂM TOÁN CHUYÊN SÂU TOÀN DIỆN PHÂN HỆ LUYỆN NGHE CHÉP CHÍNH TẢ (DICTATION: AUDIO & VIDEO)

**Dự án:** XP English — XP Voca  
**Đối tượng kiểm toán toàn diện:**
1. **Nhánh Audio (Ngoài danh sách & Trong bài học):** `/study/dictation/audio` & `/study/dictation/audio?id=...`
2. **Nhánh Video (Ngoài danh sách & Trong bài học + Đọc hiểu AI):** `/study/dictation/video`, `/study/dictation/video?id=...` & `/study/dictation/video/comprehension/[id]`
3. **Cổng điều hướng, Kho lưu trữ & API phụ trợ:** `/study/dictation`, `stores/audioCatalogStore.ts`, `stores/videoCatalogStore.ts`, `app/api/listening/**`, `app/api/video-catalog/**`, `app/api/tts/route.ts`

**Tiêu chuẩn đối chiếu:** Next.js 16 App Router Architecture, React 19 Compiler & Hooks Rules, Wadhah Aloui's 19 UI/UX Rules & Quy tắc 20 (60-30-10 Semantic Accents trong [`AGENTS.md`](file:///e:/XP%20English%20%20XP%20Voca/AGENTS.md)), WCAG 2.1 / 2.2 AA, và OWASP API Security.  
**Thời điểm phát hành:** Tháng 11/2026  
**Chế độ kiểm toán:** **READ-ONLY AUDIT (0 tệp mã nguồn bị sửa đổi)** — kết hợp thanh tra tĩnh mã nguồn, chạy ESLint, chạy 28 bộ test Vitest (`471 tests`), và kiểm chứng trình duyệt thực tế (`http://localhost:3000`) trên Desktop (`1280×800`) & Mobile (`390×844`).

---

## MỤC LỤC

1. [Tóm Tắt Điều Hành & Bảng Chấm Điểm Sức Khỏe (Executive Summary)](#1-tóm-tắt-điều-hành--bảng-chấm-điểm-sức-khỏe-executive-summary)
2. [Kiến Trúc Hệ Thống & Ma Trận Đối Chiếu Audio ↔ Video (Ngoài Catalog vs Trong Studio)](#2-kiến-trúc-hệ-thống--ma-trận-đối-chiếu-audio--video-ngoài-catalog-vs-trong-studio)
3. [Những Điểm Sáng Nổi Bật (Ưu Điểm Kiến Trúc & Trải Nghiệm)](#3-những-điểm-sáng-nổi-bật-ưu-điểm-kiến-trúc--trải-nghiệm)
4. [Báo Cáo Chuyên Sâu Các Lỗi & Nhược Điểm (P0 Critical → P1 High → P2 Quality)](#4-báo-cáo-chuyên-sâu-các-lỗi--nhược-điểm-p0-critical--p1-high--p2-quality)
   - [4.1. Nhóm P0 — Lỗi Nghiêm Trọng (Mất Dữ Liệu, Sai Chế Độ, Hỏng Truy Vấn & Bảo Mật)](#41-nhóm-p0--lỗi-nghiêm-trọng-mất-dữ-liệu-sai-chế-độ-hỏng-truy-vấn--bảo-mật)
   - [4.2. Nhóm P1 — Lỗi Nghiệp Vụ, Đồng Bộ Media, Hiệu Năng & Trạng Thái Tải](#42-nhóm-p1--lỗi-nghiệp-vụ-đồng-bộ-media-hiệu-năng--trạng-thái-tải)
   - [4.3. Nhóm P2 — Giao Diện Responsive, Hình Học Layout & Rà Soát ESLint](#43-nhóm-p2--giao-diện-responsive-hình-học-layout--rà-soát-eslint)
5. [Kiểm Toán Tuân Thủ 20 Quy Tắc UI/UX (`AGENTS.md`) & WCAG 2.2 AA](#5-kiểm-toán-tuân-thủ-20-quy-tắc-uiux-agentsmd--wcag-22-aa)
6. [Kiểm Toán Độ Tin Cậy Kiểm Thử (28 Vitest Suites / 471 Tests)](#6-kiểm-toán-độ-tin-cậy-kiểm-thử-28-vitest-suites--471-tests)
7. [Kiểm Chứng Thực Địa Trên Trình Duyệt (`http://localhost:3000`)](#7-kiểm-chứng-thực-địa-trên-trình-duyệt-httplocalhost3000)
8. [Code Blueprints Đề Xuất Khắc Phục Trọng Tâm & Lộ Trình Hành Động](#8-code-blueprints-đề-xuất-khắc-phục-trọng-tâm--lộ-trình-hành-động)

---

## 1. TÓM TẮT ĐIỀU HÀNH & BẢNG CHẤM ĐIỂM SỨC KHỎE (EXECUTIVE SUMMARY)

Phân hệ **Luyện Nghe Chép Chính Tả (Dictation)** là một trong hai trụ cột rèn luyện kỹ năng nghe–nói chủ lực của XP English (cùng với Shadowing), sở hữu kho học liệu cực kỳ đồ sộ (**104+ bài Audio chuẩn** kèm Extended/Roadmap lessons trong [`listeningMockData.ts`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/data/listeningMockData.ts) và **75 video tuyển chọn** gồm **48 trích đoạn phim điện ảnh/sitcom/hoạt hình** + **27 bài học kiến thức TED/BBC/IELTS/TOEIC** trong [`videoCatalogMockData.ts`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/data/videoCatalogMockData.ts)), đi kèm cơ chế kiểm tra từ theo thời gian thực (`DictationWorkspace`) và hệ thống Đọc hiểu AI song ngữ (`/study/dictation/video/comprehension/[id]`).

Tuy nhiên, việc **gom cả hai nhánh Audio và Video dùng chung một "siêu thành phần" điều phối ([`DictationPageContent.tsx`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/DictationPageContent.tsx), 1.809 dòng)** kết hợp với việc mở rộng nhanh các luồng YouTube/DB đã để lại **5 lỗ hổng P0 nghiêm trọng**, nhiều điểm rò rỉ giữa hai chế độ Audio ↔ Video, các hành vi giả lập chưa nối backend (báo lỗi câu, đặt lại tiến độ, bình chọn video), và độ lệch đáng kể về hình học Skeleton / Responsive Mobile.

### Ma Trận Điểm Số Sức Khỏe Theo Từng Màn Hình & Trụ Cột

| Màn hình / Bề mặt kiểm toán | UI/UX & 20 Rules (25%) | Accessibility WCAG AA (15%) | Kiến trúc & Hiệu năng (25%) | Logic, Media & Bảo mật (25%) | Kiểm thử QA (10%) | Điểm Tổng Hợp | Xếp Loại |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **1. Audio Catalog** (`/study/dictation/audio`) | 72 | 64 | 66 | 54 | 62 | **64.1 / 100** | **Cần cải thiện** |
| **2. Audio Studio** (`/study/dictation/audio?id=...`) | 78 | 66 | 62 | 56 | 58 | **65.2 / 100** | **Cần cải thiện** |
| **3. Video Catalog** (`/study/dictation/video`) | 80 | 65 | 72 | 60 | 72 | **70.0 / 100** | **Khá** |
| **4. Video Studio & Đọc hiểu AI** (`/video?id=...`, `/comprehension/[id]`) | 76 | 68 | 66 | 58 | 64 | **66.6 / 100** | **Cần cải thiện** |
| **ĐIỂM TỔNG HỢP PHÂN HỆ DICTATION** | **76.5** | **65.8** | **66.5** | **57.0** | **64.0** | **66.5 / 100** | **CẦN CAN THIỆP P0** |

> **Kết luận điều hành:** Điểm **UI nền tảng (76.5/100)** đạt mức tốt ở tư duy thẩm mỹ tổng thể (60-30-10, bố cục 2 cột `100dvh`, thẻ song ngữ Reading-style, hệ thống nhập liệu thông minh), nhưng bị kéo tụt mạnh bởi **tầng Logic/Data/Security (57.0/100)** — đặc biệt là lỗi mất mảng câu đã làm khi bấm Bookmark, lỗi Prisma `NOT: [...]` làm Video lọt sang nhánh Audio, và `audioCatalogStore` đè cache chéo chế độ.

---

## 2. KIẾN TRÚC HỆ THỐNG & MA TRẬN ĐỐI CHIẾU AUDIO ↔ VIDEO (NGOÀI CATALOG VS TRONG STUDIO)

### 2.1. Sơ Đồ Kiến Trúc & Luồng Điều Hướng Hiện Tại

```mermaid
flowchart TD
    Root["/study/dictation\nDictationRedirector"] -->|"Mặc định / Audio ID"| AudioPage["/study/dictation/audio\ninitialMode='audio'"]
    Root -->|"vid_/yt_/video_ hoặc MOCK_VIDEO"| VideoPage["/study/dictation/video\ninitialMode='video'"]

    AudioPage --> Master["DictationPageContent.tsx (1.809 dòng)"]
    VideoPage --> Master

    Master -->|"Chưa có ?id="| Listing["ListeningListingView.tsx"]
    Listing -->|"mode='audio'"| AudioCards["Carousel A1-C2 + Tabs + Form Tạo AI\n(useAudioCatalogStore)"]
    Listing -->|"mode='video'"| VideoBrowse["VideoCatalogBrowseView.tsx\nTopic Carousels + CEFR\n(useVideoCatalogStore)"]

    AudioCards -->|"Lưu ý BUG: ?id=lessonIdx+1"| Studio["ListeningStudioWorkspace.tsx"]
    VideoBrowse -->|" ?id=video.id"| Studio

    Studio --> PlayerMux["DictationVideoBlock -> StudioMediaPlayerContainer"]
    PlayerMux -->|"isVideoLesson=false"| Wave["StudioWaveformCard + ttsEngine"]
    PlayerMux -->|"isVideoLesson=true"| YT["VideoCinemaFrame (YT IFrame 80ms)"]

    Studio --> Workspace["DictationWorkspace.tsx + dictationEngine.ts"]
    Studio --> Sidebar["InteractiveTranscriptSidebar.tsx"]
    Studio -->|"Chỉ khi isVideoLesson"| Comp["/study/dictation/video/comprehension/[id]\nVideoComprehensionStudioView"]
    Studio -->|"Đạt tổng số câu"| Complete["ListeningCompletionScreen.tsx"]
```

### 2.2. Bảng Đối Chiếu Toàn Diện: Chế Độ Audio vs Video (Ngoài Catalog & Bên Trong Bài Học)

| Tiêu chí so sánh | `/study/dictation/audio` (Ngoài Catalog) | `/study/dictation/video` (Ngoài Catalog) | Audio Studio (`?id=...`) | Video Studio (`?id=...`) & `/comprehension/[id]` |
| :--- | :--- | :--- | :--- | :--- |
| **Store dữ liệu chính** | [`audioCatalogStore.ts`](file:///e:/XP%20English%20%20XP%20Voca/stores/audioCatalogStore.ts) (`xp_voca_listening_catalog_audio`) | [`videoCatalogStore.ts`](file:///e:/XP%20English%20%20XP%20Voca/stores/videoCatalogStore.ts) + **vẫn gọi** `fetchAudioLessons({ mode: "video" })` | `DictationPageContent` tự `fetch('/api/listening/lessons/[id]')` (**bỏ qua** `fetchAudioLessonDetail`) | Như Audio Studio + `VideoComprehensionStudioView` dùng `useVideoCatalogStore` |
| **Bộ lọc & Tìm kiếm Desktop** | 5 tabs + Search inline → **Bị đè/cắt chữ `"Đã hoàn thà"` tại `1280px`** | 15+ category chips cuộn ngang + 7 nút CEFR + Search inline → **Placeholder cắt chữ `"Tìm video theo phim, tr"`** | Lọc trong Tab Phụ đề/Gợi ý của Sidebar | Video Studio giữ TopHeader (`Đọc hiểu AI` ẩn trên `< sm`) |
| **Bộ lọc & Hành động Mobile (`390px`)** | Ẩn search inline, **mất hẳn nút `"Tạo bài AI"`** do `AppTopHeader` chỉ nhận `rightDesktopContent` (`hidden sm:flex`) | Ẩn Search & toàn bộ dải CEFR `A1–C2`, nhưng **có thanh quick-action** (`Đề xuất`, `Thêm Video YouTube`) | Mất `Dictation/Shadowing` trên Header, `StudioMobileTabBar` mất tab `'Gợi ý'` | Tương tự + `Mute`/`Expand` ẩn khỏi dock Video trên mobile; `0.4px` overflow ngang |
| **Tạo / Nạp bài mới** | Form Accordion tại chỗ: Text AI + YouTube Subtitles (**100% có đủ label ngoài**) | 2 Modals riêng: `VideoRequestModal` (lỗi `votesCount` `NaN`) & `VideoYouTubeImportModal` (3 tab: Auto CC, `.SRT`, Transcript) | Không (quay lại Catalog) | Chuyển trực tiếp sang Đọc hiểu AI (`+40 XP` / `25 XP` / `100 XP` mâu thuẫn) |
| **Trình phát Media** | Ảnh bìa `h-36 sm:h-[120px]` (`getLessonCoverImage` **bỏ qua category**) | Thumbnail YouTube + Fallback (`1/81` `<img>` có `src=""` rỗng) | [`StudioWaveformCard.tsx`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/StudioWaveformCard.tsx) + Web Speech / `/api/tts` (**tìm tua scrubber giả, không tua giọng nói**) | [`VideoCinemaFrame.tsx`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/VideoCinemaFrame.tsx) (YouTube IFrame `80ms`, A-B Loop, Theater Expand) |
| **Đổi giọng & Chuyển Shadowing** | N/A | N/A | Hiện `US / UK / AU` (dù DB lỗi lọt video vẫn hiện khi là Audio). Link Shadowing đúng `/audio` | Ẩn Accent Switcher. **LỖI:** `StudioTopHeader` trỏ `Dictation` & `Shadowing` về **`/audio`** cho mọi `mov_*`/UUID! |
| **Gợi ý bài học & Kết thúc** | Đổi ngẫu nhiên 4 bài/trang + Carousel | Chia 7 hàng chủ đề lớn (Phim, Sitcom, Hoạt hình, TED...) | Sidebar `'Gợi ý bài học'` có lúc rỗng khi DB/filter lệch | Sidebar `'Gợi ý'` **luôn lọc `!isVideo`** (`return !isVideo`) → rỗng hoặc hiện nhầm Audio! |

---

## 3. NHỮNG ĐIỂM SÁNG NỔI BẬT (ƯU ĐIỂM KIẾN TRÚC & TRẢI NGHIỆM)

Mặc dù còn nợ kỹ thuật ở tầng kết nối dữ liệu và điều phối trạng thái, phân hệ Dictation sở hữu nhiều quyết định thiết kế xuất sắc đáng giữ lại làm chuẩn cho toàn nền tảng:

1. **Cơ chế Chấm & Khớp Từ Chính Tả Thông Minh ([`DictationWorkspace.tsx`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/DictationWorkspace.tsx) & [`dictationEngine.ts`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/utils/dictationEngine.ts)):**
   - Hỗ trợ nhập liên tiếp nhiều từ cách nhau bằng dấu cách hoặc Enter (`handleKeyDown` + `onChange` bắt `" "` / `"\n"` tương thích bàn phím ảo Mobile IME).
   - Dung sai gõ nhầm chính tả Levenshtein `distance === 1` cho từ `>= 5` ký tự (`checkNearMissTypo`) kèm gợi ý nhẹ màu Amber (`#f59e0b`).
   - Phản hồi âm thanh tổng hợp Web Audio API không cần tải file MP3 (`playSyntheticAudioFeedback`: chime tăng dần khi đúng, arpeggio hợp âm Đô trưởng khi xong câu, tiếng thud trầm 180Hz→90Hz khi sai) kết hợp rung nhẹ `shake` (`x: [-4, 4, -3, 3, -1, 1, 0]`).
   - Nhận diện và tách danh từ riêng (`extractProperNouns`) thành các chip điền nhanh (`Tên riêng`), giữ nguyên dấu câu mở/đóng (`leadingPunc` / `trailingPunc`) tách khỏi phần chấm ẩn để người học không bị kẹt vì dấu ngoặc kép hay dấu phẩy.
   - Tự động lưu bản nháp từng câu vào `sessionStorage` (`saveSentenceDraft` / `loadSentenceDraft`) tránh mất chữ đang gõ dở.
2. **Độ Chính Xác & Chiều Sâu Kho Dữ Liệu Học Liệu (`data/lessons/` & `data/topics/`):**
   - Toàn bộ **27 bài học non-movie** qua audit đạt `1-INDEXED MASTER` (khớp timeline từng phân đoạn + 8 câu hỏi trắc nghiệm tham chiếu đúng `referenceSegmentIndex`, xác nhận qua [`audit_all_listening_lessons.test.ts`](file:///e:/XP%20English%20%20XP%20Voca/__tests__/audit_all_listening_lessons.test.ts)).
   - Các trích đoạn phim (`mov_rom_01` *About Time* — 83 phân đoạn, `mov_rom_08` *500 Days of Summer* — 62 phân đoạn) tách độc lập từng lượt thoại, kèm giải thích song ngữ Anh–Việt đầy đủ trong bộ câu hỏi AI.
3. **Pipeline Nạp Phụ Đề YouTube Đa Phương Án ([`VideoYouTubeImportModal.tsx`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/VideoYouTubeImportModal.tsx) & [`videoIngestionService.ts`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/services/videoIngestionService.ts)):**
   - Cung cấp quy trình 3 tầng cứu hộ thực dụng: *Auto CC YouTube* (hỗ trợ chọn track ASR/Manual đa ngôn ngữ) → *Tải lên/Dán `.SRT / .VTT`* → *Căn chỉnh AI từ Transcript thật* (`/api/youtube/ai-transcribe`), đi kèm xem trước từng câu & mốc thời gian trước khi lưu.
4. **Bộ Đo Thời Gian Học Tách Biệt 1Hz Re-render ([`StudioTimerBadge.tsx`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/StudioTimerBadge.tsx)) & Giao Diện Studio 2 Cột Trực Quan:**
   - `StudioTimerBadge` tự giữ state đếm giây nội bộ, không làm `DictationPageContent` re-render mỗi giây.
   - Bố cục Studio tách cột phải [`InteractiveTranscriptSidebar.tsx`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/InteractiveTranscriptSidebar.tsx) rõ nét với thẻ song ngữ vạch dọc `#0059bb`, nút chép IPA/bản dịch, bộ phím tắt đầy đủ (`Space`, `Ctrl`, `Enter`, `Alt+H/R/A`, `←/→`) kèm modal hướng dẫn.
5. **Trang Đọc Hiểu Video Chuyên Biệt ([`VideoComprehensionStudioView.tsx`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/VideoComprehensionStudioView.tsx)):**
   - Tái sử dụng khối `DictationVideoBlock` đồng nhất giao diện với Studio chính, có thanh tiến độ câu hỏi, công tắc `Dịch Anh - Việt` mượt mà cho cả câu hỏi, 4 đáp án và giải thích chi tiết.

---

## 4. BÁO CÁO CHUYÊN SÂU CÁC LỖI & NHƯỢC ĐIỂM (P0 CRITICAL → P1 HIGH → P2 QUALITY)

### 4.1. Nhóm P0 — Lỗi Nghiêm Trọng (Mất Dữ Liệu, Sai Chế Độ, Hỏng Truy Vấn & Bảo Mật)

#### 🔴 [P0-01] Mất sạch tiến độ câu đã chép đúng & giáng cấp `COMPLETED → IN_PROGRESS` khi bấm Bookmark (`Lưu câu` / Ngôi sao)
- **Mức độ & Tác động người dùng:** Cực kỳ nghiêm trọng (**Silent Data Loss**). Khi người học đã hoàn thành nhiều câu (hoặc đã `COMPLETED` 100% bài học) rồi bấm biểu tượng Ngôi sao trên Header hoặc nút **"Lưu câu"** trên Toolbar, toàn bộ danh sách câu đã giải đúng trong Neon DB bị xóa trắng về `[]`, và trạng thái bài học bị hạ xuống `"IN_PROGRESS"`. Đồng thời, ở chế độ khách/local (`user.id === "local_user"`), thao tác này liên tục bắn `POST /api/listening/progress` và nhận **`HTTP 401 Unauthorized`**.
- **Dẫn chứng mã nguồn:**
  - Client tại [`DictationPageContent.tsx:689-725`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/DictationPageContent.tsx#L689-L725):
    - Kiểm tra `if (currentLesson && user?.id && !user.id.startsWith("guest"))` (dòng 707) — không loại trừ `"local_user"`.
    - Payload `POST /api/listening/progress` (dòng 713-717) chỉ gửi `{ userId, lessonId, bookmarkedSentences: nextKeys }` — **thiếu hoàn toàn** `status`, `completedSentences`, `inlineAiScores`, `timeSpent`.
  - Server tại [`app/api/listening/progress/route.ts:15-24`](file:///e:/XP%20English%20%20XP%20Voca/app/api/listening/progress/route.ts#L15-L24) & [`route.ts:201-212`](file:///e:/XP%20English%20%20XP%20Voca/app/api/listening/progress/route.ts#L201-L212):
    ```ts
    const {
      lessonId,
      status = "IN_PROGRESS",
      completedSentences = [],
      bookmarkedSentences = [],
      inlineAiScores = {},
    } = body;
    // ...
    update: {
      status,               // Ghi đè bằng "IN_PROGRESS" nếu client không gửi!
      completedSentences,   // Ghi đè bằng [] nếu client không gửi!
      bookmarkedSentences,
      inlineAiScores,       // Ghi đè bằng {} nếu client không gửi!
      timeSpent: updatedTime,
    }
    ```
- **Ngoài ra (Nhược điểm UX đi kèm):** Nút ngôi sao ở [`StudioTopHeader.tsx:108`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/StudioTopHeader.tsx#L108) có `title="Lưu bài học yêu thích"`, nhưng thực chất lại gọi `onToggleBookmark` lưu **từng câu đơn lẻ** (`${selectedLessonId}_${currentSentenceIndex}` — dòng 686) trùng y hệt nút **"Lưu câu"** ở `StudioSentenceToolbar`.

---

#### 🔴 [P0-02] Lỗi Prisma `NOT: [...]` Array làm Video YouTube lọt sang chế độ Audio (`/study/dictation/audio`) & Trật index `?id=${lessonIdx + 1}`
- **Mức độ & Tác động người dùng:** Hỏng ranh giới hai chế độ. Trong lúc kiểm thử thực địa trên `/study/dictation/audio`, danh sách Audio hiển thị cả bài video `vid_oxford_food_cooking`, và khi click vào bài `"TOEIC Part 4"` (`id=21`), trình duyệt ban đầu nháy skeleton Waveform Audio rồi chuyển thẳng thành **khung video YouTube (`VideoCinemaFrame`)** thay vì máy nghe sóng âm Audio!
- **Dẫn chứng mã nguồn:**
  - [`app/api/listening/lessons/route.ts:61-67`](file:///e:/XP%20English%20%20XP%20Voca/app/api/listening/lessons/route.ts#L61-L67):
    ```ts
    if (mode === "audio") {
      whereClause.NOT = [
        { id: { startsWith: "vid_" } },
        { audioUrl: { contains: "youtube.com" } },
        { audioUrl: { contains: "youtu.be" } },
      ];
    }
    ```
    Trong Prisma ORM, `NOT: [A, B, C]` mang ngữ nghĩa phủ định phép **AND** (`NOT (A AND B AND C)`). Vì một `audioUrl` không bao giờ vừa chứa `"youtube.com"` vừa chứa `"youtu.be"`, điều kiện `NOT` này **luôn đúng cho 100% bản ghi trong bảng `ListeningLesson`** — làm cho các bài YouTube/`vid_*` lưu trong DB không hề bị lọc bỏ khi truy vấn `mode=audio`! (Muốn phủ định từng điều kiện phải dùng `NOT: { OR: [...] }` hoặc mảng nhiều object `{ NOT: A }`).
  - [`DictationPageContent.tsx:946-951`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/DictationPageContent.tsx#L946-L951):
    Khi chọn một bài audio, hàm `handleSelectLesson` đẩy URL dạng chỉ mục mảng: `router.push(`${targetRoute}?id=${lessonIdx + 1}`)`. Khi DB trả thêm các bài custom hoặc thứ tự DB khác `MOCK_LESSONS_DATA`, chỉ số `lessonIdx + 1` trỏ sang sai bài học (ví dụ click bài này nhưng `[id]/route.ts` giải mã thành UUID `c976977f-...` hoặc `MOCK_LESSONS_DATA[20]` không khớp với phần tử vừa bấm).

---

#### 🔴 [P0-03] Lỗi ghi đè `where.OR` trong API `/api/video-catalog/lessons` khi lọc kết hợp Danh mục + Tìm kiếm & Cắt ngưỡng `take: 50`
- **Mức độ & Tác động người dùng:** Khi người dùng ở `/study/dictation/video` vừa chọn một chủ đề (ví dụ *TED-Ed*) vừa nhập từ khóa tìm kiếm, phần truy vấn CSDL Prisma trên `prisma.videoLesson` âm thầm **xóa mất điều kiện lọc theo danh mục** và trả về video từ *mọi chủ đề* (chỉ các bài mock tĩnh ở dòng 25–45 mới đúng do lọc tuần tự trên JS, khiến bộ test `video_catalog_phase1` vốn test tách riêng `category` và `search` đã không phát hiện ra!).
- **Dẫn chứng mã nguồn:** [`app/api/video-catalog/lessons/route.ts:79-102`](file:///e:/XP%20English%20%20XP%20Voca/app/api/video-catalog/lessons/route.ts#L79-L102):
  ```ts
  if (category && category !== "all") {
    where.OR = [{ categoryId: category }, { category: { slug: category } }];
  }
  // ...
  if (search && search.trim()) {
    where.OR = [ // <-- GHI ĐÈ HOÀN TOÀN where.OR của category phía trên!
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ];
  }
  ```
  - Đồng thời ở dòng 143, `prisma.videoLesson.findMany` giới hạn cứng `take: 50` dù Store yêu cầu `limit=150` ([`videoCatalogStore.ts:239`](file:///e:/XP%20English%20%20XP%20Voca/stores/videoCatalogStore.ts#L239)) và `pagination` chỉ cắt sau khi gộp.

---

#### 🔴 [P0-04] Đụng độ Cache `audioCatalogStore` giữa Audio ↔ Video & Lỗi lọc `!isVideo` làm rỗng Tab "Gợi ý bài học" trong Studio
- **Mức độ & Tác động người dùng:**
  1. Nếu người dùng mở `/study/dictation/audio` trước rồi chuyển sang `/study/dictation/video`, hoặc vào thẳng Video Studio (`/study/dictation/video?id=mov_rom_08`), dữ liệu `lessonsList` dùng để đề xuất bài tiếp theo bị xung đột hoặc trống rỗng.
  2. Trên cả hai phiên Studio được kiểm chứng trực tiếp trên trình duyệt (`id=21` và `mov_rom_08`), bấm tab **"Gợi ý bài học"** đều hiển thị trạng thái rỗng: **`"Không có bài học gợi ý nào khác."`**.
- **Dẫn chứng mã nguồn:**
  - [`DictationPageContent.tsx:133-137`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/DictationPageContent.tsx#L133-L137) khởi tạo `lessonsList` mặc định bằng `INITIAL_AUDIO_FALLBACK_LESSONS` (toàn bài Audio) ngay cả khi `initialMode === "video"`.
  - [`DictationPageContent.tsx:394`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/DictationPageContent.tsx#L394) gọi `fetchAudioLessons({ userId: user?.id, mode: initialMode })`. Trong [`stores/audioCatalogStore.ts:102-108, 143`](file:///e:/XP%20English%20%20XP%20Voca/stores/audioCatalogStore.ts#L102-L108), mọi `mode` dùng chung một biến cache `audioLessons` và một khóa `xp_voca_listening_catalog_audio`. Nếu vừa vào `/audio` xong sang `/video` trong vòng 5 phút, `hasCache && !stale` trả thẳng mảng Audio thay vì Video!
  - [`ListeningStudioWorkspace.tsx:347-359`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/ListeningStudioWorkspace.tsx#L347-L359) lọc cứng `return !isVideo` trên `recommendedLessons`. Khi `lessonsList` chứa các bài Video (ở nhánh Video) hoặc phần tử lỗi từ DB, toàn bộ danh sách bị lọc thành mảng rỗng `[]`!
  - [`ListeningCompletionScreen.tsx:55-58, 254-257`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/ListeningCompletionScreen.tsx#L55-L58) nhận thẳng `lessonsList` này nên khi hoàn thành bài Video, phần "Bài học tiếp theo" & 3 thẻ đề xuất dưới đáy lại gợi ý **bài Audio** (hoặc không tìm thấy bài kế).

---

#### 🔴 [P0-05] Lỗ hổng Bảo mật IDOR trên `GET /api/listening/lessons` & Cho phép `"guest_user"` ghi CSDL không cần đăng nhập
- **Mức độ & Tác động người dùng:** Bất kỳ ai không đăng nhập đều có thể gửi `GET /api/listening/lessons?userId=<victim_uuid>` để đọc toàn bộ trạng thái học, số câu đã hoàn thành, sổ tay `bookmarkedSentences` và `lastPracticedAt` của người dùng khác; đồng thời có thể spam `POST /api/listening/lessons` để tạo bản ghi rác vào bảng `ListeningLesson` chung.
- **Dẫn chứng mã nguồn:**
  - [`app/api/listening/lessons/route.ts:17-21`](file:///e:/XP%20English%20%20XP%20Voca/app/api/listening/lessons/route.ts#L17-L21):
    ```ts
    let userId = searchParams.get("userId"); // <-- Tin cậy query param trước!
    if (!userId) {
      userId = await getAuthenticatedUserId(request);
    }
    ```
    *(Trái ngược hoàn toàn với [`app/api/listening/lessons/[id]/route.ts:15-17`](file:///e:/XP%20English%20%20XP%20Voca/app/api/listening/lessons/[id]/route.ts#L15-L17) vốn đã khóa chặt `getAuthenticatedUserId(request)` và chú thích rõ chống IDOR/BOLA).*
  - [`app/api/listening/lessons/route.ts:271-326`](file:///e:/XP%20English%20%20XP%20Voca/app/api/listening/lessons/route.ts#L271-L326): `const userId = (await getAuthenticatedUserId(request)) || "guest_user";` cho phép khách chưa xác thực ghi thẳng vào `prisma.listeningLesson.create()`.
  - Lưu ý thêm: trong [`DictationPageContent.tsx:520`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/DictationPageContent.tsx#L520), client gọi `/api/listening/lessons/${queryLessonId}?userId=${user?.id || ""}` bị kích hoạt 2 lần liên tiếp khi `user?.id` hydrate từ `""` sang `"local_user"`, gây hủy request (`net::ERR_ABORTED`) nhìn thấy rõ trong Console/Network tab trình duyệt, và hàm `fetchAudioLessonDetail` lấy từ store ở dòng 123 hoàn toàn không được dùng tới.

---

### 4.2. Nhóm P1 — Lỗi Nghiệp Vụ, Đồng Bộ Media, Hiệu Năng & Trạng Thái Tải

#### 🟠 [P1-01] Chức năng Giả Lập / Thiếu Đồng Bộ Backend ("Dead Persistence")
1. **"Đặt lại tiến độ" không lưu xuống CSDL (`DictationPageContent.tsx:1384-1391`):**
   - `handleResetProgress` chỉ gọi `setCompletedSentences({})` trong RAM + hiện Toast, **không hề gọi `DELETE /api/listening/progress`** (dù API DELETE đã viết hoàn chỉnh tại [`app/api/listening/progress/route.ts:314-384`](file:///e:/XP%20English%20%20XP%20Voca/app/api/listening/progress/route.ts#L314-L384)) và cũng không xóa cache `xp_voca_listening_detail_*`. Chỉ cần F5 tải lại trang, tiến độ cũ lập tức quay về như chưa từng reset.
2. **"Báo cáo lỗi câu" là giao diện giả không gọi API (`DictationPageContent.tsx:735-745`):**
   - `handleSubmitReport` chỉ đóng modal, xóa textarea và bật thông báo `"🚩 Đã gửi phản ánh thành công! Ban biên tập sẽ kiểm tra..."` mà không thực hiện bất kỳ `fetch()` hay lưu trữ nào.
3. **Bình chọn Đề xuất Video cộng đồng bị lỗi `NaN` & mất phiếu bầu ([`VideoRequestModal.tsx:134-154, 431`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/VideoRequestModal.tsx#L134-L154) & [`request-lesson/route.ts:144-158`](file:///e:/XP%20English%20%20XP%20Voca/app/api/video-catalog/request-lesson/route.ts#L144-L158)):**
   - `GET /api/video-catalog/request-lesson` không trả về trường `votesCount`. Khi modal mở tab "Cộng Đồng Đang Bình Chọn", `{reqItem.votesCount}` rỗng (`undefined`), và khi bấm Vote, phép tính `item.votesCount + 1` cho ra `NaN`. Đồng thời API `POST` chỉ kiểm tra trùng lặp rồi trả về `alreadyRequested: true` chứ không cộng dồn lượt bình chọn trong DB.
4. **Luồng Import YouTube từ Video Catalog đi vòng bằng `ListeningLesson` & truyền metadata giả ([`VideoCatalogBrowseView.tsx:598-616`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/VideoCatalogBrowseView.tsx#L598-L616) & [`VideoYouTubeImportModal.tsx:299-312`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/VideoYouTubeImportModal.tsx#L299-L312)):**
   - `VideoYouTubeImportModal` gọi `POST /api/listening/lessons` thay vì endpoint chuẩn hóa `VideoLesson` + `LessonSegment` là `POST /api/video-catalog/ingest`. Sau khi lưu, `onImportedLesson` trả về một object giả `{ title: "Bài học Video YouTube mới", totalSentences: 1, externalId: "" }` làm trạng thái tạm bị sai thông tin trước khi detail fetch hoàn tất.

---

#### 🟠 [P1-02] Bất Cập Trong Bộ Máy Chính Tả (`DictationWorkspace` & `dictationEngine`)
1. **Logic tự trượt ngang bị vô hiệu hóa hoàn toàn (Dead Code & Lệch Tài Liệu):**
   - Tài liệu [`.antigravity/references/feature-modules.md:25-26`](file:///e:/XP%20English%20%20XP%20Voca/.antigravity/references/feature-modules.md#L25-L26) và comment dòng 747 trong [`DictationWorkspace.tsx:666-693, 747-753`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/DictationWorkspace.tsx#L666-L693) đều mô tả thanh từ là **1 hàng ngang cuộn qua `container.scrollTo({ left })`**. Nhưng JSX dòng 752 lại dùng `flex-wrap ... max-h-[132px] sm:max-h-none overflow-y-auto`. Do xuống dòng (`flex-wrap`), phần tử không bao giờ tràn ngang nên hiệu ứng `scrollTo({ left })` không hoạt động; riêng trên mobile câu dài bị cuộn dọc trong khung `132px`.
2. **Lỗ hổng cộng XP không giới hạn bằng nút "Hiện tất cả" / "Xem từ":**
   - Bấm `Alt+A` (`handleRevealAll` — dòng 560) hoặc `Alt+R` (`handleRevealNextWord` — dòng 525) chuyển toàn bộ token sang trạng thái `"revealed"` và gọi `checkCompletion(nextTokens)`. Mặc dù `matchedCount` gửi lên là `0`, hàm `handleSentenceCompleted` ở [`DictationPageContent.tsx:1263-1280`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/DictationPageContent.tsx#L1263-L1280) vẫn đánh dấu câu đã hoàn thành, thưởng **`+20 XP`** mỗi câu và thưởng tiếp **`+50 XP`** hoàn thành bài mà người học không cần gõ một từ nào!
3. **`EQUIVALENCE_MAP` chứa cặp sai ngữ nghĩa & từ tiếng Trung/Tây Ban Nha ([`dictationEngine.ts:86, 108-115`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/utils/dictationEngine.ts#L86)):**
   - Dòng 86 đặt `"were": ["we", "are"]` — nghĩa là khi câu chuẩn dùng động từ quá khứ *"They **were** late"*, người học gõ *"we"* hoặc *"are"* cũng bị tính là tương đương đúng! (Chỉ nên map `"we're"`, không map `"were"`).
   - Các dòng 108–115 gài cứng từ ngoại lai (`"yes": ["sí", "si"]`, `"hui": ["会", "huì"]`, `"ni": ["你"]`, `"shuo": ["说"]`, `"zhongwen": ["中文"]`, `"ma": ["吗"]`) trong engine tiếng Anh (`"si"` hoặc `"yes"` match lẫn nhau!).

---

#### 🟠 [P1-03] Sai Link Điều Hướng Header, Bất Đối Xứng Thanh Tua Audio & Lỗi Tích Hợp Video
1. **`StudioTopHeader` trỏ sai chế độ về `/audio` khi đang học Video ([`StudioTopHeader.tsx:53-65`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/StudioTopHeader.tsx#L53-L65)):**
   - Chỉ nhận diện Video qua tiền tố `vid_`, `yt_`, `video_`. Toàn bộ 48 bài phim `mov_*` và các bài YouTube có UUID trong DB (như `ff4c64b7-...` *Rewrite The Stars*, `0678a126-...` *Steve Jobs*) đều bị nhận nhầm là Audio, làm nút chuyển **Dictation / Shadowing** trên Header trỏ sai về `/study/dictation/audio?id=...` và `/study/shadowing/audio?id=...` *(đã xác nhận trực tiếp trên trình duyệt tại `mov_rom_08` & `/comprehension/mov_rom_08`)*.
   - Ngoài ra, [`ListeningStudioWorkspace.tsx:162`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/ListeningStudioWorkspace.tsx#L162) truyền fallback cứng `"36"` nếu thiếu ID.
2. **Sóng âm `StudioWaveformCard` chỉ là đồ họa tĩnh + Lỗi hiển thị số giây thập phân & Thanh tua "giả":**
   - Biên độ 95 vạch dùng hằng số tĩnh `JAGGED_ACOUSTIC_SPEECH_SPIKES_95` giống hệt nhau ở mọi câu mọi bài (`StudioWaveformCard.tsx:16-39`).
   - Khi đang phát, chạy đồng thời **95 `<motion.div>` animate `scaleY` vô hạn** (`repeat: Infinity`) mà **chưa có kiểm tra `prefers-reduced-motion`**.
   - Hàm `formatTime` ở dòng 140–144 viết `const secs = seconds % 60;` **thiếu `Math.floor()`**, nên khi nhận thời lượng lẻ kiểu `5.4s` (do `Number((endTime - startTime).toFixed(1))` ở `ListeningStudioWorkspace.tsx:146`), đồng hồ có thể hiển thị `"00:5.4"`.
   - Kéo/bấm lên sóng âm (`onSeek`) hoặc bấm `Forward 5s` chỉ đổi biến `sentencePlaybackTime` trên UI chứ **không tua được audio Web Speech TTS thực tế**; khi gọi fallback `/api/tts` qua [`ttsEngine.ts`](file:///e:/XP%20English%20%20XP%20Voca/shared/utils/ttsEngine.ts) còn ghi nhận **`HTTP 500`** trên localhost nếu Google TTS upstream bị chặn/timeout, đồng thời `DictationPageContent.tsx:388` vẫn prefetch `/api/tts` ngay cả khi đang mở bài **Video YouTube**! Watchdog tại `ttsEngine.ts:340` tính thời gian ước lượng không chia cho tốc độ phát `rate = 0.5x`, dễ ngắt câu giữa chừng khi nghe chậm.
3. **`VideoCinemaFrame` & Lớp phủ Z-Index trên Studio:**
   - Hook `useEffect` khởi tạo YT Player (`VideoCinemaFrame.tsx:291`) thiếu dependencies `volume`, `playbackSpeed`, `currentSentence?.startTime` trong `onReady`.
   - Khi người dùng cuộn cột trái trong Studio (`ListeningStudioWorkspace`), khung video tối của `VideoCinemaFrame` bị **đè chồng lên trên `StudioTopHeader`** (do `VideoCinemaFrame` dùng lớp `z-10/z-20/z-30` bên trong còn `StudioTopHeader` không giữ lớp stacking `relative z-30`).
   - Trên màn hình Đọc hiểu AI (`/comprehension/mov_rom_08`), phần Đọc hiểu biến mất khỏi nút tiêu đề thay vì sáng active, biến `quizLang` (`"en" | "vi"`, `VideoComprehensionStudioView.tsx:142`) không có nút gạt giao diện nào gọi tới (2 biến `currentQuestionText` & `currentExplanation` bị ESLint báo unused), và tất cả thẻ gợi ý ở cột phải bị gán cứng `transcript: []` (dòng 199) làm thẻ nào cũng hiển thị sai là **`10 câu`**!
   - Không đồng nhất mức thưởng XP của Đọc hiểu Video: Modal & Card ngoài Catalog ghi **`+25 XP`** (`VideoComprehensionQuizModal.tsx:142`), màn Completion ghi **`+40 XP`** (`ListeningCompletionScreen.tsx:191`), còn JSON đề mẫu quy định `xpReward: 100`.
   - Nút "Luyện Shadowing AI" trên [`ListeningCompletionScreen.tsx:173`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/ListeningCompletionScreen.tsx#L173) đi vòng qua `/study/shadowing?lessonId=...` thay vì trỏ thẳng nhánh `/audio` hoặc `/video`.

---

#### 🟠 [P1-04] Độ Lệch Skeleton Loading (CLS), Rò Rỉ SSR Hydration & Tài Nguyên Ảnh Bìa
1. **Lệch hình học giữa Skeleton và Giao diện Thật ([`LoadingSkeletons.tsx`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/LoadingSkeletons.tsx)):**
   - `ListeningListingSkeleton` (dòng 114, 158, 202) & `VideoListingSkeleton` (dòng 322) vẫn dựng ảnh bìa `aspect-[16/10]` và nút CTA `rounded-xl`, trong khi giao diện thật (`ListeningListingView.tsx:1101`, `VideoCatalogBrowseView.tsx:663`) đã đổi sang `h-36 sm:h-[120px]` và nút `rounded-full`.
   - `VideoListingSkeleton` (dòng 280–289) vẫn render khối **Hero Spotlight Banner** đã bị xóa bỏ từ lâu ở `VideoCatalogBrowseView.tsx:292` (`"Removed bulky hero banner"`), gây giật sụt bố cục hàng trăm pixel khi vừa tải xong!
   - Kiểm chứng thực tế trên Mobile khi loading `/comprehension/mov_rom_08` cho thấy badge `#1/10` bị **trồng đè lên nút `SkipBack` (`|<`)** ở thanh điều khiển player.
2. **Vi phạm quy chuẩn Hydration trong 3 `<Suspense>` Fallbacks ([`DictationPageContent.tsx:1746-1799`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/DictationPageContent.tsx#L1746-L1799)):**
   - `DictationAudioSuspenseFallback`, `DictationVideoSuspenseFallback` và `DictationSuspenseFallback` đều gọi `window.location.search` trực tiếp bên trong `useState(() => ...)`! Khi SSR render với `?id=...`, Server sinh HTML của **Listing Skeleton** còn Client ở frame 0 sinh **Studio Skeleton** -> nguy cơ lỗi React Hydration Mismatch.
3. **Cờ `hasFullData` sai sự thật & Ảnh bìa Unsplash lệch ngữ cảnh:**
   - `app/api/video-catalog/lessons/route.ts:64` & `VideoCatalogBrowseView.tsx:69` đánh dấu cứng `hasFullData: !l.id.startsWith("mov_")`, gán nhầm toàn bộ 48 bài phim là thiếu dữ liệu dù thực tế chúng có 60–83 câu + 8 quiz đầy đủ.
   - [`lessonImageMapper.ts:115-126`](file:///e:/XP%20English%20%20XP%20Voca/shared/utils/lessonImageMapper.ts#L115-L126) băm `lesson.id` vào 96 ảnh Unsplash bất kỳ mà bỏ qua `lesson.category`/`tags` (trình duyệt ghi nhận `"TOEIC Part 4"` thông báo sân bay lại hiện ảnh màn hình code laptop).

---

### 4.3. Nhóm P2 — Giao Diện Responsive, Hình Học Layout & Rà Soát ESLint

1. **Va chạm Toolbar & Cắt chữ trên Desktop (`1280×800`) và Thiếu Nút trên Mobile (`390×844`):**
   - Audio Catalog (`1280px`): Nút filter `"Đã hoàn thành"` đè ranh giới với ô tìm kiếm inline (`pill x=775..889` vs `search x=872`), bị cắt chữ còn `"Đã hoàn thà"`.
   - Audio Catalog Mobile (`390px`): Người dùng **không có nút nào để mở form "Tạo bài AI"** (`ListeningListingView.tsx:273` dùng `rightDesktopContent` vốn bị [`AppTopHeader.tsx:353`](file:///e:/XP%20English%20%20XP%20Voca/shared/components/layout/AppTopHeader.tsx#L353) ẩn bằng `hidden sm:flex` mà không truyền `rightMobileContent`).
   - Video Catalog (`1280px`): Placeholder tìm kiếm bị cắt (`"Tìm video theo phim, tr"`), 2 nút ở chân thẻ (`Đọc hiểu AI` / `Học Ngay`) bị bẻ xuống 2 dòng; tồn tại `1/81` thẻ `<img>` có `src=""`. Trên Mobile (`390px`), mất thanh tìm kiếm inline và mất hẳn thanh chọn nhanh trình độ **CEFR `A1–C2`** (`hidden sm:flex`).
   - Studio (`1280px` & `390px`): Toast `+5 XP` góc trên phải **che khuất tab `'Gợi ý bài học'`** khiến không click được; nhãn `"Tiến độ"` bên phải rớt xuống dưới `"0/22"`; trên Mobile `390px` bị dư `0.4px` chiều ngang (`390.4px`), thiếu nút chuyển `Dictation/Shadowing` và `Đọc hiểu AI`, cũng không mở được Tab `'Gợi ý bài học'`.
2. **Kết quả ESLint phạm vi Dictation (`npx eslint ...`):**
   - **0 Errors, 70 Warnings** trong phạm vi kiểm toán:
     - `ListeningStudioWorkspace.tsx`: 8 warnings `@typescript-eslint/no-unused-vars`.
     - `InteractiveTranscriptSidebar.tsx`: 7 warnings `@typescript-eslint/no-unused-vars`.
     - `DictationPageContent.tsx`: warnings `react-hooks/set-state-in-effect`, `exhaustive-deps` (dòng 799 thiếu `currentSentence`), biến unused (`fetchAudioLessonDetail`, `pick10RandomLessons`, `completedLessonIdsKey`).
     - `VideoCinemaFrame.tsx`: 3 `react-hooks/exhaustive-deps`, 2 `@next/next/no-img-element`.
     - `StudioMobileTabBar.tsx`: **2 warnings `jsx-a11y/role-supports-aria-props`** (lỗi ARIA thật).

---

## 5. KIỂM TOÁN TUÂN THỦ 20 QUY TẮC UI/UX (`AGENTS.md`) & WCAG 2.2 AA

### 5.1. Bảng Đối Chiếu 20 Quy Tắc UI/UX ([`AGENTS.md`](file:///e:/XP%20English%20%20XP%20Voca/AGENTS.md))

| STT | Quy tắc (`AGENTS.md`) | Audio Catalog | Video Catalog | Studio (Audio & Video) | Trạng thái | Ghi chú kiểm chứng |
| :---: | :--- | :---: | :---: | :---: | :---: | :--- |
| **1** | Skeleton Loading thay spinner | ⚠️ | ⚠️ | ⚠️ | **Cảnh báo** | Có Shimmer Skeleton đầy đủ, nhưng lệch hình học (`aspect-[16/10]` vs `120px`, Banner cũ, `#1/10` đè nút trên Mobile). |
| **2** | Tìm kiếm / Chọn lọc vừa gõ vừa cuộn | ✅ | ✅ | ✅ | **Đạt** | Có ô tìm kiếm + danh sách cuộn mượt; Video có thêm mũi tên trượt danh mục. |
| **3** | Khoảng cách nhóm hợp lý (Spacing) | ✅ | ✅ | ✅ | **Đạt** | Khoảng cách nhãn–input `space-y-1.5`, card–grid `gap-4/5` mạch lạc. |
| **4** | Bộ lọc giá (slider hai đầu) | N/A | N/A | N/A | — | Không có trường lọc khoảng giá. |
| **5** | Nhất quán phong cách cùng nhóm | ✅ | ✅ | ⚠️ | **Cảnh báo** | Header nút Play của Audio dùng Đen/Trắng (`bg-slate-900`) trong khi Video dùng Royal Blue (`bg-[#0059bb]`). |
| **6** | Nhãn ngoài (`label`), không thay bằng placeholder | ⚠️ | ⚠️ | ⚠️ | **Cảnh báo** | Form AI & Import Modal đạt 100%, nhưng `<select>` trong [`SentenceReportModal`](file:///e:/XP%20English%20%20XP%20Voca/features/listening/components/ListeningModals.tsx#L153) thiếu `htmlFor`/`id` liên kết; ô tìm kiếm desktop chỉ dùng `aria-label`. |
| **7** | Nội dung dài có nút mở rộng | ➖ | ➖ | ⚠️ | **Lưu ý** | Tiêu đề card dùng `line-clamp-2` có `title`; câu dài trong Studio Mobile cuộn trong `132px`. |
| **8** | Ưu tiên thông tin (số liệu lớn, màu nhấn) | ✅ | ✅ | ✅ | **Đạt** | `CompletionScreen` 4 Bento Metrics & tiến độ `0/22` rõ nét (`tabular-nums font-mono`). |
| **9** | Khoảng cách lưới đồng đều | ✅ | ✅ | ✅ | **Đạt** | `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5` cân đối. |
| **10** | Bo góc đồng tâm (`outer - padding`) | ✅ | ✅ | ✅ | **Đạt** | Card `rounded-2xl` bọc cover/inner `rounded-xl` (`VideoCinemaFrame`: `20px` -> `12px`). |
| **11** | Input mask hướng dẫn định dạng | ➖ | ⚠️ | ➖ | **Lưu ý** | Ô link YouTube có badge nhận diện live `ID: xxx` rất trực quan; input dictation không dùng mask cố định. |
| **12** | Placeholder chỉ dẫn rõ ràng | ✅ | ⚠️ | ✅ | **Cảnh báo** | Video Search placeholder dài bị cắt chữ ở `1280px` (`"Tìm video theo phim, tr"`). |
| **13** | Nút CTA chính ở dưới / cạnh dưới dễ với | ⚠️ | ✅ | ✅ | **Cảnh báo** | Footer Import Modal đạt; Audio Mobile bị mất CTA `Tạo bài AI` ở vùng đỉnh/đáy. |
| **14** | Chọn 2–3 giá trị không giấu trong dropdown | ✅ | ✅ | ✅ | **Đạt** | Radio/Tab chế độ (`Text` vs `YouTube`, `Dictation` vs `Shadowing`, `US/UK/AU`, 3 tab Import) hiện trực tiếp. |
| **15** | Input dùng khung bao quanh hoàn chỉnh | ✅ | ✅ | ✅ | **Đạt** | Tất cả input/textarea đều có viền đầy đủ (`border border-slate-200/300 rounded-xl`). |
| **16** | Căn chỉnh dữ liệu theo đặc thù | ✅ | ✅ | ✅ | **Đạt** | Thời lượng/số câu dùng `font-mono tabular-nums`, văn bản căn trái chuẩn. |
| **17** | Giảm độ bão hòa ở Dark mode | ✅ | ⚠️ | ⚠️ | **Cảnh báo** | Có `dark:text-sky-400`/`dark:bg-blue-950/60`, nhưng `DictationWorkspace` dùng nền `bg-emerald-500` & `border-amber-500` hơi rực trên nền tối. |
| **18** | Duy nhất 1 nút Primary `#0059bb` nổi bật | ⚠️ | ⚠️ | ✅ | **Cảnh báo** | Trên Audio Catalog ở `1280px`, tab lọc active (`bg-[#0059bb]`) cạnh nút `"Tạo bài AI"` (`bg-[#0059bb]`) tạo 2 khối xanh đậm cạnh nhau; Video có thêm các nút danh mục xanh cùng hàng. |
| **19** | Văn bản nút động từ hành động rõ ràng | ✅ | ✅ | ✅ | **Đạt** | `"Luyện nghe"`, `"Học Ngay"`, `"Kiểm tra đáp án"`, `"Lưu & Luyện tập ngay"`. |
| **20** | Phối màu **60-30-10** & Semantic Accents | ✅ | ✅ | ✅ | **Đạt** | Giữ chuẩn nền `#fffefb`, thương hiệu `#0059bb`, Emerald đúng, Amber gợi ý/XP, Tím `Đọc hiểu AI`, Rose báo lỗi/sai (dùng đúng ngữ cảnh). |

### 5.2. Kiểm Toán Khả Năng Tiếp Cận (WCAG 2.1 / 2.2 AA)

| Tiêu chí WCAG | Mức độ | Vi phạm xác nhận trong mã nguồn | Khuyến nghị sửa |
| :--- | :---: | :--- | :--- |
| **2.1.1 Keyboard & 4.1.2 Name/Role/Value** | **High** | `LessonCardItem` (`ListeningListingView.tsx:1085`), `VideoCardItem` (`VideoCatalogBrowseView.tsx:652`), các thẻ gợi ý (`ListeningCompletionScreen.tsx:258`, `InteractiveTranscriptSidebar.tsx:658`) và từng thẻ câu transcript (`line 432, 519`) đều dùng **`<div onClick>` / `<motion.div onClick>`** không có `role="button"`, `tabIndex={0}` hay `onKeyDown` → người dùng bàn phím (`Tab`/`Enter`) hoàn toàn không mở được bài học hay chọn câu! | Chuyển sang `<Link>` hoặc `<button>` (với thẻ có link con `Đọc hiểu AI` như VideoCard, dùng kỹ thuật stretched link hoặc button độc lập tránh nested interactive elements). |
| **4.1.2 ARIA Roles Tabs** | **Medium** | `StudioMobileTabBar.tsx:42, 70` và `StudyMediaHubTabs.tsx:55, 88` gắn `aria-selected` lên `<button>`/`<Link>` khi cha không có `role="tablist"` và phần tử không có `role="tab"` (**ESLint `jsx-a11y/role-supports-aria-props`**). | Bọc cha `role="tablist"` và gán `role="tab"` chuẩn WAI-ARIA hoặc dùng `aria-current="page"` cho `<Link>`. |
| **1.3.1 Form Labels** | **Medium** | `<select>` trong `SentenceReportModal` (`ListeningModals.tsx:153`) chưa gắn `id` khớp với `<label htmlFor>`. Nút đóng modal (`ListeningModals.tsx:47`, `VideoRequestModal.tsx:182`) thiếu `aria-label`. | Thêm `htmlFor`/`id` và `aria-label="Đóng"`. |
| **2.3.3 Reduced Motion** | **Medium** | `StudioWaveformCard.tsx:321-348` chạy 95 animation `scaleY` vô hạn và các chuyển cảnh `motion.*` chưa lắng nghe `useReducedMotion()` / `motion-reduce:`. | Kiểm tra `useReducedMotion()` để dừng hiệu ứng nhấp nhô 95 cột khi người dùng bật Reduce Motion. |
| **1.4.3 Contrast (Dark/Light)** | **Low** | Các dấu chấm ẩn trong `InteractiveTranscriptSidebar.tsx:414, 593` dùng `text-slate-300 dark:text-slate-600` (mang tính trang trí ẩn chữ, chấp nhận được nếu có `aria-hidden="true"`). Tuy nhiên chữ thông báo trên hộp video bị lỗi nhúng khi trình duyệt offline không đọc được rõ tương phản trong nền đen ban đầu. | Gắn `aria-hidden="true"` cho dãy chấm ẩn; giữ fallback card lỗi có nền `bg-slate-950/90` luôn hiển thị độc lập không phụ thuộc YT iframe load. |

---

## 6. KIỂM TOÁN ĐỘ TIN CẬY KIỂM THỬ (28 VITEST SUITES / 471 TESTS)

Khi chạy lệnh kiểm thử thực tế trên toàn bộ 28 tệp test liên quan đến Dictation/Listening/Video (`npx vitest run`), kết quả ghi nhận **28/28 tệp pass, 471/471 test pass** (`38.95s`). Tuy nhiên, phân tích sâu mã nguồn cho thấy tồn tại hiện tượng **"Ảo tưởng an toàn" (False Confidence)**:

| Nhóm Test Suites | Số lượng | Đánh giá độ tin cậy thực chất | Lỗ hổng lớn bị bỏ lọt |
| :--- | :---: | :--- | :--- |
| **UI Component & DOM Mounting Tests** | **0 / 28 files** | **0% độ phủ DOM.** Quét toàn bộ 28 tệp bằng `Select-String "@testing-library\|render("` trả về **0 kết quả**. | Không bắt được bất kỳ lỗi UI nào: vỡ responsive mobile, nút `Tạo bài AI` biến mất trên mobile, `hasFullData` sai, va chạm pill `"Đã hoàn thành"`, Toast che tab, `<div onClick>` mất keyboard nav. |
| **API Handler Integration Tests** (`video_catalog_phase1.test.ts` — 41 tests) | **1 file chính** | **Tốt trên nhánh đọc Video Catalog**, chạy trực tiếp Next Route Handlers với DB thật. | Chỉ test riêng lẻ `?category=` và `?search=` mà **không test kết hợp `?category=...&search=...`** nên bỏ lọt lỗi ghi đè `where.OR`; **0 test** gọi `POST /api/listening/progress`, `GET/POST /api/listening/lessons`, `POST /api/listening/notes` (nên bỏ lọt cả P0 Bookmark xóa `completedSentences` lẫn P0 Prisma `NOT: [...]` & lỗ hổng IDOR `?userId=`). |
| **Zustand Store SWR Tests** (`audio_dictation_cache_swr`, `video_catalog_cache_swr`, `shadowing_video_cache_swr`) | **3 files** | **Trung bình khá** đối với thao tác cơ bản trên Store. | Chưa test kịch bản chuyển đổi giữa `fetchAudioLessons({ mode: "audio" })` và `fetchAudioLessons({ mode: "video" })` liên tiếp để phát hiện đụng độ khóa cache. |
| **Helper-Inline Simulation Tests** (`dictation_audio_video_isolation`, `listening_db_sync`, `dictation_hints_and_input_deep`, `dictation_lesson51_re_render_stability`, `myvideo_realtime_playback_sync`, v.v.) | **20+ files** | **False Confidence (Rủi ro cao).** Tự định nghĩa lại hàm cục bộ ngay trong file test (như `calculateDictationTargetRoute`, `hintFirstLetter`, `RealtimeSubtitleEngine`) rồi tự assert trên hàm giả lập đó, thay vì gọi component/module thật. | Dù [`dictation_audio_video_isolation.test.ts`](file:///e:/XP%20English%20%20XP%20Voca/__tests__/dictation_audio_video_isolation.test.ts) pass 10/10 tests, thực tế trên app thật `vid_oxford_food_cooking` vẫn lọt vào `/study/dictation/audio`, và `StudioTopHeader` vẫn link Video sang `/audio`! |

---

## 7. KIỂM CHỨNG THỰC ĐỊA TRÊN TRÌNH DUYỆT (`http://localhost:3000`)

Quá trình thanh tra tự động trên trình duyệt thực tế (`http://localhost:3000`, tài khoản khách/local fallback không đăng nhập, cả `1280×800` Desktop lẫn `390×844` Mobile) đã xác nhận các bằng chứng trực tiếp sau (lưu ý: trong môi trường sandbox trình duyệt, script ngoài `https://www.youtube.com/iframe_api` và 2 ảnh Unsplash ngoài vùng nhìn gặp `status: 0`, cần phân biệt tách biệt với lỗi nội tại của app):

| Bề mặt kiểm chứng | Hiện trạng thực tế ghi nhận | Lỗi Network / Console nội bộ app | Khuyết tật giao diện & Luồng ghi nhận trực tiếp |
| :--- | :--- | :--- | :--- |
| **`/study/dictation/audio`** (Catalog Audio) | Render `200 OK`, `0` console error, Mobile không tràn ngang (`384.8px`). | 0 lỗi API nội bộ. | **1.** Desktop `1280px`: Pill `"Đã hoàn thành"` cắt lẹm `"Đã hoàn thà"` ngay mép ô tìm kiếm.<br>**2.** Card `"TOEIC Part 4"` sân bay hiển thị ảnh code trên laptop.<br>**3.** Footers thẻ rớt 2 dòng.<br>**4.** Mobile `390px`: **Mất hẳn nút `"Tạo bài AI"`**. |
| **`/study/dictation/audio?id=...`** (Audio Studio: `vid_oxford_food_cooking` & `id=21`) | Gõ từ + Space chấm đúng và tăng tiến độ (`1/14 - 7%`, `1/12 - 8%`), nút `Xem chữ đầu` & `Phiên âm IPA` hoạt động đúng logic. | `GET /api/listening/lessons/...` 2x **`ERR_ABORTED`** lúc hydrate.<br>`GET /api/tts` → **`HTTP 500`**.<br>`POST /api/listening/progress` (khi bấm `Lưu câu`) → **`HTTP 401`**. | **1.** Bài thuộc trang Audio nhưng mở ra **Video YouTube** (`vid_oxford_food_cooking` lẫn `id=21`).<br>**2.** Tab **`'Gợi ý bài học'`** hiện trống rỗng.<br>**3.** Toast `+5 XP` **che đè lên tab `'Gợi ý bài học'`**. <br>**4.** Khung video tối **đè lên `StudioTopHeader`** khi cuộn.<br>**5.** Mobile: Tràn ngang `0.4px` (`390.4px`), mất switch chế độ & tab Gợi ý. |
| **`/study/dictation/video`** (Catalog Video) | Render `200 OK`, `0` lỗi API; test lọc kết hợp Danh mục `"Phim Lãng Mạn"` + Search `"Notting"` / `"Forrest"` khớp trên dữ liệu mock. | 0 lỗi API nội bộ. | **1.** `1/81` thẻ `<img>` trong `<main>` có **`src=""` rỗng**.<br>**2.** Placeholder search bị cắt (`"Tìm video theo phim, tr"`).<br>**3.** Mobile mất thanh tìm kiếm inline & toàn bộ chip CEFR `A1–C2`; tiêu đề hàng cắt chữ. |
| **`/study/dictation/video?id=mov_rom_08`** & **`/comprehension/mov_rom_08`** | Thanh điều khiển player, progress bar, bảng câu hỏi A–D & công tắc `Dịch Anh - Việt` hoạt động mượt. | `GET /api/listening/lessons/mov_rom_08?userId=local_user` **`ERR_ABORTED`**; `quiz` & `lessons` **`ERR_ABORTED`** lúc mount đầu; `(youtube iframe_api status: 0 trong sandbox)`. | **1.** Cả nút **`Dictation` và `Shadowing` trên Header đều trỏ sai về `/audio?id=mov_rom_08`**.<br>**2.** Tab `'Gợi ý bài học'` trong Video Studio trả về **rỗng**.<br>**3.** Nút `Check Answer` bị đẩy xuống dưới fold `800px` tại `/comprehension`.<br>**4.** Mobile skeleton lúc tải `/comprehension`: badge **`#1/10` đè lên nút `SkipBack` (`|<`)**. |

---

## 8. CODE BLUEPRINTS ĐỀ XUẤT KHẮC PHỤC TRỌNG TÂM & LỘ TRÌNH HÀNH ĐỘNG

### Blueprint 1 (P0): Vá lỗi Bookmark xóa sạch `completedSentences` & Chặn `"local_user"` gọi API cần Auth
**Tại `app/api/listening/progress/route.ts`:** Chỉ cập nhật các trường được client gửi tường minh trong `body` thay vì gán giá trị mặc định ghi đè DB:
```ts
const updatePayload: Prisma.ListeningProgressUpdateInput = {
  timeSpent: updatedTime,
  lastPracticedAt: new Date(),
};
if (body.status !== undefined) updatePayload.status = status;
if (body.completedSentences !== undefined) updatePayload.completedSentences = completedSentences;
if (body.bookmarkedSentences !== undefined) updatePayload.bookmarkedSentences = bookmarkedSentences;
if (body.inlineAiScores !== undefined) updatePayload.inlineAiScores = inlineAiScores;
```
**Tại `DictationPageContent.tsx`:** Hợp nhất hàm `isAuthenticatedUserId(id)` (`Boolean(id && !id.startsWith("guest") && id !== "local_user")`) để `"local_user"` không bắn request gây `HTTP 401`, và gửi kèm trạng thái hiện tại hoặc chỉ `bookmarkedSentences` sau khi API đã hỗ trợ partial update.

### Blueprint 2 (P0): Sửa truy vấn Prisma `NOT` trên `/api/listening/lessons` & `where.OR` trên `/api/video-catalog/lessons`
```ts
// app/api/listening/lessons/route.ts (Sửa lỗi NOT: [...] làm lọt Video sang Audio)
if (mode === "audio") {
  whereClause.AND = [
    ...(whereClause.AND || []),
    { NOT: { id: { startsWith: "vid_" } } },
    { NOT: { id: { startsWith: "yt_" } } },
    { NOT: { id: { startsWith: "video_" } } },
    { NOT: { audioUrl: { contains: "youtube.com" } } },
    { NOT: { audioUrl: { contains: "youtu.be" } } },
  ];
}

// app/api/video-catalog/lessons/route.ts (Sửa lỗi search ghi đè category)
const andConditions: any[] = [];
if (category && category !== "all") {
  andConditions.push({ OR: [{ categoryId: category }, { category: { slug: category } }] });
}
if (search && search.trim()) {
  const q = search.trim();
  andConditions.push({
    OR: [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ],
  });
}
if (andConditions.length > 0) where.AND = andConditions;
```

### Blueprint 3 (P0): Khóa `GET/POST /api/listening/lessons` chống IDOR & Tách Cache Audio vs Video
1. Trong `GET /api/listening/lessons`: Bỏ dòng đọc `searchParams.get("userId")` — chỉ dùng `const userId = await getAuthenticatedUserId(request);`. Trong `POST`, trả `401 Unauthorized` nếu `!userId`.
2. Trong `stores/audioCatalogStore.ts`: Tách cache theo key `mode` (`catalogByMode: Record<"audio" | "video" | "all", ...>`) hoặc trong `ListeningStudioWorkspace.tsx`, khi `isVideoLesson === true`, lấy danh sách gợi ý từ `useVideoCatalogStore` thay vì lọc `!isVideo`!
3. Trong `DictationPageContent.tsx`: Điều hướng URL bằng `lesson.id` chuẩn (`?id=${canonical || lessonId}`) thay vì `?id=${lessonIdx + 1}` phụ thuộc thứ tự mảng.

### Blueprint 4 (P1): Sửa `StudioTopHeader` chuyển chế độ chuẩn Audio/Video & Kết nối Backend thật cho Reset / Report / Vote
- Truyền trực tiếp prop `isVideo?: boolean` (hoặc tra cứu thêm `MOCK_VIDEO_LESSONS` / `resolveLessonMedia`) vào `StudioTopHeader` thay vì chỉ kiểm tra tiền tố `vid_/yt_/video_` → khắc phục 100% lỗi nút `Shadowing` trỏ về `/audio` ở toàn bộ 48 bài `mov_*` và UUID DB.
- Nối `handleResetProgress` với `DELETE /api/listening/progress?lessonId=...` + xóa `localStorage` cache tương ứng; nối `handleSubmitReport` vào API lưu góp ý (hoặc ẩn cam kết xử lý 24h nếu chưa có bảng DB); bổ sung cột/logic tăng `votesCount` trong `/api/video-catalog/request-lesson` (hoặc ẩn số vote `NaN`).
- Trong `DictationWorkspace.tsx`: Khóa XP chỉ cộng thưởng hoàn thành khi tỷ lệ tự gõ `matchedCount / totalCount >= 0.5` (ngăn farm XP bằng nút `Hiện tất cả`), dọn bỏ từ tiếng Trung/Tây Ban Nha khỏi `EQUIVALENCE_MAP` và xóa entry `"were": ["we", "are"]`.

### Blueprint 5 (P1/P2): Đồng bộ Skeleton 1:1, Z-Index Header, Keyboard Accessibility & Test DOM Thật
- Đồng bộ `LoadingSkeletons.tsx` khớp `h-36 sm:h-[120px]`, `rounded-full` nút CTA, xóa Spotlight Banner cũ khỏi `VideoListingSkeleton`, và sửa `SuspenseFallback` khởi tạo mặc định không đọc `window.location.search` trong `useState()`.
- Bổ sung `relative z-30` cho `StudioTopHeader`, đẩy Toast không che tab Sidebar, thêm `rightMobileContent` nút `"Tạo bài"` cho Mobile Audio Catalog, và thay `<div onClick>` trên thẻ bài học/câu thành phần tử có thể điều hướng bằng bàn phím (`<Link>` / `<button>`).
- Thêm bộ test React Testing Library + API integration test kiểm tra kết hợp `category + search`, `POST/DELETE /api/listening/progress`, và chống IDOR `?userId=`.

---

### Lộ Trình Khắc Phục Đề Xuất Theo 3 Giai Đoạn

| Giai đoạn | Ưu tiên | Hạng mục triển khai | Tác động kỳ vọng |
| :--- | :---: | :--- | :--- |
| **Phase 1: Hotfix Khẩn Cấp** | **P0** | Sửa `progress/route.ts` (chỉ update field gửi lên), chặn `local_user` gọi POST/detail dư thừa, sửa Prisma `NOT` & `where.OR` -> `where.AND`, khóa IDOR `GET/POST /api/listening/lessons`, tách cache `audioCatalogStore` & gợi ý Video trong Studio. | Triệt tiêu 100% nguy cơ mất tiến độ, rò dữ liệu đa người dùng và lẫn Video/Audio; nâng điểm Logic/Security lên > 85/100. |
| **Phase 2: Chuẩn Hóa Nghiệp Vụ & Media** | **P1** | Sửa `StudioTopHeader` `isVideo` cho `mov_*`/UUID, nối API `DELETE progress` & báo cáo lỗi, xử lý `votesCount` ở RequestModal, vá farm XP `Alt+A`, dọn `EQUIVALENCE_MAP`, sửa `formatTime` `Math.floor`, chặn prefetch TTS cho Video, đồng bộ ảnh bìa theo category. | Trải nghiệm Audio Studio, Video Studio & Đọc hiểu AI liền mạch, thống nhất điểm XP và loại bỏ hoàn toàn dead controls. |
| **Phase 3: UI Polish, WCAG & Tests** | **P2** | Sửa đụng độ pill `"Đã hoàn thành"` ở `1280px`, bổ sung CTA tạo bài & CEFR mobile, đồng bộ 1:1 `LoadingSkeletons.tsx`, thêm `z-30` Header, bọc `useReducedMotion` cho 95 cột waveform, sửa `<div onClick>` & `aria-selected` + viết test RTL + API integration thật. | Đạt `0px CLS`, tuân thủ trọn vẹn 20 Rules + WCAG AA, đẩy điểm sức khỏe tổng hợp lên **>= 90/100**. |
