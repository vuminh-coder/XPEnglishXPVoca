import { create } from "zustand";
import { registerSessionStoreHooks } from "./sessionStoreRegistry";
import {
  readSessionSwr,
  removeSessionSwr,
  trimSessionSwrMap,
  writeSessionSwr,
} from "@/shared/lib/sessionSwr";
import {
  clearUserStudyRoomLocalStorageKeys,
  isAuthenticatedStorageUser,
  resolveActiveStorageUserId,
} from "@/shared/utils/storageKeys";

export const STUDY_ROOMS_CACHE_VERSION = "v1";
export const STUDY_ROOMS_STALE_TIME_MS = 5 * 60 * 1000;
export const STUDY_ROOMS_SESSION_KEY = "xp_swr_study_rooms_v1";
const MAX_ROOM_SESSION_USERS = 6;

export class RoomsHttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "RoomsHttpError";
    this.status = status;
  }
}

export interface CachedStudyRoomsEntry {
  data: StudyRoom[];
  timestamp: number;
  userId: string;
  version: string;
}

export interface StudyRoomsCacheSnapshot {
  rooms: StudyRoom[];
  timestamp: number;
  isFresh: boolean;
  isStale: boolean;
}

export function buildStudyRoomsSwrKey(userId?: string | null): string {
  const scope = isAuthenticatedStorageUser(userId) ? userId : "guest";
  return `${STUDY_ROOMS_CACHE_VERSION}__${scope}__rooms`;
}

function isRoomCacheFresh(timestamp: number): boolean {
  return timestamp > 0 && Date.now() - timestamp < STUDY_ROOMS_STALE_TIME_MS;
}

function sanitizeStudyRoomForCache(raw: unknown): StudyRoom | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const id = typeof r.id === "string" ? r.id.trim() : "";
  const name = typeof r.name === "string" ? r.name : "";
  if (!id || !name) return null;

  const creatorRaw =
    r.creator && typeof r.creator === "object" && !Array.isArray(r.creator)
      ? (r.creator as Record<string, unknown>)
      : null;

  const membersRaw = Array.isArray(r.members) ? r.members : [];
  const members: StudyRoomMember[] = [];
  for (const m of membersRaw.slice(0, 24)) {
    if (!m || typeof m !== "object" || Array.isArray(m)) continue;
    const mObj = m as Record<string, unknown>;
    const uRaw =
      mObj.user && typeof mObj.user === "object" && !Array.isArray(mObj.user)
        ? (mObj.user as Record<string, unknown>)
        : null;
    if (!uRaw) continue;
    const uid = typeof uRaw.id === "string" ? uRaw.id : "";
    if (!uid) continue;
    members.push({
      ...(typeof mObj.id === "string" ? { id: mObj.id } : {}),
      ...(typeof mObj.userId === "string" ? { userId: mObj.userId } : {}),
      status:
        mObj.status === "FOCUSING" || mObj.status === "RESTING" || mObj.status === "OFFLINE"
          ? mObj.status
          : "FOCUSING",
      user: {
        id: uid,
        fullName: typeof uRaw.fullName === "string" ? uRaw.fullName : null,
        username: typeof uRaw.username === "string" ? uRaw.username : null,
        avatarEmoji: typeof uRaw.avatarEmoji === "string" ? uRaw.avatarEmoji : null,
        title: typeof uRaw.title === "string" ? uRaw.title : "Học viên",
        totalXp: Math.max(0, Number(uRaw.totalXp) || 0),
      },
    });
  }

  const countRaw =
    r._count && typeof r._count === "object" && !Array.isArray(r._count)
      ? (r._count as Record<string, unknown>)
      : null;

  const legacyExtras: Record<string, unknown> = {};
  if (typeof r.creatorId === "string") legacyExtras.creatorId = r.creatorId;
  if (typeof r.creatorName === "string") legacyExtras.creatorName = r.creatorName;
  if (typeof r.creatorAvatar === "string") legacyExtras.creatorAvatar = r.creatorAvatar;
  if (typeof r.memberCount === "number") legacyExtras.memberCount = r.memberCount;

  const sanitized: StudyRoom = {
    id,
    name,
    description: typeof r.description === "string" ? r.description : "",
    category: typeof r.category === "string" && r.category ? r.category : "TOEIC",
    ...(typeof r.accentColor === "string" ? { accentColor: r.accentColor } : {}),
    maxMembers: Math.max(1, Number(r.maxMembers) || 20),
    isPrivate: Boolean(r.isPrivate),
    createdAt: typeof r.createdAt === "string" ? r.createdAt : new Date().toISOString(),
    creator: creatorRaw
      ? {
          fullName: typeof creatorRaw.fullName === "string" ? creatorRaw.fullName : null,
          username: typeof creatorRaw.username === "string" ? creatorRaw.username : null,
          avatarEmoji: typeof creatorRaw.avatarEmoji === "string" ? creatorRaw.avatarEmoji : null,
        }
      : {
          fullName: typeof r.creatorName === "string" ? r.creatorName : null,
          username: null,
          avatarEmoji: typeof r.creatorAvatar === "string" ? r.creatorAvatar : null,
        },
    members,
    ...(countRaw
      ? { _count: { members: Math.max(0, Number(countRaw.members) || 0) } }
      : typeof r.memberCount === "number"
      ? { _count: { members: Math.max(0, r.memberCount) } }
      : {}),
    ...legacyExtras,
  };

  return sanitized;
}

function sanitizeStudyRoomList(raw: unknown): StudyRoom[] {
  if (!Array.isArray(raw)) return [];
  const clean: StudyRoom[] = [];
  for (const item of raw) {
    const parsed = sanitizeStudyRoomForCache(item);
    if (parsed) clean.push(parsed);
  }
  return clean;
}

function sanitizeStudyRoomsSessionMap(
  raw: Record<string, CachedStudyRoomsEntry> | null
): Record<string, CachedStudyRoomsEntry> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const clean: Record<string, CachedStudyRoomsEntry> = {};
  for (const [k, entry] of Object.entries(raw)) {
    if (!entry || typeof entry !== "object") continue;
    if (entry.version !== STUDY_ROOMS_CACHE_VERSION) continue;
    if (typeof entry.userId !== "string" || !isAuthenticatedStorageUser(entry.userId)) continue;
    const expectedKey = buildStudyRoomsSwrKey(entry.userId);
    if (k !== expectedKey) continue;
    clean[expectedKey] = {
      data: sanitizeStudyRoomList(entry.data),
      timestamp: Number(entry.timestamp) || 0,
      userId: entry.userId,
      version: STUDY_ROOMS_CACHE_VERSION,
    };
  }
  return trimSessionSwrMap(clean, MAX_ROOM_SESSION_USERS);
}

let activeRoomsEpoch = 0;
let didHydrateRoomsSession = false;
const activeRoomsControllers = new Set<AbortController>();

function abortAllRoomsRequests(): void {
  for (const ctrl of Array.from(activeRoomsControllers)) {
    try {
      ctrl.abort();
    } catch {}
    activeRoomsControllers.delete(ctrl);
  }
}

function createRoomsAbortError(): Error {
  if (typeof DOMException !== "undefined") {
    return new DOMException("The operation was aborted.", "AbortError");
  }
  const err = new Error("The operation was aborted.");
  err.name = "AbortError";
  return err;
}

function registerRoomsController(externalSignal?: AbortSignal): {
  signal: AbortSignal;
  cleanup: () => void;
} {
  const controller = new AbortController();
  activeRoomsControllers.add(controller);

  const onExternalAbort = () => {
    try {
      controller.abort();
    } catch {}
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      activeRoomsControllers.delete(controller);
      if (externalSignal) {
        externalSignal.removeEventListener("abort", onExternalAbort);
      }
    },
  };
}

export interface StudyRoomMember {
  id?: string;
  userId?: string;
  status: "FOCUSING" | "RESTING" | "OFFLINE";
  user: {
    id: string;
    fullName: string | null;
    username?: string | null;
    avatarEmoji: string | null;
    title: string;
    totalXp: number;
  };
}

export interface RoomMessage {
  id: string;
  content: string;
  isAi: boolean;
  isSystem: boolean;
  createdAt: string;
  user?: {
    id: string;
    fullName: string | null;
    username?: string | null;
    avatarEmoji: string | null;
  } | null;
}

export interface StudyRoom {
  id: string;
  name: string;
  description: string;
  category: string;
  accentColor?: string;
  maxMembers: number;
  isPrivate: boolean;
  passcode?: string | null;
  createdAt: string;
  creator: {
    fullName: string | null;
    username?: string | null;
    avatarEmoji: string | null;
  };
  members: StudyRoomMember[];
  _count?: {
    members: number;
  };
}

export interface PomodoroSessionState {
  timerSeconds: number;
  isTimerRunning: boolean;
  timerMode: "FOCUS" | "BREAK";
  lastTickTimestamp: number;
}

const ROOM_CACHE_BASE = "xp_study_rooms_cache";
const ACTIVE_ROOM_BASE = "xp_active_study_room";
const ROOM_CATEGORY_BASE = "xp_study_rooms_category";
const ROOM_MESSAGES_BASE = "xp_study_room_messages";

function getRoomStorageKey(baseKey: string, explicitUserId?: string | null): string {
  const uid = resolveActiveStorageUserId(explicitUserId);
  return isAuthenticatedStorageUser(uid) ? `${baseKey}_${uid}` : baseKey;
}

function getWebStorage(): Storage | null {
  try {
    if (typeof window !== "undefined" && typeof window.localStorage !== "undefined") {
      return window.localStorage;
    }
    if (typeof localStorage !== "undefined") {
      return localStorage;
    }
  } catch {}
  return null;
}

export const PRE_SEEDED_STUDY_ROOMS: StudyRoom[] = [
  {
    id: "room_toeic_800",
    name: "Cày 200 từ vựng TOEIC 800+ mỗi ngày",
    description: "Cùng nhau giải đề ETS và luyện phản xạ từ vựng trọng tâm Part 5, 6, 7.",
    category: "TOEIC",
    accentColor: "var(--color-primary)",
    maxMembers: 20,
    isPrivate: false,
    createdAt: new Date().toISOString(),
    creator: { fullName: "Minh Vũ (IELTS 8.0)", avatarEmoji: "🦉" },
    members: [
      {
        status: "FOCUSING",
        user: { id: "u_host", fullName: "Minh Vũ", avatarEmoji: "🦉", title: "Study Leader", totalXp: 12500 },
      },
    ],
    _count: { members: 6 },
  },
  {
    id: "room_ielts_speaking",
    name: "Phòng Luyện Nói IELTS 7.0+ Cùng Gemini AI",
    description: "Tập trung luyện phản xạ Part 2 & Part 3, nhận góp ý từ vựng ngữ pháp tự động.",
    category: "SPEAKING",
    accentColor: "var(--color-accent-ai)",
    maxMembers: 15,
    isPrivate: false,
    createdAt: new Date().toISOString(),
    creator: { fullName: "Sarah Connor", avatarEmoji: "🦊" },
    members: [
      {
        status: "FOCUSING",
        user: { id: "u_sarah", fullName: "Sarah Connor", avatarEmoji: "🦊", title: "Speaking Pro", totalXp: 9800 },
      },
    ],
    _count: { members: 8 },
  },
  {
    id: "room_vocab_deep",
    name: "SuperMemo SM-2 Focus Room • Nhớ 3000 Từ Cốt Lõi",
    description: "Pomodoro 25 phút không ngắt quãng, ôn tập ngắt quãng flashcards và chia sẻ mẹo nhớ dai.",
    category: "VOCAB",
    accentColor: "var(--color-success)",
    maxMembers: 25,
    isPrivate: false,
    createdAt: new Date().toISOString(),
    creator: { fullName: "Alex Nguyen", avatarEmoji: "🦁" },
    members: [
      {
        status: "FOCUSING",
        user: { id: "u_alex", fullName: "Alex Nguyen", avatarEmoji: "🦁", title: "Vocab Master", totalXp: 14200 },
      },
    ],
    _count: { members: 12 },
  },
  {
    id: "room_ielts_academic",
    name: "IELTS Academic Reading & Writing Task 2",
    description: "Phân tích bài đọc chuyên sâu, bóc tách cấu trúc câu nâng cao và collocations C1.",
    category: "IELTS",
    accentColor: "var(--color-warning)",
    maxMembers: 20,
    isPrivate: false,
    createdAt: new Date().toISOString(),
    creator: { fullName: "Elena Rostova", avatarEmoji: "🐨" },
    members: [
      {
        status: "FOCUSING",
        user: { id: "u_elena", fullName: "Elena Rostova", avatarEmoji: "🐨", title: "Grammar Wizard", totalXp: 8900 },
      },
    ],
    _count: { members: 5 },
  },
];

interface StudyRoomStoreState {
  ownerUserId: string | null;
  hasClientHydrated: boolean;
  isRoomsLoading: boolean;
  roomsError: string | null;
  roomsByUser: Record<string, CachedStudyRoomsEntry>;
  // Lobby state
  rooms: StudyRoom[];
  roomsLoadedAt: number;
  selectedCategory: string;
  isCreateOpen: boolean;

  // Active room workspace state
  activeRoom: StudyRoom | null;
  pomodoro: PomodoroSessionState;
  roomMessages: Record<string, RoomMessage[]>;
  draftMessage: string;

  // Actions
  markClientHydrated: () => void;
  clearRoomsError: () => void;
  hydrateRoomsSessionCache: (userId?: string | null) => boolean;
  getCachedRoomsSnapshot: (userId?: string | null) => StudyRoomsCacheSnapshot | null;
  fetchRoomsSwr: (params?: {
    userId?: string | null;
    forceRefresh?: boolean;
    signal?: AbortSignal;
  }) => Promise<{
    rooms: StudyRoom[];
    fromCache: boolean;
    staleFallback?: boolean;
    errorMessage?: string;
  }>;
  markRoomsStale: (userId?: string | null) => void;
  setRooms: (rooms: StudyRoom[]) => void;
  setSelectedCategory: (cat: string) => void;
  setIsCreateOpen: (open: boolean) => void;

  enterRoom: (room: StudyRoom) => void;
  leaveRoom: () => void;
  updateActiveRoom: (roomPartial: Partial<StudyRoom>) => void;

  setRoomMessages: (roomId: string, messages: RoomMessage[]) => void;
  appendRoomMessage: (roomId: string, message: RoomMessage) => void;

  setPomodoro: (pomodoroPartial: Partial<PomodoroSessionState>) => void;
  tickPomodoro: () => void;
  resetPomodoro: (mode?: "FOCUS" | "BREAK") => void;

  setDraftMessage: (msg: string) => void;
  resetForUser: (nextUserId?: string | null) => void;
}

// ─── Frame 0 Fast Probe Helpers ───

export function getInitialStudyRoomsProbe(): { rooms: StudyRoom[]; hasData: boolean } {
  const ramRooms = useStudyRoomStore.getState().rooms;
  if (ramRooms && ramRooms.length > 0) {
    return { rooms: ramRooms, hasData: true };
  }

  const store = getWebStorage();
  if (store) {
    try {
      const localStr = store.getItem(getRoomStorageKey(ROOM_CACHE_BASE));
      if (localStr) {
        const parsed = JSON.parse(localStr);
        if (Array.isArray(parsed) && parsed.length > 0) {
          useStudyRoomStore.getState().setRooms(parsed);
          return { rooms: parsed, hasData: true };
        }
      }
    } catch {}
  }

  return { rooms: PRE_SEEDED_STUDY_ROOMS, hasData: true };
}

export function getInitialActiveRoomProbe(): StudyRoom | null {
  const ramActive = useStudyRoomStore.getState().activeRoom;
  if (ramActive) {
    return ramActive;
  }

  const store = getWebStorage();
  if (store) {
    try {
      const localStr = store.getItem(getRoomStorageKey(ACTIVE_ROOM_BASE));
      if (localStr) {
        const parsed = JSON.parse(localStr);
        if (parsed && parsed.id) {
          useStudyRoomStore.getState().enterRoom(parsed);
          return parsed;
        }
      }
    } catch {}
  }

  return null;
}

export function getInitialRoomCategoryProbe(): string {
  const ramCat = useStudyRoomStore.getState().selectedCategory;
  if (ramCat && ramCat !== "ALL") {
    return ramCat;
  }

  const store = getWebStorage();
  if (store) {
    try {
      const saved = store.getItem(getRoomStorageKey(ROOM_CATEGORY_BASE));
      if (saved) {
        useStudyRoomStore.getState().setSelectedCategory(saved);
        return saved;
      }
    } catch {}
  }

  return "ALL";
}

export function getInitialPomodoroProbe(): PomodoroSessionState {
  const ramPomodoro = useStudyRoomStore.getState().pomodoro;

  if (ramPomodoro.isTimerRunning && ramPomodoro.lastTickTimestamp > 0) {
    const elapsedSeconds = Math.floor((Date.now() - ramPomodoro.lastTickTimestamp) / 1000);
    if (elapsedSeconds > 0) {
      const remainingSeconds = Math.max(0, ramPomodoro.timerSeconds - elapsedSeconds);
      const isStillRunning = remainingSeconds > 0;
      const updatedPomodoro = {
        ...ramPomodoro,
        timerSeconds: remainingSeconds,
        isTimerRunning: isStillRunning,
        lastTickTimestamp: Date.now(),
      };
      useStudyRoomStore.getState().setPomodoro(updatedPomodoro);
      return updatedPomodoro;
    }
  }

  return ramPomodoro;
}

export function getInitialRoomMessagesProbe(roomId?: string): RoomMessage[] {
  if (!roomId) return [];
  const ramMsgs = useStudyRoomStore.getState().roomMessages[roomId];
  if (ramMsgs && ramMsgs.length > 0) {
    return ramMsgs;
  }

  const store = getWebStorage();
  if (store) {
    try {
      const localStr = store.getItem(getRoomStorageKey(`${ROOM_MESSAGES_BASE}_${roomId}`));
      if (localStr) {
        const parsed = JSON.parse(localStr);
        if (Array.isArray(parsed) && parsed.length > 0) {
          useStudyRoomStore.getState().setRoomMessages(roomId, parsed);
          return parsed;
        }
      }
    } catch {}
  }

  return [];
}

/** Clears scoped study-room localStorage keys belonging to a user on logout. */
export function clearUserStudyRoomLocalStorage(userId?: string | null): void {
  clearUserStudyRoomLocalStorageKeys(userId);
}

export const useStudyRoomStore = create<StudyRoomStoreState>((set, get) => ({
  ownerUserId: null,
  hasClientHydrated: false,
  isRoomsLoading: false,
  roomsError: null,
  roomsByUser: {},
  rooms: PRE_SEEDED_STUDY_ROOMS,
  roomsLoadedAt: 0,
  selectedCategory: "ALL",
  isCreateOpen: false,

  activeRoom: null,
  pomodoro: {
    timerSeconds: 25 * 60,
    isTimerRunning: false,
    timerMode: "FOCUS",
    lastTickTimestamp: 0,
  },
  roomMessages: {},
  draftMessage: "",

  markClientHydrated: () => {
    if (!get().hasClientHydrated) {
      set({ hasClientHydrated: true });
    }
  },

  clearRoomsError: () => set({ roomsError: null }),

  hydrateRoomsSessionCache: (userId) => {
    if (typeof window === "undefined") return false;
    if (!isAuthenticatedStorageUser(userId)) {
      didHydrateRoomsSession = true;
      return false;
    }

    const fromStorage = sanitizeStudyRoomsSessionMap(
      readSessionSwr<Record<string, CachedStudyRoomsEntry>>(STUDY_ROOMS_SESSION_KEY)
    );
    didHydrateRoomsSession = true;

    const key = buildStudyRoomsSwrKey(userId);
    const entry = fromStorage[key];
    const existing = get().roomsByUser[key];

    if (!entry) {
      return Boolean(existing);
    }

    if (!existing || entry.timestamp > existing.timestamp) {
      const merged = trimSessionSwrMap(
        { ...get().roomsByUser, [key]: entry },
        MAX_ROOM_SESSION_USERS
      );
      set({
        ownerUserId: userId,
        roomsByUser: merged,
        rooms: entry.data,
        roomsLoadedAt: entry.timestamp,
      });
      return true;
    }

    return true;
  },

  getCachedRoomsSnapshot: (userId) => {
    if (!isAuthenticatedStorageUser(userId)) return null;
    const state = get();
    if (!state.hasClientHydrated && !didHydrateRoomsSession) return null;

    const entry = state.roomsByUser[buildStudyRoomsSwrKey(userId)];
    if (!entry || entry.version !== STUDY_ROOMS_CACHE_VERSION || entry.userId !== userId) {
      return null;
    }
    const isFresh = isRoomCacheFresh(entry.timestamp);
    return {
      rooms: entry.data,
      timestamp: entry.timestamp,
      isFresh,
      isStale: !isFresh,
    };
  },

  fetchRoomsSwr: async (params = {}) => {
    const rawUserId = params.userId ?? null;
    if (!get().hasClientHydrated) {
      set({ hasClientHydrated: true });
    }

    if (!rawUserId || !isAuthenticatedStorageUser(rawUserId)) {
      set({
        ownerUserId: null,
        rooms: PRE_SEEDED_STUDY_ROOMS,
        roomsLoadedAt: 0,
        isRoomsLoading: false,
        roomsError: null,
      });
      return { rooms: PRE_SEEDED_STUDY_ROOMS, fromCache: true };
    }
    const userId: string = rawUserId;

    if (!didHydrateRoomsSession) {
      get().hydrateRoomsSessionCache(userId);
    }

    const key = buildStudyRoomsSwrKey(userId);
    const cached = get().roomsByUser[key];
    const isValidCached = Boolean(
      cached && cached.version === STUDY_ROOMS_CACHE_VERSION && cached.userId === userId
    );

    if (!params.forceRefresh && isValidCached && isRoomCacheFresh(cached.timestamp)) {
      set({
        ownerUserId: userId,
        rooms: cached.data,
        roomsLoadedAt: cached.timestamp,
        roomsError: null,
      });
      return { rooms: cached.data, fromCache: true };
    }

    const requestEpoch = activeRoomsEpoch;
    const { signal, cleanup } = registerRoomsController(params.signal);

    if (!isValidCached || params.forceRefresh) {
      set({ isRoomsLoading: true, roomsError: null });
    } else {
      set({ rooms: cached.data, roomsError: null });
    }

    try {
      const res = await fetch("/api/study-rooms", {
        credentials: "same-origin",
        signal,
      });
      const json = await res.json().catch(() => null);

      if (signal.aborted || requestEpoch !== activeRoomsEpoch) {
        throw createRoomsAbortError();
      }

      if (!res.ok || !json?.success || !Array.isArray(json.rooms)) {
        const errMessage =
          (typeof json?.error === "string" && json.error) ||
          (res.status === 503
            ? "Máy chủ phòng tự học tạm gián đoạn (503). Vui lòng thử lại sau."
            : res.status === 429
            ? "Bạn thao tác quá nhanh (429). Vui lòng đợi giây lát."
            : "Không thể tải danh sách phòng tự học từ máy chủ.");

        if (isValidCached && !params.forceRefresh) {
          set({ rooms: cached.data, roomsError: errMessage });
          return {
            rooms: cached.data,
            fromCache: true,
            staleFallback: true,
            errorMessage: errMessage,
          };
        }
        set({ rooms: [], roomsLoadedAt: 0, roomsError: errMessage });
        throw new RoomsHttpError(res.status || 500, errMessage);
      }

      const sanitizedRooms = sanitizeStudyRoomList(json.rooms);
      const nowTs = Date.now();
      const entry: CachedStudyRoomsEntry = {
        data: sanitizedRooms,
        timestamp: nowTs,
        userId,
        version: STUDY_ROOMS_CACHE_VERSION,
      };
      const nextMap = trimSessionSwrMap(
        { ...get().roomsByUser, [key]: entry },
        MAX_ROOM_SESSION_USERS
      );

      set({
        ownerUserId: userId,
        rooms: sanitizedRooms,
        roomsLoadedAt: nowTs,
        roomsByUser: nextMap,
        roomsError: null,
      });
      writeSessionSwr(STUDY_ROOMS_SESSION_KEY, sanitizeStudyRoomsSessionMap(nextMap));

      const store = getWebStorage();
      if (store) {
        try {
          store.setItem(getRoomStorageKey(ROOM_CACHE_BASE, userId), JSON.stringify(sanitizedRooms));
        } catch {}
      }

      return { rooms: sanitizedRooms, fromCache: false };
    } catch (err) {
      if ((err as { name?: string })?.name === "AbortError") {
        throw err;
      }
      const errMessage =
        err instanceof Error && err.message
          ? err.message
          : "Không thể kết nối máy chủ để tải phòng tự học.";
      if (isValidCached && !params.forceRefresh) {
        set({ rooms: cached.data, roomsError: errMessage });
        return {
          rooms: cached.data,
          fromCache: true,
          staleFallback: true,
          errorMessage: errMessage,
        };
      }
      set({ rooms: [], roomsLoadedAt: 0, roomsError: errMessage });
      if (err instanceof RoomsHttpError) throw err;
      throw new RoomsHttpError(500, errMessage);
    } finally {
      if (requestEpoch === activeRoomsEpoch) {
        set({ isRoomsLoading: false });
      }
      cleanup();
    }
  },

  markRoomsStale: (userId) => {
    const targetUserId = isAuthenticatedStorageUser(userId) ? userId : null;
    const current = get().roomsByUser;
    const nextMap: Record<string, CachedStudyRoomsEntry> = {};
    let changed = false;

    for (const [k, entry] of Object.entries(current)) {
      if (!targetUserId || entry.userId === targetUserId) {
        nextMap[k] = { ...entry, timestamp: 0 };
        changed = true;
      } else {
        nextMap[k] = entry;
      }
    }

    if (!changed) return;
    set({ roomsByUser: nextMap, roomsLoadedAt: 0 });
    writeSessionSwr(STUDY_ROOMS_SESSION_KEY, sanitizeStudyRoomsSessionMap(nextMap));
  },

  setRooms: (rooms) => {
    const sanitized = sanitizeStudyRoomList(rooms);
    const uid = resolveActiveStorageUserId(get().ownerUserId);
    const nowTs = Date.now();
    const store = getWebStorage();
    if (store) {
      try {
        store.setItem(getRoomStorageKey(ROOM_CACHE_BASE, uid), JSON.stringify(sanitized));
      } catch {}
    }

    if (isAuthenticatedStorageUser(uid)) {
      const key = buildStudyRoomsSwrKey(uid);
      const nextMap = trimSessionSwrMap(
        {
          ...get().roomsByUser,
          [key]: {
            data: sanitized,
            timestamp: nowTs,
            userId: uid,
            version: STUDY_ROOMS_CACHE_VERSION,
          },
        },
        MAX_ROOM_SESSION_USERS
      );
      set({
        ownerUserId: uid,
        rooms: sanitized,
        roomsLoadedAt: nowTs,
        roomsByUser: nextMap,
        roomsError: null,
      });
      writeSessionSwr(STUDY_ROOMS_SESSION_KEY, sanitizeStudyRoomsSessionMap(nextMap));
    } else {
      set({ rooms: sanitized, roomsLoadedAt: nowTs, roomsError: null });
    }
  },

  setSelectedCategory: (selectedCategory) => {
    const store = getWebStorage();
    if (store) {
      try {
        store.setItem(getRoomStorageKey(ROOM_CATEGORY_BASE), selectedCategory);
      } catch {}
    }
    set({ selectedCategory });
  },

  setIsCreateOpen: (isCreateOpen) => set({ isCreateOpen }),

  enterRoom: (room) => {
    const sanitizedRoom = sanitizeStudyRoomForCache(room) || { ...room, passcode: undefined };
    const store = getWebStorage();
    if (store) {
      try {
        store.setItem(getRoomStorageKey(ACTIVE_ROOM_BASE), JSON.stringify(sanitizedRoom));
      } catch {}
    }
    set({ activeRoom: sanitizedRoom });
  },

  leaveRoom: () => {
    const store = getWebStorage();
    if (store) {
      try {
        store.removeItem(getRoomStorageKey(ACTIVE_ROOM_BASE));
      } catch {}
    }
    set({
      activeRoom: null,
      pomodoro: {
        timerSeconds: 25 * 60,
        isTimerRunning: false,
        timerMode: "FOCUS",
        lastTickTimestamp: 0,
      },
      draftMessage: "",
    });
  },

  updateActiveRoom: (roomPartial) =>
    set((state) => {
      if (!state.activeRoom) return state;
      const updated = { ...state.activeRoom, ...roomPartial };
      const store = getWebStorage();
      if (store) {
        try {
          store.setItem(getRoomStorageKey(ACTIVE_ROOM_BASE), JSON.stringify(updated));
        } catch {}
      }
      return { activeRoom: updated };
    }),

  setRoomMessages: (roomId, messages) => {
    const store = getWebStorage();
    if (store) {
      try {
        store.setItem(getRoomStorageKey(`${ROOM_MESSAGES_BASE}_${roomId}`), JSON.stringify(messages));
      } catch {}
    }
    set((state) => ({
      roomMessages: {
        ...state.roomMessages,
        [roomId]: messages,
      },
    }));
  },

  appendRoomMessage: (roomId, message) =>
    set((state) => {
      const current = state.roomMessages[roomId] || [];
      const updated = [...current, message];
      const store = getWebStorage();
      if (store) {
        try {
          store.setItem(getRoomStorageKey(`${ROOM_MESSAGES_BASE}_${roomId}`), JSON.stringify(updated));
        } catch {}
      }
      return {
        roomMessages: {
          ...state.roomMessages,
          [roomId]: updated,
        },
      };
    }),

  setPomodoro: (pomodoroPartial) =>
    set((state) => ({
      pomodoro: {
        ...state.pomodoro,
        ...pomodoroPartial,
        lastTickTimestamp: Date.now(),
      },
    })),

  tickPomodoro: () =>
    set((state) => {
      if (!state.pomodoro.isTimerRunning) return state;
      const nextSeconds = Math.max(0, state.pomodoro.timerSeconds - 1);
      return {
        pomodoro: {
          ...state.pomodoro,
          timerSeconds: nextSeconds,
          lastTickTimestamp: Date.now(),
        },
      };
    }),

  resetPomodoro: (mode) =>
    set((state) => {
      const targetMode = mode || state.pomodoro.timerMode;
      const defaultSeconds = targetMode === "FOCUS" ? 25 * 60 : 5 * 60;
      return {
        pomodoro: {
          timerSeconds: defaultSeconds,
          isTimerRunning: false,
          timerMode: targetMode,
          lastTickTimestamp: 0,
        },
      };
    }),

  setDraftMessage: (draftMessage) => set({ draftMessage }),

  resetForUser: (nextUserId = null) => {
    activeRoomsEpoch += 1;
    abortAllRoomsRequests();
    didHydrateRoomsSession = false;
    if (typeof window !== "undefined") {
      removeSessionSwr(STUDY_ROOMS_SESSION_KEY);
    }
    set({
      ownerUserId: nextUserId,
      hasClientHydrated: false,
      isRoomsLoading: false,
      roomsError: null,
      roomsByUser: {},
      rooms: PRE_SEEDED_STUDY_ROOMS,
      roomsLoadedAt: 0,
      selectedCategory: "ALL",
      isCreateOpen: false,
      activeRoom: null,
      pomodoro: {
        timerSeconds: 25 * 60,
        isTimerRunning: false,
        timerMode: "FOCUS",
        lastTickTimestamp: 0,
      },
      roomMessages: {},
      draftMessage: "",
    });
  },
}));

registerSessionStoreHooks("studyRoomStore", {
  onPurgeSession: () => {
    useStudyRoomStore.getState().resetForUser(null);
  },
  onAccountChanged: ({ nextUserId, isSameAccount, isSameRealAccountF5 }) => {
    if (!isSameAccount && !isSameRealAccountF5) {
      useStudyRoomStore.getState().resetForUser(nextUserId);
    } else if (isSameRealAccountF5 && nextUserId) {
      useStudyRoomStore.setState({ ownerUserId: nextUserId });
    }
  },
  onCheckPrefetchFreshness: (cleanHref, endpoint, userId) => {
    if (cleanHref === "/study/rooms" && endpoint === "/api/study-rooms") {
      return Boolean(useStudyRoomStore.getState().getCachedRoomsSnapshot(userId)?.isFresh);
    }
    return undefined;
  },
});
