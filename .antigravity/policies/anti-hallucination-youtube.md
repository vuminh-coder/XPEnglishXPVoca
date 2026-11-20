# Policy: YouTube Subtitle Extraction & Anti-Hallucination

> **`[khi sắp ghi file / sửa YouTube & AI captions]`** — Tiêu chuẩn trích xuất phụ đề đa tầng & chống bịa nội dung trích từ `README.md`.

---

## 1. Zero-Hallucination Mandate
- **Tuyệt đối không tự bịa hội thoại** từ tiêu đề video khi video YouTube không có phụ đề Closed Captions (CC).
- Khi thiếu phụ đề CC:
  - `/api/youtube/captions` trả mã `404` kèm mã lý do chính xác (`NO_CAPTIONS`, `BOT_BLOCKED`, `AGE_OR_LOGIN_REQUIRED`, `PRIVATE_OR_UNAVAILABLE`).
  - `/api/youtube/ai-transcribe` trả mã `422 RAW_TRANSCRIPT_REQUIRED` nếu không có transcript thật.
  - Trên UI (`VideoYouTubeImportModal.tsx` & `YouTubeImportDeck.tsx`), điều hướng người học sang 2 luồng dự phòng hợp pháp: **Nhập `.SRT` / `.VTT`** hoặc **Dán Transcript thật**.

---

## 2. Extraction Clients & Proxy Chain (`youtubeTrackExtractor.ts`)
- Chuẩn hóa ID video 11 ký tự hỗ trợ mọi định dạng URL (`watch?v=`, `youtu.be/`, `shorts/`, `live/`, `embed/`, `m.youtube.com`, `music.youtube.com` qua `videoUrlHelper.ts`).
- Khám phá track song song qua các Innertube client (`IOS`, `WEB_EMBEDDED_PLAYER`, `TVHTML5_SIMPLY_EMBEDDED_PLAYER`, `ANDROID`) + Watch/Embed HTML (`CONSENT=...; SOCS=CAI`, `extractBalancedJsonAt`) + worker tùy chọn `YOUTUBE_CAPTION_WORKER_URL`.
- **Multi-Tier Proxy Chain:** `Direct -> AllOrigins -> CodeTabs -> CorsProxy.io` kết hợp timeout `5000ms–6000ms` và circuit-breaker cho HTTP `429`/`403`.
- **BCP-47 & Script Filtering:** Hỗ trợ `en`, `en-US`, `en-GB`, `vi`..., lọc track không phải tiếng Anh Latin (`isPredominantlyLatinEnglish`).

---

## 3. LRCLIB Fallback Guardrails
Fallback lời bài hát qua LRCLIB (`lrclibLyricsService.ts`) chỉ được kích hoạt khi đồng thời thỏa 3 điều kiện:
1. Video thực sự khả dụng nhưng thiếu CC (`NO_CAPTIONS`).
2. Tiêu đề không mang từ khóa phi âm nhạc (`NON_MUSIC_TITLE_RE`).
3. Vượt qua kiểm định khớp tên bài hát và độ lệch thời lượng (`isSafeLrclibCandidate`).

---

## 4. Normalization & Real-Time Audio Sync (`subtitleNormalizer.ts`, `/myvideo`)
- Quy đổi chính xác mili-giây TTML/srv3 `<p t="..." d="...">` (giữ nguyên cue ngắn `< 500ms`), đọc hỗn hợp `<text>` & `<p>`, bảo toàn phụ đề đã có dấu câu.
- Khử trùng lặp rolling ASR (EN/VI), bỏ credit dịch giả (`STANDALONE_CREDIT_REGEX`), tách câu bảo vệ viết tắt (`Mr.`, `Dr.`, `U.S.`), ghép dòng `allowDelayedTinyTail`, hiệu chỉnh độ lệch timeline TED (`calibrateShiftedVnTimeline`).
- Lớp Tier-2 `refineUnpunctuatedAsrSubtitles` chỉ chạy khi dấu câu `< 25%` và tự **rollback tức thì** nếu sai lệch dù chỉ 1 từ alphanumeric.
- **Audio Anticipation & Seek Sync:** Đón đầu âm thanh **`+0.400s`** (`SUBTITLE_AUDIO_ANTICIPATION_LEAD_SEC`), `0.0s` Zero-Time Deadlock elimination, Linger Window `200ms`, monotonic self-clock `performance.now()`, và Seek Lock `800ms` chống dội ngược tua.
