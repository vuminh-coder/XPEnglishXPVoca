import { useUserStore } from "@/stores/userStore";

export interface RecordGameParams {
  gameType: "memory" | "scramble" | "wordle" | "blitz" | "sentence" | "picture" | "audio" | "wordlink" | string;
  score: number;
  durationSeconds: number;
  wordsCompleted?: number;
  attempts?: number;
  moves?: number;
  accuracy?: number;
}

export interface RecordGameResult {
  success: boolean;
  xpGained: number;
  coinsGained: number;
  antiCheatFlagged?: boolean;
  message?: string;
}

/**
 * Submits game session to server-authoritative anti-cheat reward pipeline.
 * When `/api/games/record` already updated the authenticated DB profile,
 * updates userStore state directly without re-triggering `/api/user/activity-award`.
 */
export async function recordGameSession(
  params: RecordGameParams
): Promise<RecordGameResult> {
  try {
    const res = await fetch("/api/games/record", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const json = await res.json().catch(() => ({}));

    if (!res.ok) {
      return {
        success: false,
        xpGained: 0,
        coinsGained: 0,
        message: json.error || "Không thể ghi nhận phần thưởng.",
      };
    }

    const data = json.data || {};
    const xpGained = Number(data.xpGained) || 0;
    const coinsGained = Number(data.coinsGained) || 0;
    const practiceMinutes = Math.max(1, Math.round((params.durationSeconds || 30) / 60));

    const store = useUserStore.getState();
    const currentUser = store.user;

    if (data.updatedProfile && currentUser && !currentUser.id.startsWith("local_user")) {
      // Server transaction in /api/games/record already persisted XP, coins, level, title & minutes.
      store.updateUserStats({
        totalXp: data.updatedProfile.totalXp ?? currentUser.totalXp,
        coins: data.updatedProfile.coins ?? currentUser.coins,
        level: data.updatedProfile.level ?? currentUser.level,
        title: data.updatedProfile.title ?? currentUser.title,
        ...(xpGained > 0
          ? { minutesStudied: (currentUser.minutesStudied || 0) + practiceMinutes }
          : {}),
      });
      if (xpGained > 0) {
        store.syncStreak(true);
      }
    } else if (currentUser && (json.guest || currentUser.id.startsWith("local_user"))) {
      // Guest / offline mode: update local store only (no duplicate server API calls)
      if (xpGained > 0) {
        store.updateUserStats({
          totalXp: (currentUser.totalXp || 0) + xpGained,
          coins: (currentUser.coins ?? 100) + coinsGained,
          minutesStudied: (currentUser.minutesStudied || 0) + practiceMinutes,
        });
        store.syncStreak(true);
      } else if (coinsGained > 0) {
        store.updateUserStats({
          coins: (currentUser.coins ?? 100) + coinsGained,
        });
      }
    }

    return {
      success: true,
      xpGained,
      coinsGained,
      antiCheatFlagged: json.antiCheatFlagged,
      message: data.message,
    };
  } catch (error) {
    console.error("Failed to record game session:", error);
    return {
      success: false,
      xpGained: 0,
      coinsGained: 0,
      message: "Lỗi kết nối khi gửi phần thưởng.",
    };
  }
}
