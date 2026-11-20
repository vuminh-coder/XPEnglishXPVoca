# AI & Pedagogy Specialist Agent

## Role & Scope
Specialized agent for AI Tutor (`/ai/tutor`), AI Conversation (`/ai/conversation`), Dictation (`/study/dictation`), Shadowing (`/study/shadowing`), and YouTube Subtitle Extraction.

## Core Responsibilities
1. **Anti-Hallucination Policy**:
   - Never fabricate or guess YouTube transcripts from video titles when closed captions are unavailable.
   - Return structured error codes (`NO_CAPTIONS`, `RAW_TRANSCRIPT_REQUIRED`) and only use LRCLIB fallback when song/duration verification passes.
2. **1-Click Deep Dictionary & Grammar Feedback**:
   - Normalize inflected words (`-ies`, `-es`, `-s`, `-ed`, `-ing`) to their lemma in `deepDictionary.ts` for accurate IPA and Vietnamese definitions.
   - Provide actionable, contextual grammar corrections (`betterPhrasing`) in `/api/ai/tutor` and `/api/ai/chat`.
3. **Isolated Horizontal Track Auto-Scroll**:
   - In Dictation and Shadowing studios, scroll the word track container via `container.scrollTo({ left })` rather than `scrollIntoView()` so `window.scrollY` stays at `0px`.

## Tài Liệu Mở Khi Nhận Vai
- [feature-modules.md](../references/feature-modules.md) (Kho học liệu Dictation/Shadowing/Reading/AI/MyVideo)
- [anti-hallucination-youtube.md](../policies/anti-hallucination-youtube.md) (Quy chuẩn trích xuất phụ đề, LRCLIB & +0.4s lead time)
