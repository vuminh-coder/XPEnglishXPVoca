"use client";
import React, { useState, useEffect, useRef } from "react";
import { useUserStore } from "@/stores/userStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { useUiStore } from "@/stores/uiStore";
import { motion, AnimatePresence } from "framer-motion";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import { useDialogA11y } from "@/shared/hooks/useDialogA11y";
import { isAuthenticatedStorageUser } from "@/shared/utils/storageKeys";
import {
  Users,
  Plus,
  Play,
  Pause,
  RotateCcw,
  Send,
  Lock,
  Globe,
  Flame,
  LogOut,
  MessageSquare,
  Bot,
  ChevronRight,
  BookOpen,
  Copy,
  Check,
  X,
} from "lucide-react";
import {
  AppTopHeader,
  HeaderPillContainer,
  HeaderPillItem,
} from "@/shared/components/layout/AppTopHeader";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { UserAvatar } from "@/shared/components/feedback/UserAvatar";
import { useStudyTimeTracker } from "@/shared/hooks/useStudyTimeTracker";
import { useVoiceChannel, VoiceControlPanel } from "@/features/study-rooms";

import {
  useStudyRoomStore,
  getInitialStudyRoomsProbe,
  getInitialActiveRoomProbe,
  getInitialRoomCategoryProbe,
  getInitialPomodoroProbe,
  getInitialRoomMessagesProbe,
  StudyRoom,
  RoomMessage,
} from "@/stores/studyRoomStore";

export default function StudyRoomsPage() {
  const user = useUserStore((s) => s.user);
  const isAuthenticated = useUserStore((s) => s.isAuthenticated);
  const activeUserId = user?.id ?? null;
  const { addToast } = useNotificationStore();
  const { setSidebarCollapsed } = useUiStore();

  // 1. Rooms catalog (Frame 0 Probe - Instant Render 0ms)
  const initialRoomsProbe = getInitialStudyRoomsProbe();
  const [rooms, setRooms] = useState<StudyRoom[]>(() => initialRoomsProbe.rooms);
  const [selectedCategory, setSelectedCategory] = useState<string>(() => getInitialRoomCategoryProbe());
  const [isLoading, setIsLoading] = useState<boolean>(() => !initialRoomsProbe.hasData);
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [passcodeModalRoom, setPasscodeModalRoom] = useState<StudyRoom | null>(null);
  const [joinPasscodeInput, setJoinPasscodeInput] = useState<string>("");
  const [isJoiningRoom, setIsJoiningRoom] = useState<boolean>(false);
  const createDialogRef = useRef<HTMLDivElement | null>(null);
  const createNameInputRef = useRef<HTMLInputElement | null>(null);
  const passcodeDialogRef = useRef<HTMLDivElement | null>(null);
  const passcodeInputRef = useRef<HTMLInputElement | null>(null);

  useDialogA11y({
    isOpen: isCreateOpen,
    onClose: () => setIsCreateOpen(false),
    containerRef: createDialogRef,
    initialFocusRef: createNameInputRef,
  });

  useDialogA11y({
    isOpen: Boolean(passcodeModalRoom),
    onClose: () => {
      setPasscodeModalRoom(null);
      setJoinPasscodeInput("");
    },
    containerRef: passcodeDialogRef,
    initialFocusRef: passcodeInputRef,
  });

  // 2. Active in-room workspace state (Frame 0 Probe - Keep in room across tab navigation)
  const [activeRoom, setActiveRoom] = useState<StudyRoom | null>(() => getInitialActiveRoomProbe());
  const voice = useVoiceChannel({ roomId: activeRoom?.id });

  // 3. Focus Pomodoro Timer (Frame 0 Probe with elapsed time deduction)
  const initialPomodoro = getInitialPomodoroProbe();
  const [timerSeconds, setTimerSeconds] = useState<number>(() => initialPomodoro.timerSeconds);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(() => initialPomodoro.isTimerRunning);
  const [timerMode, setTimerMode] = useState<"FOCUS" | "BREAK">(() => initialPomodoro.timerMode);

  // 4. Live room messages (Frame 0 Probe)
  const [messages, setMessages] = useState<RoomMessage[]>(() => {
    const act = getInitialActiveRoomProbe();
    return getInitialRoomMessagesProbe(act?.id);
  });
  const [inputMessage, setInputMessage] = useState<string>(() => useStudyRoomStore.getState().draftMessage || "");
  const [isSending, setIsSending] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  // Telemetry: Track vocabulary practice time while actively focusing in study room
  useStudyTimeTracker("vocab", { activeCondition: !!activeRoom && isTimerRunning });

  // Automatically manage sidebar collapse when in active study room
  useEffect(() => {
    if (activeRoom) {
      setSidebarCollapsed(true);
    } else {
      setSidebarCollapsed(false);
    }
    return () => {
      setSidebarCollapsed(false);
    };
  }, [activeRoom, setSidebarCollapsed]);

  // Create form state
  const [newRoomName, setNewRoomName] = useState<string>("");
  const [newRoomCategory, setNewRoomCategory] = useState<string>("TOEIC");
  const [newRoomDesc, setNewRoomDesc] = useState<string>("");
  const [newRoomMax] = useState<number>(20);
  const [newRoomIsPrivate] = useState<boolean>(false);
  const [newRoomPasscode, setNewRoomPasscode] = useState<string>("");

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // 1. Fetch live rooms (SWR Background Revalidation - Non-blocking)
  const fetchRooms = async () => {
    try {
      if (rooms.length === 0) {
        setIsLoading(true);
      }
      const res = await fetch("/api/study-rooms");
      const json = await res.json();
      if (json.success && Array.isArray(json.rooms)) {
        setRooms(json.rooms);
        useStudyRoomStore.getState().setRooms(json.rooms);
      }
    } catch (e) {
      console.error("Failed to load study rooms:", e);
    } finally {
      setIsLoading(false);
    }
  };

  const prevUserIdRef = useRef<string | null>(activeUserId);
  /* eslint-disable react-hooks/set-state-in-effect -- Initial async rooms fetch & account switch reset */
  useEffect(() => {
    if (prevUserIdRef.current !== activeUserId) {
      prevUserIdRef.current = activeUserId;
      voice.disconnectVoice();
      setActiveRoom(null);
      setMessages([]);
      setInputMessage("");
    }
    fetchRooms();
  }, [activeUserId]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // 2. Fetch room messages when entering room
  useEffect(() => {
    if (!activeRoom) return;

    let isMounted = true;
    const fetchMessages = async () => {
      try {
        const res = await fetch(`/api/study-rooms/${activeRoom.id}/messages`);
        const json = await res.json();
        if (isMounted && json.success && Array.isArray(json.messages)) {
          setMessages(json.messages);
          useStudyRoomStore.getState().setRoomMessages(activeRoom.id, json.messages);
        }
      } catch (e) {
        console.error("Failed to fetch messages:", e);
      }
    };

    fetchMessages();
    const interval = setInterval(fetchMessages, 3000); // Polling every 3s for live chat
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [activeRoom]);

  // 3. Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 4. Pomodoro countdown timer tick & bidirectional store sync
  /* eslint-disable react-hooks/set-state-in-effect -- Pomodoro countdown state transitions */
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => {
          const next = prev - 1;
          useStudyRoomStore.getState().setPomodoro({
            timerSeconds: next,
            isTimerRunning: true,
            timerMode,
          });
          return next;
        });
      }, 1000);
    } else if (timerSeconds === 0) {
      setIsTimerRunning(false);
      if (timerMode === "FOCUS") {
        setTimerMode("BREAK");
        setTimerSeconds(5 * 60);
        useStudyRoomStore.getState().setPomodoro({
          timerSeconds: 5 * 60,
          isTimerRunning: false,
          timerMode: "BREAK",
        });
        addToast({
          type: "success",
          title: "Hoàn thành 25 phút tập trung! 🎉",
          message: "Hãy nghỉ giải lao 5 phút trước khi tiếp tục chu kỳ tiếp theo.",
        });
      } else {
        setTimerMode("FOCUS");
        setTimerSeconds(25 * 60);
        useStudyRoomStore.getState().setPomodoro({
          timerSeconds: 25 * 60,
          isTimerRunning: false,
          timerMode: "FOCUS",
        });
        addToast({
          type: "info",
          title: "Hết giờ nghỉ giải lao! 🚀",
          message: "Bắt đầu 25 phút tập trung cao độ mới nào.",
        });
      }
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, timerSeconds, timerMode, addToast]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const handleEnterRoom = async (room: StudyRoom, providedPasscode?: string) => {
    const isDbRoom = /^\d{6}$/.test(room.id);
    if (isDbRoom) {
      if (!isAuthenticated || !isAuthenticatedStorageUser(user?.id)) {
        addToast({
          type: "info",
          title: "Cần đăng nhập",
          message: "Vui lòng đăng nhập tài khoản để tham gia phòng tự học trực tuyến.",
        });
        return;
      }
      if (room.isPrivate && !providedPasscode) {
        setJoinPasscodeInput("");
        setPasscodeModalRoom(room);
        return;
      }
      setIsJoiningRoom(true);
      try {
        const res = await fetch(`/api/study-rooms/${room.id}/members`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "join",
            status: "FOCUSING",
            ...(providedPasscode ? { passcode: providedPasscode } : {}),
          }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json?.success) {
          addToast({
            type: "error",
            title: "Không thể tham gia phòng",
            message: json?.error || `Máy chủ trả lỗi (${res.status}).`,
          });
          return;
        }
        setPasscodeModalRoom(null);
        setJoinPasscodeInput("");
      } catch {
        addToast({
          type: "error",
          title: "Lỗi kết nối",
          message: "Không thể kết nối máy chủ để tham gia phòng học.",
        });
        return;
      } finally {
        setIsJoiningRoom(false);
      }
    }

    setActiveRoom(room);
    useStudyRoomStore.getState().enterRoom(room);
    const cachedMsgs = getInitialRoomMessagesProbe(room.id);
    if (cachedMsgs.length > 0) {
      setMessages(cachedMsgs);
    }
  };

  const handleLeaveRoom = () => {
    const leavingRoomId = activeRoom?.id;
    voice.disconnectVoice();
    setActiveRoom(null);
    useStudyRoomStore.getState().leaveRoom();
    setMessages([]);
    if (leavingRoomId && isAuthenticated && isAuthenticatedStorageUser(user?.id) && /^\d{6}$/.test(leavingRoomId)) {
      void fetch(`/api/study-rooms/${leavingRoomId}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "leave" }),
      }).catch(() => {});
    }
  };

  const handleConnectVoice = async () => {
    try {
      await voice.connectVoice();
      addToast({
        type: "success",
        title: "Đã bật Kênh Thoại Nhóm 🎙️",
        message: "Micro của bạn đã kết nối với phòng học.",
      });
    } catch {
      addToast({
        type: "error",
        title: "Không thể bật Kênh Thoại",
        message: "Vui lòng cấp quyền truy cập Micro trên trình duyệt.",
      });
    }
  };

  const handleSelectCategory = (catId: string) => {
    setSelectedCategory(catId);
    useStudyRoomStore.getState().setSelectedCategory(catId);
  };

  const toggleTimer = () => {
    const nextRunning = !isTimerRunning;
    setIsTimerRunning(nextRunning);
    useStudyRoomStore.getState().setPomodoro({
      timerSeconds,
      isTimerRunning: nextRunning,
      timerMode,
    });
  };

  const handleResetTimer = () => {
    const defaultSeconds = timerMode === "FOCUS" ? 25 * 60 : 5 * 60;
    setIsTimerRunning(false);
    setTimerSeconds(defaultSeconds);
    useStudyRoomStore.getState().resetPomodoro(timerMode);
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;

    try {
      const res = await fetch("/api/study-rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newRoomName.trim(),
          description: newRoomDesc.trim(),
          category: newRoomCategory,
          maxMembers: newRoomMax,
          isPrivate: newRoomIsPrivate,
          passcode: newRoomIsPrivate ? newRoomPasscode.trim() : null,
        }),
      });
      const json = await res.json();
      if (json.success && json.room) {
        setIsCreateOpen(false);
        setNewRoomName("");
        setNewRoomDesc("");
        setNewRoomPasscode("");
        addToast({
          type: "success",
          title: "Tạo phòng thành công!",
          message: `Phòng ${json.room.name} đã sẵn sàng hoạt động.`,
        });
        fetchRooms();
        handleEnterRoom(json.room);
      } else {
        addToast({
          type: "error",
          title: "Tạo phòng thất bại",
          message: json.error || "Vui lòng kiểm tra lại thông tin.",
        });
      }
    } catch (e) {
      console.error(e);
      addToast({
        type: "error",
        title: "Lỗi kết nối",
        message: "Không thể tạo phòng học lúc này.",
      });
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !activeRoom || isSending) return;

    const text = inputMessage.trim();
    setIsSending(true);

    try {
      const res = await fetch(`/api/study-rooms/${activeRoom.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        addToast({
          type: "error",
          title: res.status === 401 ? "Cần đăng nhập" : "Không thể gửi tin nhắn",
          message:
            res.status === 401
              ? "Vui lòng đăng nhập để trò chuyện và hỏi AI Mentor trong phòng học."
              : json.error || `Không thể gửi tin nhắn (${res.status}).`,
        });
        return;
      }

      setInputMessage("");
      useStudyRoomStore.getState().setDraftMessage("");
      setMessages((prev) => {
        const next = [...prev];
        if (json.message) next.push(json.message);
        if (json.aiMessage) next.push(json.aiMessage);
        useStudyRoomStore.getState().setRoomMessages(activeRoom.id, next);
        return next;
      });
    } catch (e) {
      console.error("Send message error:", e);
      addToast({
        type: "error",
        title: "Lỗi kết nối",
        message: "Không thể gửi tin nhắn tới phòng học lúc này.",
      });
    } finally {
      setIsSending(false);
    }
  };

  const copyRoomCode = () => {
    if (!activeRoom) return;
    navigator.clipboard.writeText(activeRoom.id);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
    addToast({
      type: "success",
      title: "Đã sao chép mã phòng! 📋",
      message: `Mã phòng: ${activeRoom.id}`,
    });
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const categories = [
    { id: "ALL", label: "Tất cả" },
    { id: "TOEIC", label: "TOEIC 4K" },
    { id: "IELTS", label: "IELTS Academic" },
    { id: "SPEAKING", label: "Hội Thoại AI" },
    { id: "VOCAB", label: "Từ Vựng & Phản Xạ" },
  ];

  const filteredRooms = rooms.filter((r) => {
    if (selectedCategory === "ALL") return true;
    return r.category === selectedCategory;
  });

  return (
    <div className="min-h-screen bg-canvas space-y-6 pb-20 font-sans antialiased text-main" suppressHydrationWarning>
      {/* ─── APP TOP HEADER (56px Baseline) ─── */}
      <AppTopHeader
        showGamificationStats={false}
        hideMobileSearch={true}
        rightDesktopContent={
          <HeaderPillContainer>
            <HeaderPillItem
              label="Tạo Phòng Mới"
              icon={<Plus className="w-4 h-4 text-emerald-accent" />}
              active={isCreateOpen}
              onClick={() => setIsCreateOpen(true)}
            />
          </HeaderPillContainer>
        }
      >
        <HeaderPillContainer>
          <HeaderPillItem
            label="Phòng học nhóm"
            icon={<Users className="w-4 h-4 text-brand-text" />}
            active
            layoutId="studyRoomsHeaderActiveTab"
          />
          <HeaderPillItem
            label="Luyện từ vựng"
            icon={<BookOpen className="w-4 h-4 text-emerald-accent" />}
            href="/study/practice"
          />
        </HeaderPillContainer>
      </AppTopHeader>

      <PageEntranceWrapper className="px-3 sm:px-6 lg:px-8 max-w-[1600px] mx-auto space-y-6">
        {/* ─── WORKSPACE VIEW (IF IN A ROOM) ─── */}
        {activeRoom ? (
          <div className="space-y-6">
            {/* Top Bar of Active Room */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 bg-surface border-[1.5px] border-theme rounded-2xl shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-brand-tint border border-brand-subtle text-brand-text flex items-center justify-center font-black shadow-2xs">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-lg sm:text-xl font-black text-main font-display">
                      {activeRoom.name}
                    </h1>
                    <span className="px-2.5 py-0.5 rounded-lg bg-brand-tint border border-brand-subtle text-brand-text text-xs font-black uppercase">
                      {activeRoom.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-sub mt-0.5 font-medium">
                    <span>Mã phòng: <strong className="font-mono text-main">{activeRoom.id}</strong></span>
                    <button
                      onClick={copyRoomCode}
                      className="min-w-[2.75rem] min-h-[2.75rem] sm:min-w-0 sm:min-h-0 p-1 hover:bg-surface-hover rounded-md text-muted-theme hover:text-main transition-colors cursor-pointer inline-flex items-center justify-center"
                      title="Sao chép mã phòng"
                      aria-label="Sao chép mã phòng"
                    >
                      {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-accent" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <VoiceControlPanel
                  isConnected={voice.isConnected}
                  isMuted={voice.isMuted}
                  isDeaf={voice.isDeaf}
                  isSpeaking={voice.isSpeaking}
                  volumeLevel={voice.volumeLevel}
                  isPushToTalk={voice.isPushToTalk}
                  isPttActive={voice.isPttActive}
                  noiseGateThreshold={voice.noiseGateThreshold}
                  setNoiseGateThreshold={voice.setNoiseGateThreshold}
                  setIsPushToTalk={voice.setIsPushToTalk}
                  inputDevices={voice.inputDevices}
                  outputDevices={voice.outputDevices}
                  selectedInputId={voice.selectedInputId}
                  selectedOutputId={voice.selectedOutputId}
                  setSelectedInputId={voice.setSelectedInputId}
                  setSelectedOutputId={voice.setSelectedOutputId}
                  onConnect={handleConnectVoice}
                  onDisconnect={voice.disconnectVoice}
                  onToggleMute={voice.toggleMute}
                  onToggleDeaf={voice.toggleDeaf}
                />

                <button
                  onClick={handleLeaveRoom}
                  className="px-4 min-h-[2.75rem] sm:min-h-0 h-11 sm:h-10 rounded-xl font-bold text-xs text-crimson-text bg-crimson-tint hover:opacity-90 border border-crimson-accent/40 transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer shadow-2xs"
                >
                  <LogOut className="w-3.5 h-3.5" /> Rời phòng
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Pomodoro Timer & Member Presence (5 Cols) */}
              <div className="lg:col-span-5 space-y-6">
                {/* Pomodoro Focus Card */}
                <div className="p-6 bg-surface border-[1.5px] border-theme rounded-2xl text-center space-y-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-tint rounded-full border border-amber-accent/40 text-xs font-black text-amber-text shadow-2xs">
                    <Flame className="w-3.5 h-3.5 text-amber-accent fill-current" />
                    {timerMode === "FOCUS" ? "Chu Kỳ Tập Trung (25m)" : "Nghỉ Giải Lao (5m)"}
                  </div>

                  <div className="text-5xl sm:text-6xl font-black font-mono tracking-tight text-main select-none">
                    {formatTimer(timerSeconds)}
                  </div>

                  <div className="flex items-center justify-center gap-3 pt-2">
                    <button
                      onClick={toggleTimer}
                      className="min-h-[2.75rem] h-11 px-6 bg-brand hover:bg-brand-hover border-b-[3px] border-brand-lip active:translate-y-[1px] active:border-b-[2px] text-[var(--color-primary-contrast)] font-extrabold text-xs sm:text-sm rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      {isTimerRunning ? (
                        <>
                          <Pause className="w-4 h-4" /> Tạm dừng
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 fill-current" /> Bắt đầu tập trung
                        </>
                      )}
                    </button>

                    <button
                      onClick={handleResetTimer}
                      className="h-11 px-3.5 rounded-xl border border-theme bg-surface-hover hover:bg-surface text-main transition-all cursor-pointer shadow-2xs"
                      title="Đặt lại đồng hồ"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Members in Room */}
                <div className="p-5 bg-surface border border-theme rounded-2xl space-y-4 shadow-md">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black uppercase tracking-wider text-muted-theme font-display">
                      Thành viên trong phòng
                    </h3>
                    <span className="text-xs font-bold text-brand-text">
                      {activeRoom.members?.length || 1} học viên
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between p-3 bg-canvas-subtle rounded-xl">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <UserAvatar
                          avatarUrl={user?.avatarUrl || user?.imageUrl || (user as { avatar?: string })?.avatar}
                          emoji={user?.avatarEmoji}
                          name={user?.fullName || user?.username || "Học viên XP Voca"}
                          size="w-9 h-9"
                          className="rounded-xl shrink-0"
                        />
                        <div className="truncate min-w-0">
                          <div className="text-xs font-bold text-main truncate">
                            {user?.fullName || user?.username || "Bạn"} (Bạn)
                          </div>
                          <div className="text-xs text-emerald-text font-bold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-accent animate-pulse" />
                            Đang tập trung
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {voice.isConnected && voice.isMuted && (
                          <span className="px-2 py-0.5 rounded-md bg-crimson-tint border border-crimson-accent/40 text-crimson-text text-xs font-bold">
                            🔇 Muted
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-md bg-amber-tint border border-amber-accent/40 text-amber-text text-xs font-bold">
                          Host
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Live Chat & AI Mentor Box (7 Cols) */}
              <div className="lg:col-span-7 flex flex-col h-[65dvh] min-h-[23.75rem] lg:h-[35rem] bg-surface border border-theme rounded-2xl overflow-hidden shadow-xs">
                {/* Chat Header */}
                <div className="p-3.5 sm:p-4 border-b border-theme flex flex-wrap items-center justify-between gap-1.5 bg-canvas-subtle">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-brand-text" />
                    <span className="text-xs sm:text-sm font-black text-main">Trò Chuyện & AI Mentor</span>
                  </div>
                  <span className="text-xs font-semibold text-sub">
                    Gõ <strong>@AI</strong> để hỏi gia sư AI
                  </span>
                </div>

                {/* Messages List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2 text-sub">
                      <Bot className="w-8 h-8 text-brand-text/40" />
                      <p className="text-xs sm:text-sm font-medium">Chưa có tin nhắn nào. Hãy gửi lời chào hoặc gõ <strong>@AI</strong> để học bài!</p>
                    </div>
                  ) : (
                    messages.map((m) => (
                      <div
                        key={m.id}
                        className={`flex flex-col ${m.user?.id === user?.id ? "items-end" : "items-start"}`}
                      >
                        <span className="text-xs font-bold text-sub mb-1 px-1">
                          {m.isAi ? "🤖 Gemini AI Mentor" : m.user?.fullName || m.user?.username || "Thành viên"}
                        </span>
                        <div
                          className={`p-3.5 rounded-2xl text-xs sm:text-sm max-w-[85%] leading-relaxed ${
                            m.isAi
                              ? "bg-[var(--color-ai-accent)]/10 border border-[var(--color-ai-accent)]/30 text-main"
                              : m.user?.id === user?.id
                              ? "bg-brand text-[var(--color-primary-contrast)] rounded-br-sm"
                              : "bg-surface-hover text-main rounded-bl-sm"
                          }`}
                        >
                          {m.content}
                        </div>
                      </div>
                    ))
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Chat Input Bar */}
                <form onSubmit={handleSendMessage} className="p-3 border-t border-theme flex items-center gap-2 bg-surface">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => {
                      setInputMessage(e.target.value);
                      useStudyRoomStore.getState().setDraftMessage(e.target.value);
                    }}
                    aria-label="Nhập tin nhắn phòng tự học"
                    placeholder="Gõ tin nhắn hoặc hỏi @AI giải thích từ vựng..."
                    className="flex-1 h-11 px-4 text-base sm:text-sm font-medium rounded-xl border-[1.5px] border-theme bg-surface-input text-main placeholder:text-muted-theme focus:bg-surface focus:outline-none focus:border-brand focus:ring-3 focus:ring-[var(--color-primary-ring)] transition-all"
                  />
                  <button
                    type="submit"
                    disabled={!inputMessage.trim() || isSending}
                    aria-label="Gửi tin nhắn"
                    className="min-w-[2.75rem] h-11 px-5 bg-brand hover:bg-brand-hover border border-transparent border-b-[3px] border-b-brand-lip disabled:opacity-50 text-[var(--color-primary-contrast)] rounded-xl cursor-pointer active:translate-y-[1px] transition-all shadow-xs flex items-center justify-center"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        ) : (
          /* ─── LOBBY VIEW (ROOM LIST) ─── */
          <div className="space-y-6">
            <h1 className="sr-only">Phòng Học Nhóm &amp; Đồng Hồ Pomodoro</h1>
            {/* Category Filter Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => handleSelectCategory(c.id)}
                  className={`min-h-[2.75rem] sm:min-h-0 px-4 py-2 rounded-xl text-xs whitespace-nowrap transition-all cursor-pointer ${
                    selectedCategory === c.id
                      ? "bg-brand hover:bg-brand-hover border-b-[3px] border-brand-lip font-extrabold text-[var(--color-primary-contrast)]"
                      : "bg-surface border-[1.5px] border-theme font-bold text-sub hover:bg-surface-hover hover:text-main"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {/* Room Cards Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div
                    key={i}
                    className="p-6 bg-surface border-[1.5px] border-theme rounded-2xl shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <ShimmerBox className="h-5 w-16 rounded-lg" />
                        <ShimmerBox className="h-4 w-14 rounded-md" />
                      </div>
                      <ShimmerBox className="h-6 w-3/4 rounded-lg" />
                      <div className="space-y-1.5">
                        <ShimmerBox className="h-3.5 w-full rounded" />
                        <ShimmerBox className="h-3.5 w-4/5 rounded" />
                      </div>
                    </div>
                    <div className="pt-3 border-t border-theme flex items-center justify-between">
                      <ShimmerBox className="h-4 w-24 rounded-md" />
                      <ShimmerBox className="h-9 w-24 rounded-xl" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredRooms.length === 0 ? (
              <div className="text-center py-16 bg-surface border-[1.5px] border-theme rounded-2xl p-8 space-y-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
                <div className="w-14 h-14 rounded-2xl bg-brand-tint border border-brand-subtle text-brand-text flex items-center justify-center mx-auto shadow-2xs">
                  <Users className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold text-main">Chưa có phòng học nào trong danh mục này</h3>
                <p className="text-xs text-sub max-w-sm mx-auto">
                  Hãy là người đầu tiên tạo phòng học nhóm để cùng bạn bè bứt phá điểm số hôm nay!
                </p>
                <button
                  onClick={() => setIsCreateOpen(true)}
                  className="min-h-[2.75rem] h-11 px-5 bg-brand hover:bg-brand-hover border-b-[3px] border-brand-lip active:translate-y-[1px] active:border-b-[2px] text-[var(--color-primary-contrast)] text-xs font-extrabold rounded-xl cursor-pointer inline-flex items-center gap-1.5 transition-all"
                >
                  <Plus className="w-4 h-4" /> Tạo phòng ngay
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredRooms.map((r) => (
                  <div
                    key={r.id}
                    className="p-6 bg-surface border-[1.5px] border-theme rounded-2xl shadow-[0_2px_10px_rgba(15,23,42,0.03)] hover:border-brand/50 transition-all flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-lg bg-brand-tint border border-brand-subtle text-xs font-black uppercase text-brand-text">
                          {r.category}
                        </span>
                        {r.isPrivate ? (
                          <span className="text-xs font-bold text-sub flex items-center gap-1">
                            <Lock className="w-3 h-3 text-amber-accent" /> Riêng tư
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-emerald-text flex items-center gap-1">
                            <Globe className="w-3 h-3" /> Công khai
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-black text-main line-clamp-1 font-display">
                        {r.name}
                      </h3>
                      <p className="text-xs text-sub line-clamp-2 leading-relaxed">
                        {r.description || "Cùng nhau học tập trung và thảo luận tiếng Anh mỗi ngày."}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-theme flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-sub">
                        <Users className="w-3.5 h-3.5 text-muted-theme" />
                        <span>{r._count?.members || r.members?.length || 1}/{r.maxMembers} thành viên</span>
                      </div>

                      <button
                        onClick={() => handleEnterRoom(r)}
                        disabled={isJoiningRoom}
                        className="min-h-[2.75rem] h-11 sm:h-9 sm:min-h-0 px-4 bg-brand hover:bg-brand-hover border-b-[3px] border-brand-lip active:translate-y-[1px] active:border-b-[2px] text-[var(--color-primary-contrast)] text-xs font-extrabold rounded-xl cursor-pointer inline-flex items-center gap-1 transition-all disabled:opacity-60"
                      >
                        Tham gia <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Create Room Modal */}
            <AnimatePresence>
              {isCreateOpen && (
                <div
                  className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--bg-modal-overlay)] backdrop-blur-xs"
                  onClick={() => setIsCreateOpen(false)}
                >
                  <motion.div
                    ref={createDialogRef}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="create-room-modal-title"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-md bg-surface border-[1.5px] border-theme rounded-2xl p-6 sm:p-7 shadow-2xl space-y-5"
                  >
                    <div className="flex items-center justify-between">
                      <h2 id="create-room-modal-title" className="text-lg font-black text-main font-display">
                        Tạo Phòng Học Nhóm Mới
                      </h2>
                      <button
                        onClick={() => setIsCreateOpen(false)}
                        aria-label="Đóng hộp thoại tạo phòng"
                        className="w-11 h-11 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-lg text-muted-theme hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <form onSubmit={handleCreateRoom} className="space-y-4 text-xs">
                      <div>
                        <label htmlFor="room-name" className="font-bold text-sub block mb-1.5 uppercase tracking-wider text-xs">
                          Tên phòng học *
                        </label>
                        <input
                          ref={createNameInputRef}
                          id="room-name"
                          type="text"
                          required
                          aria-label="Tên phòng học mới"
                          placeholder="VD: Cày 200 từ vựng TOEIC 800+"
                          value={newRoomName}
                          onChange={(e) => setNewRoomName(e.target.value)}
                          className="w-full h-11 px-4 text-base sm:text-sm rounded-xl border-[1.5px] border-theme bg-surface-input text-main placeholder:text-muted-theme font-medium focus:outline-none focus:bg-surface focus:border-brand focus:ring-2 focus:ring-[var(--color-primary-ring)] transition-all"
                        />
                      </div>

                      <div>
                        <label htmlFor="room-category" className="font-bold text-sub block mb-1.5 uppercase tracking-wider text-xs">
                          Danh mục học tập
                        </label>
                        <select
                          id="room-category"
                          value={newRoomCategory}
                          onChange={(e) => setNewRoomCategory(e.target.value)}
                          aria-label="Danh mục học tập"
                          className="w-full h-11 px-4 text-base sm:text-sm rounded-xl border-[1.5px] border-theme bg-surface-input text-main font-bold focus:outline-none focus:bg-surface focus:border-brand cursor-pointer"
                        >
                          <option value="TOEIC">TOEIC 4K</option>
                          <option value="IELTS">IELTS Academic</option>
                          <option value="SPEAKING">Hội Thoại AI</option>
                          <option value="VOCAB">Từ Vựng & Phản Xạ</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="room-desc" className="font-bold text-sub block mb-1.5 uppercase tracking-wider text-xs">
                          Mô tả phòng
                        </label>
                        <textarea
                          id="room-desc"
                          rows={2}
                          aria-label="Mô tả mục tiêu phòng học"
                          placeholder="Mục tiêu buổi học và nội quy phòng..."
                          value={newRoomDesc}
                          onChange={(e) => setNewRoomDesc(e.target.value)}
                          className="w-full p-3.5 text-base sm:text-sm rounded-xl border-[1.5px] border-theme bg-surface-input text-main placeholder:text-muted-theme font-medium focus:outline-none focus:bg-surface focus:border-brand focus:ring-2 focus:ring-[var(--color-primary-ring)] transition-all resize-none"
                        />
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setIsCreateOpen(false)}
                          className="h-11 px-4 rounded-xl text-sub hover:text-main font-bold hover:bg-surface-hover transition-all cursor-pointer"
                        >
                          Hủy
                        </button>
                        <button
                          type="submit"
                          className="h-11 px-5 bg-brand hover:bg-brand-hover border-b-[3px] border-brand-lip active:translate-y-[1px] active:border-b-[2px] text-[var(--color-primary-contrast)] font-extrabold rounded-xl transition-all cursor-pointer"
                        >
                          Tạo phòng ngay
                        </button>
                      </div>
                    </form>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* Private Room Passcode Modal */}
            <AnimatePresence>
              {passcodeModalRoom && (
                <div
                  className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--bg-modal-overlay)] backdrop-blur-xs"
                  onClick={() => setPasscodeModalRoom(null)}
                >
                  <motion.div
                    ref={passcodeDialogRef}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="join-passcode-modal-title"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-sm bg-surface border-[1.5px] border-theme rounded-2xl p-6 shadow-2xl space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h2 id="join-passcode-modal-title" className="text-base font-black text-main font-display">
                        Nhập mật khẩu phòng
                      </h2>
                      <button
                        type="button"
                        onClick={() => setPasscodeModalRoom(null)}
                        aria-label="Đóng hộp thoại nhập mật khẩu phòng"
                        className="w-11 h-11 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-lg text-muted-theme hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (passcodeModalRoom && joinPasscodeInput.trim()) {
                          void handleEnterRoom(passcodeModalRoom, joinPasscodeInput.trim());
                        }
                      }}
                      className="space-y-4"
                    >
                      <div>
                        <label htmlFor="join-room-passcode" className="text-xs font-bold text-sub block mb-1.5">
                          Mật khẩu phòng &ldquo;{passcodeModalRoom.name}&rdquo;
                        </label>
                        <input
                          ref={passcodeInputRef}
                          id="join-room-passcode"
                          type="password"
                          required
                          value={joinPasscodeInput}
                          onChange={(e) => setJoinPasscodeInput(e.target.value)}
                          placeholder="Nhập mật khẩu..."
                          className="w-full h-11 px-4 text-base sm:text-sm rounded-xl border-[1.5px] border-theme bg-surface-input text-main focus:outline-none focus:border-brand"
                        />
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setPasscodeModalRoom(null)}
                          className="h-11 px-4 rounded-xl text-xs font-bold text-sub hover:bg-surface-hover cursor-pointer"
                        >
                          Hủy
                        </button>
                        <button
                          type="submit"
                          disabled={isJoiningRoom || !joinPasscodeInput.trim()}
                          className="h-11 px-5 rounded-xl bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-extrabold cursor-pointer disabled:opacity-50"
                        >
                          {isJoiningRoom ? "Đang xác thực..." : "Vào phòng"}
                        </button>
                      </div>
                    </form>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
          </div>
        )}
      </PageEntranceWrapper>
    </div>
  );
}
