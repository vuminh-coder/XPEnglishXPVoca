"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { useUserStore } from "@/stores/userStore";
import { PlanKey, ExamType, PremiumTab, SubscriptionOrderSummary } from "../types";
import { PLANS } from "../constants";

const TAB_PARAM_SET = new Set<PremiumTab>(["plans", "comparison", "orders"]);

function resolveTabFromUrl(): PremiumTab {
  if (typeof window === "undefined") return "plans";
  const raw = new URLSearchParams(window.location.search).get("tab")?.toLowerCase();
  if (raw && TAB_PARAM_SET.has(raw as PremiumTab)) {
    return raw as PremiumTab;
  }
  return "plans";
}

export function usePremiumPlan() {
  const user = useUserStore((s) => s.user);
  const [selectedPlanKey, setSelectedPlanKey] = useState<PlanKey>("yearly");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [activeTab, setActiveTabState] = useState<PremiumTab>(resolveTabFromUrl);

  // Score simulator state
  const [targetExam, setTargetExam] = useState<ExamType>("toeic");
  const [currentScore, setCurrentScore] = useState<number>(600);

  // Live subscription order history (fetched cleanly for authenticated users)
  const [fetchedOrders, setFetchedOrders] = useState<SubscriptionOrderSummary[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState<boolean>(false);

  const isAuthenticatedUser = Boolean(user?.id && user.id !== "local_user");

  const setActiveTab = useCallback((tab: PremiumTab) => {
    setActiveTabState(tab);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (tab === "plans") {
        url.searchParams.delete("tab");
      } else {
        url.searchParams.set("tab", tab);
      }
      window.history.replaceState(null, "", url.pathname + url.search);
    }
  }, []);

  const loadSubscriptionOrders = useCallback(async (signal?: AbortSignal): Promise<SubscriptionOrderSummary[] | null> => {
    try {
      const res = await fetch("/api/subscription/checkout", { cache: "no-store", signal });
      if (!res.ok) return null;
      const json = await res.json();
      if (json?.success && Array.isArray(json.orders)) {
        return json.orders as SubscriptionOrderSummary[];
      }
      if (json?.success && json.order) {
        return [json.order as SubscriptionOrderSummary];
      }
      return [];
    } catch {
      return null;
    }
  }, []);

  const refreshOrders = useCallback(async () => {
    if (!isAuthenticatedUser) return;
    setIsLoadingOrders(true);
    try {
      const result = await loadSubscriptionOrders();
      if (result) {
        setFetchedOrders(result);
      }
    } finally {
      setIsLoadingOrders(false);
    }
  }, [isAuthenticatedUser, loadSubscriptionOrders]);

  useEffect(() => {
    if (!isAuthenticatedUser) return;
    const controller = new AbortController();
    let active = true;

    Promise.resolve().then(async () => {
      if (!active) return;
      setIsLoadingOrders(true);
      try {
        const result = await loadSubscriptionOrders(controller.signal);
        if (active && result) {
          setFetchedOrders(result);
        }
      } finally {
        if (active) {
          setIsLoadingOrders(false);
        }
      }
    });

    return () => {
      active = false;
      controller.abort();
    };
  }, [isAuthenticatedUser, loadSubscriptionOrders]);

  const orders = useMemo(
    () => (isAuthenticatedUser ? fetchedOrders : []),
    [isAuthenticatedUser, fetchedOrders]
  );

  const selectedPlan = useMemo(() => {
    return PLANS[selectedPlanKey] || PLANS.yearly;
  }, [selectedPlanKey]);

  const estimatedProScore = useMemo(() => {
    if (targetExam === "toeic") {
      return Math.min(990, currentScore + 260);
    }
    return Math.min(9.0, Number((currentScore + 1.5).toFixed(1)));
  }, [targetExam, currentScore]);

  const handleSelectExam = useCallback((exam: ExamType) => {
    setTargetExam(exam);
    if (exam === "toeic") {
      setCurrentScore(600);
    } else {
      setCurrentScore(5.5);
    }
  }, []);

  const toggleFaq = useCallback((idx: number) => {
    setOpenFaqIdx((prev) => (prev === idx ? null : idx));
  }, []);

  return {
    user,
    isAuthenticatedUser,
    activeTab,
    setActiveTab,
    selectedPlanKey,
    setSelectedPlanKey,
    selectedPlan,
    targetExam,
    setTargetExam,
    currentScore,
    setCurrentScore,
    estimatedProScore,
    handleSelectExam,
    openFaqIdx,
    setOpenFaqIdx,
    toggleFaq,
    orders,
    isLoadingOrders,
    refreshOrders,
  };
}

export type UsePremiumPlanReturn = ReturnType<typeof usePremiumPlan>;
