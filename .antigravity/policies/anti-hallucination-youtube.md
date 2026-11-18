# Policy: YouTube Subtitle Extraction & Anti-Hallucination

## 1. Zero-Hallucination Mandate
- **Tuyệt đối không tự bịa hội thoại** từ tiêu đề video khi video YouTube không có phụ đề Closed Captions (CC).
- Khi thiếu phụ đề CC:
  - `/api/youtube/captions` trả mã `404` kèm phân loại lỗi chính xác (`NO_CAPTIONS`, `BOT_BLOCKED`, `AGE_OR_LOGIN_REQUIRED`, `PRIVATE_OR_UNAVAILABLE`).
  - `/api/youtube/ai-transcribe` trả mã `422 RAW_TRANSCRIPT_REQUIRED` nếu không có transcript thật.

## 2. LRCLIB Fallback Guardrails
- Fallback lời bài hát qua LRCLIB (`lrclibLyricsService.ts`) chỉ được phép kích hoạt khi:
  1. Video thực sự khả dụng nhưng thiếu CC (`NO_CAPTIONS`).
  2. Tiêu đề không thuộc nhóm phi âm nhạc (`NON_MUSIC_TITLE_RE`).
  3. Vượt qua kiểm định khớp tên bài hát và độ lệch thời lượng (`isSafeLrclibCandidate`).

## 3. ASR Normalization & Tier-2 Punctuation Refinement
- Khử trùng lặp rolling ASR, loại bỏ credit dịch giả (`STANDALONE_CREDIT_REGEX`), và bảo vệ từ viết tắt (`Mr.`, `Dr.`, `U.S.`) khi tách câu.
- Lớp Tier-2 `refineUnpunctuatedAsrSubtitles` tự động rollback tức thì nếu làm sai lệch dù chỉ 1 từ alphanumeric so với bản gốc.
