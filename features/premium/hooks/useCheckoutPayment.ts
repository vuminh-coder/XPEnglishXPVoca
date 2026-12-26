"use client";

import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { useNotificationStore } from "@/stores/notificationStore";
import {
  resolveClientPaymentsUiVersion,
  type PaymentsUiVersion,
} from "@/infrastructure/security/paymentsUiVersion";
import { isSyntheticOAuthEmail } from "@/infrastructure/auth/emailVerificationClient";
import { PlanKey } from "../types";
import { PLANS } from "../constants";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface ReceiptData {
  orderId?: string;
  planName: string;
  planKey: PlanKey;
  amount: number;
  amountFormatted: string;
  transferSyntax: string;
  activatedAt: string;
  expiresAt: string;
  giftsAwarded: string[];
}

export type CheckoutGateState =
  | null
  | {
      type:
        | "UNAUTHENTICATED"
        | "EMAIL_NOT_VERIFIED"
        | "ALREADY_LIFETIME"
        | "PLAN_RETIRED"
        | "ORDER_ERROR";
      message: string;
    };

export interface V2ServerOrderState {
  id: string;
  planKey: PlanKey;
  status: string;
  providerOrderCode: string;
  transferSyntax: string;
  checkoutUrl: string | null;
  qrCodeData: string | null;
  vietQrUrl?: string;
  bankName?: string;
  bankCopyValue?: string;
  accountNo?: string;
  accountName?: string;
  amountVnd: number;
  expiresAt: string | null;
  paidAt: string | null;
  cancelledAt: string | null;
}

function generateUuidV4(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (typeof globalThis.crypto?.getRandomValues === "function") {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function sanitizeSafeCheckoutUrl(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") return parsed.toString();
    if (
      parsed.protocol === "http:" &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function isImageUrlOrDataUri(raw: string | null | undefined): boolean {
  if (!raw) return false;
  const trimmed = raw.trim().toLowerCase();
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://localhost") ||
    trimmed.startsWith("data:image/")
  );
}

function computeSecondsRemaining(expiresAtIso?: string | null): number {
  if (!expiresAtIso) return 15 * 60;
  const targetMs = Date.parse(expiresAtIso);
  if (Number.isNaN(targetMs)) return 15 * 60;
  return Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
}

function mapRawOrder(raw: Record<string, unknown>, fallbackPlan: PlanKey): V2ServerOrderState {
  const planId = String(raw.planId ?? fallbackPlan) as PlanKey;
  const resolvedPlanKey: PlanKey = PLANS[planId] ? planId : fallbackPlan;
  const providerOrderCode = raw.providerOrderCode ? String(raw.providerOrderCode) : "";
  const transferSyntax =
    typeof raw.transferSyntax === "string" && raw.transferSyntax.trim()
      ? raw.transferSyntax.trim()
      : providerOrderCode
      ? `XP${providerOrderCode}`
      : "";
  return {
    id: String(raw.id ?? ""),
    planKey: resolvedPlanKey,
    status: String(raw.status ?? "PENDING"),
    providerOrderCode,
    transferSyntax,
    checkoutUrl: sanitizeSafeCheckoutUrl(
      typeof raw.checkoutUrl === "string" ? raw.checkoutUrl : null
    ),
    qrCodeData: typeof raw.qrCodeData === "string" ? raw.qrCodeData : null,
    amountVnd: Number(raw.amountVnd ?? PLANS[resolvedPlanKey]?.totalPriceNum ?? 0),
    expiresAt: typeof raw.expiresAt === "string" ? raw.expiresAt : null,
    paidAt: typeof raw.paidAt === "string" ? raw.paidAt : null,
    cancelledAt: typeof raw.cancelledAt === "string" ? raw.cancelledAt : null,
  };
}

export function useCheckoutPayment() {
  const searchParams = useSearchParams();
  const { user, activateSubscription } = useAuthStore();
  const { addToast } = useNotificationStore();

  const initialPlanParam = searchParams.get("plan") as PlanKey;
  const queryOrderId = searchParams.get("orderId");
  const queryResult = searchParams.get("result");

  const [selectedKey, setSelectedKey] = useState<PlanKey>(
    initialPlanParam && PLANS[initialPlanParam] ? initialPlanParam : "yearly"
  );
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [adultOrGuardianConfirmed, setAdultOrGuardianConfirmedState] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [isRecheckingVerification, setIsRecheckingVerification] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [paymentAvailability, setPaymentAvailability] = useState<
    "checking" | "enabled" | "disabled"
  >("checking");
  const [checkoutGate, setCheckoutGate] = useState<CheckoutGateState>(null);
  const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);
  const [serverOrder, setServerOrder] = useState<V2ServerOrderState | null>(null);
  const [uiVersion, setUiVersion] = useState<PaymentsUiVersion>(
    () => resolveClientPaymentsUiVersion()
  );
  const [retryCounter, setRetryCounter] = useState(0);

  const idempotencyKeysRef = useRef<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(15 * 60);

  const isAuthenticatedUser = Boolean(
    user?.id && user.id !== "local_user" && user.id !== "guest_user"
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const plan = PLANS[selectedKey];

  const activeServerOrder =
    serverOrder && serverOrder.planKey === selectedKey ? serverOrder : null;

  const unlockPaidReceipt = useCallback(
    async (
      order: V2ServerOrderState,
      entitlement?: { planId?: string | null; endsAt?: string | null; isLifetime?: boolean } | null
    ) => {
      const targetPlan = PLANS[order.planKey] || plan;
      const expiryIso = entitlement?.endsAt ?? null;
      await activateSubscription(order.planKey, {
        isPremium: true,
        premiumTier: entitlement?.planId || order.planKey,
        premiumExpiresAt: expiryIso,
      });

      const giftsAwarded = [
        ...(targetPlan.gifts?.map((g) => g.text) ?? []),
        "Đặc quyền VIP 2X XP",
      ];

      setReceiptData({
        orderId: order.id,
        planName: targetPlan.name,
        planKey: order.planKey,
        amount: order.amountVnd || targetPlan.totalPriceNum,
        amountFormatted: targetPlan.totalPriceFormatted,
        transferSyntax: order.transferSyntax || `XP${order.providerOrderCode}`,
        activatedAt: new Date(order.paidAt || Date.now()).toLocaleDateString("vi-VN"),
        expiresAt: entitlement?.isLifetime
          ? "Vĩnh viễn"
          : expiryIso
          ? new Date(expiryIso).toLocaleDateString("vi-VN")
          : "Đã kích hoạt",
        giftsAwarded,
      });
      setIsSuccess(true);
      addToast({
        type: "success",
        title: "Kích hoạt Premium thành công!",
        message: `Chào mừng bạn đến với hội viên VIP ${targetPlan.name}.`,
      });
    },
    [activateSubscription, addToast, plan]
  );

  const setAdultOrGuardianConfirmed = useCallback((checked: boolean) => {
    setAdultOrGuardianConfirmedState(checked);
    if (checked) {
      setConsentError(null);
    }
  }, []);

  const createV2Order = useCallback(
    async (options?: { freshKey?: boolean; skipConsentCheck?: boolean }) => {
      if (!isAuthenticatedUser || !user?.id) {
        setCheckoutGate({
          type: "UNAUTHENTICATED",
          message: "Vui lòng đăng nhập tài khoản để tạo đơn thanh toán PayOS.",
        });
        return;
      }

      if (!options?.skipConsentCheck && !adultOrGuardianConfirmed) {
        setConsentError(
          "Vui lòng xác nhận bạn từ 18 tuổi trở lên, hoặc đã được cha mẹ/người giám hộ đồng ý mua gói này."
        );
        return;
      }

      setConsentError(null);
      setIsCreatingOrder(true);
      try {
        const keySlot = `${user.id}:${selectedKey}`;
        if (options?.freshKey || !idempotencyKeysRef.current[keySlot]) {
          idempotencyKeysRef.current[keySlot] = generateUuidV4();
        }
        const idempotencyKey = idempotencyKeysRef.current[keySlot];

        const orderRes = await fetch("/api/payments/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            planId: selectedKey,
            idempotencyKey,
            adultOrGuardianConfirmed: true,
          }),
        });

        if (orderRes.status === 503) {
          const j = await orderRes.json().catch(() => null);
          if (j?.code === "PAYMENTS_DISABLED" || j?.paymentsEnabled === false) {
            setPaymentAvailability("disabled");
            setServerOrder(null);
            setCheckoutGate(null);
            return;
          }
          setCheckoutGate({
            type: "ORDER_ERROR",
            message: j?.error || "Cổng thanh toán tạm thời bận. Vui lòng thử lại sau.",
          });
          return;
        }

        const orderJson = await orderRes.json().catch(() => null);

        if (orderRes.status === 403 && orderJson?.code === "EMAIL_NOT_VERIFIED") {
          setServerOrder(null);
          setCheckoutGate({
            type: "EMAIL_NOT_VERIFIED",
            message:
              orderJson.error ||
              "Vui lòng xác minh địa chỉ email hiện tại trước khi nâng cấp tài khoản Premium.",
          });
          return;
        }

        if (orderRes.status === 409 && orderJson?.code === "ALREADY_LIFETIME") {
          setServerOrder(null);
          setCheckoutGate({
            type: "ALREADY_LIFETIME",
            message: orderJson.error || "Tài khoản đã sở hữu gói Trọn đời.",
          });
          return;
        }

        if (!orderRes.ok || !orderJson?.success || !orderJson?.order) {
          setServerOrder(null);
          setCheckoutGate({
            type: "ORDER_ERROR",
            message:
              orderJson?.error || "Không thể tạo đơn thanh toán lúc này. Vui lòng thử lại.",
          });
          return;
        }

        const mapped = mapRawOrder(orderJson.order, selectedKey);
        setServerOrder(mapped);
        setTimeLeft(computeSecondsRemaining(mapped.expiresAt));
        setCheckoutGate(null);
      } catch (err) {
        console.log("[Checkout V2 order creation notice]:", err);
        setCheckoutGate({
          type: "ORDER_ERROR",
          message: "Không thể kết nối máy chủ thanh toán. Vui lòng thử lại.",
        });
      } finally {
        setIsCreatingOrder(false);
      }
    },
    [adultOrGuardianConfirmed, isAuthenticatedUser, selectedKey, user]
  );

  // Check server Payments V2 availability & initialize / restore PayOS order (waits for consent before POST)
  useEffect(() => {
    let active = true;

    const initCheckout = async () => {
      try {
        setIsCreatingOrder(true);
        const planRes = await fetch("/api/payments/plans", { cache: "no-store" });
        if (!active) return;

        const planJson = await planRes.json().catch(() => null);
        if (!active) return;

        if (
          planRes.status === 503 ||
          !planRes.ok ||
          planJson?.paymentsEnabled === false ||
          planJson?.code === "PAYMENTS_DISABLED"
        ) {
          setPaymentAvailability("disabled");
          setServerOrder(null);
          setCheckoutGate(null);
          return;
        }

        setPaymentAvailability("enabled");

        const effectiveVersion: PaymentsUiVersion =
          planJson?.paymentsUiVersion === "v1" ||
          resolveClientPaymentsUiVersion() === "v1"
            ? "v1"
            : "v2";
        setUiVersion(effectiveVersion);

        if (effectiveVersion === "v1") {
          if (!isAuthenticatedUser || !user?.id) {
            setServerOrder(null);
            setCheckoutGate(null);
            return;
          }

          if (!user.emailVerifiedAt) {
            setServerOrder(null);
            setCheckoutGate({
              type: "EMAIL_NOT_VERIFIED",
              message: isSyntheticOAuthEmail(user.email)
                ? "Tài khoản mạng xã hội hiện chưa gắn email thực. Vui lòng cập nhật và xác minh email trong Cài đặt trước khi nâng cấp Premium."
                : "Bạn vẫn học miễn phí bình thường. Vui lòng xác minh địa chỉ email trước khi nâng cấp tài khoản Premium.",
            });
            return;
          }

          const v1Res = await fetch("/api/subscription/checkout", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ planKey: selectedKey }),
          });
          if (!active) return;

          if (v1Res.status === 503) {
            setPaymentAvailability("disabled");
            setServerOrder(null);
            return;
          }

          const v1Json = await v1Res.json().catch(() => null);
          if (!active) return;

          if (v1Json?.code === "PAYMENTS_DISABLED" || v1Json?.paymentsEnabled === false) {
            setPaymentAvailability("disabled");
            setServerOrder(null);
            return;
          }

          if (v1Res.status === 403 && v1Json?.code === "EMAIL_NOT_VERIFIED") {
            setServerOrder(null);
            setCheckoutGate({
              type: "EMAIL_NOT_VERIFIED",
              message:
                v1Json.error ||
                "Vui lòng xác minh địa chỉ email hiện tại trước khi nâng cấp tài khoản Premium.",
            });
            return;
          }

          if (v1Res.ok && v1Json?.success && v1Json?.order?.transferSyntax) {
            setServerOrder({
              id: v1Json.order.id,
              planKey: selectedKey,
              status: v1Json.order.status || "pending",
              providerOrderCode: "",
              transferSyntax: v1Json.order.transferSyntax,
              checkoutUrl: null,
              qrCodeData: null,
              vietQrUrl: v1Json.order.vietQrUrl || v1Json.order.qrImageUrl || "",
              bankName: v1Json.order.bankName || "",
              bankCopyValue: v1Json.order.bankCopyValue || v1Json.order.bankName || "",
              accountNo: v1Json.order.accountNo || "",
              accountName: v1Json.order.accountName || "",
              amountVnd: plan.totalPriceNum,
              expiresAt: v1Json.order.expiresAt || null,
              paidAt: null,
              cancelledAt: null,
            });
            setCheckoutGate(null);
          }
          return;
        }

        const activeIds: string[] = Array.isArray(planJson?.plans)
          ? planJson.plans.map((p: { id?: string }) => String(p.id || ""))
          : ["monthly", "yearly"];

        if (!isAuthenticatedUser || !user?.id) {
          setServerOrder(null);
          setCheckoutGate({
            type: "UNAUTHENTICATED",
            message: "Vui lòng đăng nhập tài khoản để tạo đơn thanh toán PayOS.",
          });
          return;
        }

        if (!activeIds.includes(selectedKey)) {
          setServerOrder(null);
          setCheckoutGate({
            type: "PLAN_RETIRED",
            message:
              "Gói trọn đời đã ngừng mở bán mới. Vui lòng chọn Gói 1 năm hoặc Gói 1 tháng để tiếp tục.",
          });
          return;
        }

        if (!user.emailVerifiedAt) {
          setServerOrder(null);
          setCheckoutGate({
            type: "EMAIL_NOT_VERIFIED",
            message: isSyntheticOAuthEmail(user.email)
              ? "Tài khoản mạng xã hội hiện chưa gắn email thực. Vui lòng cập nhật và xác minh email trong Cài đặt trước khi nâng cấp Premium."
              : "Bạn vẫn học miễn phí bình thường. Vui lòng xác minh địa chỉ email trước khi nâng cấp tài khoản Premium.",
          });
          return;
        }

        // Handle PayOS return/cancel redirect (?orderId=<uuid>&result=return|cancel)
        if (queryOrderId && UUID_REGEX.test(queryOrderId)) {
          const checkRes = await fetch(`/api/payments/orders/${queryOrderId}`, {
            cache: "no-store",
          });
          if (!active) return;
          if (checkRes.ok) {
            const checkJson = await checkRes.json().catch(() => null);
            if (!active) return;
            if (checkJson?.success && checkJson?.order) {
              const restored = mapRawOrder(checkJson.order, selectedKey);
              if (restored.status === "PAID") {
                setServerOrder(restored);
                setCheckoutGate(null);
                await unlockPaidReceipt(restored, checkJson.entitlement);
                return;
              }
              if (restored.planKey === selectedKey && restored.status === "PENDING") {
                setServerOrder(restored);
                setTimeLeft(computeSecondsRemaining(restored.expiresAt));
                setCheckoutGate(null);
                if (queryResult === "return") {
                  addToast({
                    type: "info",
                    title: "Đang chờ xác nhận thanh toán",
                    message:
                      "Hệ thống đã kiểm tra đơn hàng nhưng chưa nhận được xác nhận chuyển khoản.",
                  });
                }
                return;
              }
            }
          }
        }

        // Wait for explicit 18+/guardian purchase confirmation before invoking POST /api/payments/orders
        setCheckoutGate(null);
      } catch (err) {
        if (!active) return;
        console.log("[Checkout V2 init notice]:", err);
        setPaymentAvailability("disabled");
      } finally {
        if (active) {
          setIsCreatingOrder(false);
        }
      }
    };

    void initCheckout();
    return () => {
      active = false;
    };
    // Intentionally exclude serverOrder/unlockPaidReceipt to avoid re-running on state update
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedKey, user?.id, user?.emailVerifiedAt, isAuthenticatedUser, retryCounter, queryOrderId, queryResult]);

  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    addToast({
      type: "success",
      title: "Đã sao chép!",
      message: `Đã sao chép ${fieldName} vào bộ nhớ tạm.`,
    });
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleConfirmTransfer = useCallback(async () => {
    if (uiVersion === "v1") {
      setIsVerifying(true);
      try {
        const statusRes = await fetch("/api/subscription/checkout", { cache: "no-store" });
        if (statusRes.status === 503) {
          setPaymentAvailability("disabled");
          setIsVerifying(false);
          return;
        }
        if (statusRes.ok) {
          const statusJson = await statusRes.json().catch(() => null);
          if (
            statusJson?.success &&
            statusJson?.isPremium &&
            statusJson?.order?.status === "completed"
          ) {
            await activateSubscription(selectedKey, {
              isPremium: true,
              premiumTier: statusJson.profile?.premiumTier || selectedKey,
              premiumExpiresAt: statusJson.profile?.premiumExpiresAt,
              streakFreezes: statusJson.profile?.streakFreezes,
            });
            setReceiptData({
              orderId: statusJson.order.id,
              planName: plan.name,
              planKey: selectedKey,
              amount: plan.totalPriceNum,
              amountFormatted: plan.totalPriceFormatted,
              transferSyntax: statusJson.order.transferSyntax || "",
              activatedAt: new Date().toLocaleDateString("vi-VN"),
              expiresAt: statusJson.profile?.premiumExpiresAt
                ? new Date(statusJson.profile.premiumExpiresAt).toLocaleDateString("vi-VN")
                : "Vĩnh viễn",
              giftsAwarded: ["Khiên Kim Cương Streak", "Đặc quyền VIP 2X XP"],
            });
            setIsVerifying(false);
            setIsSuccess(true);
            addToast({
              type: "success",
              title: "Kích hoạt Premium thành công!",
              message: `Chào mừng bạn đến với hội viên VIP ${plan.name}.`,
            });
            return;
          }
        }

        const confirmRes = await fetch("/api/subscription/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ planKey: selectedKey }),
        });
        if (confirmRes.status === 503) {
          setPaymentAvailability("disabled");
          setIsVerifying(false);
          return;
        }
        const confirmJson = await confirmRes.json().catch(() => null);
        if (confirmRes.ok && confirmJson?.success && confirmJson?.data?.isPremium) {
          await activateSubscription(selectedKey, confirmJson.data);
          setReceiptData({
            orderId: confirmJson.data.orderId || `ORD-${Date.now().toString().slice(-6)}`,
            planName: plan.name,
            planKey: selectedKey,
            amount: plan.totalPriceNum,
            amountFormatted: plan.totalPriceFormatted,
            transferSyntax: activeServerOrder?.transferSyntax || "",
            activatedAt: new Date().toLocaleDateString("vi-VN"),
            expiresAt: confirmJson.data.premiumExpiresAt
              ? new Date(confirmJson.data.premiumExpiresAt).toLocaleDateString("vi-VN")
              : "Vĩnh viễn",
            giftsAwarded: confirmJson.data.giftsAwarded || [],
          });
          setIsVerifying(false);
          setIsSuccess(true);
          addToast({
            type: "success",
            title: "Kích hoạt Premium thành công!",
            message: `Chào mừng bạn đến với hội viên VIP ${plan.name}.`,
          });
          return;
        }

        setIsVerifying(false);
        addToast({
          type: "info",
          title: "Đang chờ xác nhận thanh toán",
          message:
            confirmJson?.error ||
            "Hệ thống đã ghi nhận yêu cầu. Gói VIP sẽ được kích hoạt ngay khi giao dịch được đối soát thành công.",
        });
      } catch (err) {
        console.error("[Checkout V1 confirm error]:", err);
        setIsVerifying(false);
        addToast({
          type: "warning",
          title: "Chưa thể kiểm tra giao dịch",
          message: "Vui lòng đăng nhập và thử lại sau khi hoàn tất chuyển khoản.",
        });
      }
      return;
    }

    if (!activeServerOrder?.id) {
      setRetryCounter((c) => c + 1);
      return;
    }

    setIsVerifying(true);
    try {
      const res = await fetch(`/api/payments/orders/${activeServerOrder.id}`, {
        cache: "no-store",
      });

      if (res.status === 503) {
        const j = await res.json().catch(() => null);
        if (j?.code === "PAYMENTS_DISABLED" || j?.paymentsEnabled === false) {
          setPaymentAvailability("disabled");
          setIsVerifying(false);
          return;
        }
        setIsVerifying(false);
        addToast({
          type: "warning",
          title: "Máy chủ tạm bận",
          message: j?.error || "Chưa thể đối soát giao dịch lúc này. Vui lòng thử lại.",
        });
        return;
      }

      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success || !json?.order) {
        setIsVerifying(false);
        addToast({
          type: "warning",
          title: "Chưa thể kiểm tra giao dịch",
          message: json?.error || "Vui lòng đăng nhập và thử lại sau.",
        });
        return;
      }

      const latest = mapRawOrder(json.order, selectedKey);
      setServerOrder(latest);
      setTimeLeft(computeSecondsRemaining(latest.expiresAt));

      if (latest.status === "PAID") {
        setIsVerifying(false);
        await unlockPaidReceipt(latest, json.entitlement);
        return;
      }

      setIsVerifying(false);
      if (latest.status === "EXPIRED") {
        addToast({
          type: "warning",
          title: "Đơn hàng đã hết hạn",
          message: "Vui lòng tạo đơn thanh toán mới để tiếp tục.",
        });
        return;
      }
      if (latest.status === "CANCELLED") {
        addToast({
          type: "info",
          title: "Đơn hàng đã bị hủy",
          message: "Bạn có thể tạo đơn thanh toán mới bất kỳ lúc nào.",
        });
        return;
      }

      addToast({
        type: "info",
        title: "Đang chờ xác nhận thanh toán",
        message:
          "Hệ thống đã kiểm tra đối soát PayOS. Gói Premium sẽ tự kích hoạt ngay khi giao dịch hoàn tất.",
      });
    } catch (err) {
      console.error("[Checkout V2 confirm error]:", err);
      setIsVerifying(false);
      addToast({
        type: "warning",
        title: "Chưa thể kiểm tra giao dịch",
        message: "Không thể kết nối máy chủ đối soát. Vui lòng thử lại sau.",
      });
    }
  }, [activateSubscription, activeServerOrder, addToast, plan, selectedKey, uiVersion, unlockPaidReceipt]);

  const handleCancelOrder = useCallback(async () => {
    if (!activeServerOrder?.id || isCancelling) return;
    setIsCancelling(true);
    try {
      const res = await fetch(`/api/payments/orders/${activeServerOrder.id}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "Người dùng hủy đơn trên trang thanh toán" }),
      });
      const json = await res.json().catch(() => null);
      setIsCancelling(false);

      if (res.status === 409 && json?.code === "ALREADY_PAID_AT_GATEWAY") {
        await handleConfirmTransfer();
        return;
      }

      if (!res.ok || !json?.success) {
        addToast({
          type: "warning",
          title: "Không thể hủy đơn",
          message: json?.error || "Vui lòng thử tải lại trang.",
        });
        return;
      }

      const cancelled = mapRawOrder(json.order, selectedKey);
      setServerOrder(cancelled);
      if (user?.id) {
        delete idempotencyKeysRef.current[`${user.id}:${selectedKey}`];
      }
      addToast({
        type: "info",
        title: "Đã hủy đơn thanh toán",
        message: "Bạn có thể tạo đơn thanh toán mới khi sẵn sàng.",
      });
    } catch {
      setIsCancelling(false);
      addToast({
        type: "warning",
        title: "Lỗi kết nối",
        message: "Không thể hủy đơn lúc này. Vui lòng thử lại.",
      });
    }
  }, [activeServerOrder, addToast, handleConfirmTransfer, isCancelling, selectedKey, user]);

  const handleCreateOrder = useCallback(() => {
    void createV2Order();
  }, [createV2Order]);

  const handleCreateFreshOrder = useCallback(() => {
    if (user?.id) {
      idempotencyKeysRef.current[`${user.id}:${selectedKey}`] = generateUuidV4();
    }
    setServerOrder(null);
    setCheckoutGate(null);
    if (uiVersion === "v2") {
      void createV2Order({ freshKey: true });
      return;
    }
    setRetryCounter((c) => c + 1);
  }, [createV2Order, selectedKey, uiVersion, user]);

  const retryCheckoutInit = useCallback(() => {
    setCheckoutGate(null);
    if (uiVersion === "v2" && adultOrGuardianConfirmed) {
      void createV2Order({ freshKey: true });
      return;
    }
    setRetryCounter((c) => c + 1);
  }, [adultOrGuardianConfirmed, createV2Order, uiVersion]);

  const recheckEmailVerification = useCallback(async () => {
    setIsRecheckingVerification(true);
    try {
      await useAuthStore.getState().checkSession();
      const refreshedUser = useAuthStore.getState().user;
      if (refreshedUser?.emailVerifiedAt) {
        setCheckoutGate(null);
        setRetryCounter((c) => c + 1);
        return true;
      }
      addToast({
        type: "info",
        title: "Email chưa được xác minh",
        message: "Hãy bấm liên kết trong email hoặc nhập mã xác minh rồi kiểm tra lại.",
      });
      return false;
    } finally {
      setIsRecheckingVerification(false);
    }
  }, [addToast]);

  const transferContent = useMemo(() => {
    if (activeServerOrder?.transferSyntax) return activeServerOrder.transferSyntax;
    const rawUserId = user?.id;
    if (!rawUserId) return "XP PRO PROVIP";
    const cleaned = rawUserId.replace(/[^a-zA-Z0-9]/g, "").slice(-8).toUpperCase();
    return `XP PRO ${cleaned || "USER"}`;
  }, [activeServerOrder, user]);

  const qrRawData = activeServerOrder?.qrCodeData ?? null;
  const vietQrUrl =
    activeServerOrder?.vietQrUrl ||
    (isImageUrlOrDataUri(qrRawData) ? (qrRawData ?? "") : "");

  return {
    uiVersion,
    selectedKey,
    setSelectedKey,
    plan,
    timeLeft,
    formatTimer,
    transferContent,
    vietQrUrl,
    qrRawData,
    checkoutUrl: activeServerOrder?.checkoutUrl ?? null,
    providerOrderCode: activeServerOrder?.providerOrderCode ?? "",
    orderStatus: activeServerOrder?.status ?? null,
    bankName: activeServerOrder?.bankName || "",
    bankCopyValue: activeServerOrder?.bankCopyValue || "",
    accountNo: activeServerOrder?.accountNo || "",
    accountName: activeServerOrder?.accountName || "",
    copiedField,
    handleCopy,
    isVerifying,
    isCancelling,
    isCreatingOrder,
    isRecheckingVerification,
    userEmail: user?.email ?? null,
    isSuccess,
    paymentAvailability,
    checkoutGate,
    receiptData,
    handleConfirmTransfer,
    handleCancelOrder,
    handleCreateOrder,
    handleCreateFreshOrder,
    retryCheckoutInit,
    recheckEmailVerification,
    hasActiveOrder: Boolean(activeServerOrder),
    adultOrGuardianConfirmed,
    setAdultOrGuardianConfirmed,
    consentError,
  };
}
