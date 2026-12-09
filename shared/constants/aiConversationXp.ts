/**
 * Single source of truth for AI Conversation XP rules, daily/session limits,
 * minimum genuine practice thresholds, and UI copy derived directly from those numbers.
 * Kept free of server-only imports so API routes, evaluators, and React components stay 100% aligned.
 */
export const MAX_DAILY_AI_SESSION_XP = 240;
export const MAX_AI_CONVERSATION_SESSION_XP = 45;
export const AI_CONVERSATION_MIN_GENUINE_TURNS = 1;
export const AI_CONVERSATION_MIN_SECONDS = 15;

export const AI_CONVERSATION_XP_BY_GRADE = {
  S: 45,
  A: 35,
  B: 25,
  C: 15,
} as const;

export const AI_CONVERSATION_PRE_START_XP_NOTICE =
  "XP được tính khi bạn kết thúc phiên";

export const AI_CONVERSATION_DAILY_QUOTA_TOAST_TITLE =
  "Đã đạt giới hạn XP AI hôm nay";

export const AI_CONVERSATION_DAILY_QUOTA_TOAST_MESSAGE =
  `Bạn đã đạt mức tối đa ${MAX_DAILY_AI_SESSION_XP} XP/ngày từ các phiên hội thoại AI.`;

export const AI_CONVERSATION_SERVER_QUOTA_MESSAGE =
  `Bạn đã đạt giới hạn ${MAX_DAILY_AI_SESSION_XP} XP/ngày từ các phiên AI.`;

export const AI_CONVERSATION_INSUFFICIENT_XP_MESSAGE =
  `0 XP. Phiên cần ít nhất ${AI_CONVERSATION_MIN_GENUINE_TURNS} câu tiếng Anh có nghĩa và ${AI_CONVERSATION_MIN_SECONDS} giây để nhận XP.`;
