import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/prisma";
import { sharedStore } from "@/infrastructure/cache/sharedStore";
import {
  DB_UNAVAILABLE_MESSAGE,
  isDatabaseUnavailableError,
  resolveApiErrorStatus,
} from "@/infrastructure/database/dbErrors";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";

interface SignalMessage {
  senderId: string;
  payload: unknown;
  timestamp: number;
}

const SIGNAL_TTL_SECONDS = 30;
const MAX_SIGNAL_PAYLOAD_CHARS = 16_384;
const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

async function verifyRoomParticipant(
  roomId: string,
  userId: string
): Promise<{ ok: true } | { errorResponse: NextResponse }> {
  const room = await prisma.studyRoom.findUnique({
    where: { id: roomId },
    select: { id: true, createdById: true },
  });
  if (!room) {
    return {
      errorResponse: NextResponse.json(
        { error: "Room not found" },
        { status: 404, headers: NO_STORE_HEADERS }
      ),
    };
  }
  if (room.createdById === userId) {
    return { ok: true };
  }
  const membership = await prisma.studyRoomMember.findUnique({
    where: { roomId_userId: { roomId, userId } },
    select: { userId: true },
  });
  if (!membership) {
    return {
      errorResponse: NextResponse.json(
        { error: "Bạn không phải thành viên phòng này" },
        { status: 403, headers: NO_STORE_HEADERS }
      ),
    };
  }
  return { ok: true };
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authedUserId = await getAuthenticatedUserId(req);
    if (!authedUserId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    if (await isDistributedRateLimited(`study_room_sig_${authedUserId}`, 60, 60_000)) {
      return NextResponse.json(
        { error: "Too many WebRTC signals" },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    const { id: roomId } = await params;
    const body = await req.json().catch(() => null);
    const targetId = typeof body?.targetId === "string" ? body.targetId.trim() : "";
    const payload = body?.payload;

    // SECURITY: Always use authenticated userId as senderId — never trust client input
    const senderId = authedUserId;

    if (!targetId || targetId.length > 128 || targetId === authedUserId || !payload) {
      return NextResponse.json(
        { error: "Invalid signaling payload" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const serializedSize = JSON.stringify(payload).length;
    if (serializedSize > MAX_SIGNAL_PAYLOAD_CHARS) {
      return NextResponse.json(
        { error: "Signaling payload exceeds limit" },
        { status: 413, headers: NO_STORE_HEADERS }
      );
    }

    const callerCheck = await verifyRoomParticipant(roomId, authedUserId);
    if ("errorResponse" in callerCheck) {
      return callerCheck.errorResponse;
    }

    const targetCheck = await verifyRoomParticipant(roomId, targetId);
    if ("errorResponse" in targetCheck) {
      return NextResponse.json(
        { error: "Người nhận không thuộc phòng học này" },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    const queueKey = `signal:${roomId}:${targetId}`;
    const existingQueue = (await sharedStore.get<SignalMessage[]>(queueKey)) || [];
    const now = Date.now();
    const activeSignals = existingQueue.filter((s) => now - s.timestamp < SIGNAL_TTL_SECONDS * 1000);
    activeSignals.push({
      senderId,
      payload,
      timestamp: now,
    });

    await sharedStore.set(queueKey, activeSignals.slice(-30), SIGNAL_TTL_SECONDS);

    return NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error("Error in WebRTC signaling POST:", error);
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { error: DB_UNAVAILABLE_MESSAGE },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    const status = resolveApiErrorStatus(error, 500);
    return NextResponse.json(
      { error: "Failed to send signal" },
      { status, headers: NO_STORE_HEADERS }
    );
  }
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authedUserId = await getAuthenticatedUserId(req);
    if (!authedUserId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    const { id: roomId } = await params;
    const callerCheck = await verifyRoomParticipant(roomId, authedUserId);
    if ("errorResponse" in callerCheck) {
      return callerCheck.errorResponse;
    }

    // SECURITY: Only allow reading signals addressed to the authenticated user
    const queueKey = `signal:${roomId}:${authedUserId}`;
    const rawSignals = (await sharedStore.get<SignalMessage[]>(queueKey)) || [];
    const now = Date.now();
    const signals = rawSignals.filter((s) => now - s.timestamp < SIGNAL_TTL_SECONDS * 1000);

    // Clear retrieved signals
    await sharedStore.del(queueKey);

    return NextResponse.json({ success: true, signals }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error("Error in WebRTC signaling GET:", error);
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { error: DB_UNAVAILABLE_MESSAGE },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    const status = resolveApiErrorStatus(error, 500);
    return NextResponse.json(
      { error: "Failed to retrieve signals" },
      { status, headers: NO_STORE_HEADERS }
    );
  }
}
