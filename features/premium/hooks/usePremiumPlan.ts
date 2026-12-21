"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { useUserStore } from "@/stores/userStore";
import { resolvePlanParam } from "@/shared/utils/formatCurrency";
import { resolveClientPaymentsUiVersion } from "@/infrastructure/security/paymentsUiVersion";
import { PlanKey, SubscriptionOrderSummary } from "../types";
import { PLANS } from "../constants";

type PrimaryPlanKey = "monthly" | "yearly";

export function usePremiumPlan() {
  const user = useUserStore((s) => s.user);
  const [selectedPlanKey, setSelectedPlanKey] = useState<PrimaryPlanKey>("yearly");
  const [invalidPlanNotice, setInvalidPlanNotice] = useState<string | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);
  const [showComparison, setShowComparison] = useState<boolean>(false);
  const [showOrders, setShowOrdersState] = useState<boolean>(false);

  const [fetchedOrders, setFetchedOrders] = useState<SubscriptionOrderSummary[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState<boolean>(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  const isAuthenticatedUser = Boolean(user?.id && user.id !== "local_user");

  // Sync URL query params post-mount so SSR and initial hydration never diverge
  useEffect(() => {
    if (typeof window === "undefined") return;
    let cancelled = false;
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab")?.toLowerCase();
    const planParam = params.get("plan");

    Promise.resolve().then(() => {
      if (cancelled) return;
      if (tabParam === "orders") {
        setShowOrdersState(true);
      }
      if (planParam !== null && planParam.trim() !== "") {
        const resolved = resolvePlanParam(planParam, "yearly");
        const nextPrimary: PrimaryPlanKey =
          resolved.planKey === "monthly" ? "monthly" : "yearly";
        setSelectedPlanKey(nextPrimary);
        setInvalidPlanNotice(
          !resolved.isValid && resolved.requestedPlan ? resolved.requestedPlan : null,
        );
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const setShowOrders = useCallback((nextOpen: boolean) => {
    setShowOrdersState(nextOpen);
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (nextOpen) {
      url.searchParams.set("tab", "orders");
    } else {
      url.searchParams.delete("tab");
    }
    window.history.replaceState(null, "", url.pathname + url.search);
  }, []);

  const toggleOrders = useCallback(() => {
    setShowOrders(!showOrders);
  }, [setShowOrders, showOrders]);

  const loadSubscriptionOrders = useCallback(
    async (
      signal?: AbortSignal,
    ): Promise<
      | { ok: true; orders: SubscriptionOrderSummary[] }
      | { ok: false; aborted: boolean; unauthorized?: boolean }
    > => {
      const parseOrdersList = (json: Record<string, unknown> | null): SubscriptionOrderSummary[] => {
        const rawList: Array<Record<string, unknown>> =
          json?.success && Array.isArray(json.orders)
            ? (json.orders as Array<Record<string, unknown>>)
            : json?.success && json.order
            ? [json.order as Record<string, unknown>]
            : [];

        return rawList.map((raw) => {
          const providerOrderCode =
            raw.providerOrderCode !== undefined && raw.providerOrderCode !== null
              ? String(raw.providerOrderCode)
              : undefined;
          const transferSyntax =
            typeof raw.transferSyntax === "string" && raw.transferSyntax.trim()
              ? raw.transferSyntax
              : providerOrderCode
              ? `XP${providerOrderCode}`
              : "";
          return {
            id: String(raw.id ?? ""),
            planKey: String(raw.planId ?? raw.planKey ?? "yearly"),
            amount: Number(raw.amountVnd ?? raw.amount ?? 0),
            transferSyntax,
            status: String(raw.status ?? "PENDING"),
            providerOrderCode,
            checkoutUrl: typeof raw.checkoutUrl === "string" ? raw.checkoutUrl : null,
            activatedAt:
              typeof raw.paidAt === "string"
                ? raw.paidAt
                : typeof raw.activatedAt === "string"
                ? raw.activatedAt
                : null,
            refundedAt: typeof raw.refundedAt === "string" ? raw.refundedAt : null,
            expiresAt: typeof raw.expiresAt === "string" ? raw.expiresAt : null,
            createdAt: typeof raw.createdAt === "string" ? raw.createdAt : undefined,
          };
        });
      };

      try {
        const clientVersion = resolveClientPaymentsUiVersion();
        const primaryEndpoint =
          clientVersion === "v1"
            ? "/api/subscription/checkout"
            : "/api/payments/orders?limit=20";

        const res = await fetch(primaryEndpoint, {
          cache: "no-store",
          signal,
        });
        if (res.status === 401) {
          return { ok: false, aborted: false, unauthorized: true };
        }
        if (!res.ok) {
          return { ok: false, aborted: false };
        }
        const json = (await res.json()) as Record<string, unknown> | null;

        // Runtime rollback without client redeploy: if server reports paymentsUiVersion === "v1", fetch V1 orders
        if (clientVersion !== "v1" && json?.paymentsUiVersion === "v1") {
          const v1Res = await fetch("/api/subscription/checkout", {
            cache: "no-store",
            signal,
          });
          if (v1Res.status === 401) {
            return { ok: false, aborted: false, unauthorized: true };
          }
          if (!v1Res.ok) {
            return { ok: false, aborted: false };
          }
          const v1Json = (await v1Res.json()) as Record<string, unknown> | null;
          return { ok: true, orders: parseOrdersList(v1Json) };
        }

        return { ok: true, orders: parseOrdersList(json) };
      } catch (err) {
        const aborted = err instanceof DOMException && err.name === "AbortError";
        return { ok: false, aborted };
      }
    },
    [],
  );

  const refreshOrders = useCallback(async () => {
    if (!isAuthenticatedUser) return;
    setIsLoadingOrders(true);
    setOrdersError(null);
    try {
      const result = await loadSubscriptionOrders();
      if (result.ok) {
        setFetchedOrders(result.orders);
      } else if (!result.aborted) {
        setOrdersError(
          result.unauthorized
            ? "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."
            : "Không tải được lịch sử giao dịch. Vui lòng thử lại."
        );
      }
    } finally {
      setIsLoadingOrders(false);
    }
  }, [isAuthenticatedUser, loadSubscriptionOrders]);

  useEffect(() => {
    if (!isAuthenticatedUser || !showOrders) return;
    const controller = new AbortController();
    let active = true;

    Promise.resolve().then(async () => {
      if (!active) return;
      setIsLoadingOrders(true);
      setOrdersError(null);
      const result = await loadSubscriptionOrders(controller.signal);
      if (!active) return;
      if (result.ok) {
        setFetchedOrders(result.orders);
      } else if (!result.aborted) {
        setOrdersError(
          result.unauthorized
            ? "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."
            : "Không tải được lịch sử giao dịch. Vui lòng thử lại."
        );
      }
      setIsLoadingOrders(false);
    });

    return () => {
      active = false;
      controller.abort();
    };
  }, [isAuthenticatedUser, showOrders, loadSubscriptionOrders]);

  const orders = useMemo(
    () => (isAuthenticatedUser ? fetchedOrders : []),
    [isAuthenticatedUser, fetchedOrders],
  );

  const selectedPlan = useMemo(() => {
    return PLANS[selectedPlanKey as PlanKey] || PLANS.yearly;
  }, [selectedPlanKey]);

  const toggleFaq = useCallback((idx: number) => {
    setOpenFaqIdx((prev) => (prev === idx ? null : idx));
  }, []);

  const toggleComparison = useCallback(() => {
    setShowComparison((prev) => !prev);
  }, []);

  return {
    user,
    isAuthenticatedUser,
    selectedPlanKey,
    setSelectedPlanKey,
    selectedPlan,
    invalidPlanNotice,
    showComparison,
    toggleComparison,
    showOrders,
    setShowOrders,
    toggleOrders,
    openFaqIdx,
    toggleFaq,
    orders,
    isLoadingOrders,
    ordersError,
    refreshOrders,
  };
}

export type UsePremiumPlanReturn = ReturnType<typeof usePremiumPlan>;
