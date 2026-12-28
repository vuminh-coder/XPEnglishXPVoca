"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useAuthStore } from "@/stores/authStore";
import { useUserStore } from "@/stores/userStore";
import {
  useLeaderboardCatalogStore,
  buildLeaderboardSwrKey,
} from "@/stores/leaderboardCatalogStore";
import {
  useCommunityCatalogStore,
  buildGroupsSwrKey,
  COMMUNITY_CACHE_VERSION,
  isAuthenticatedCommunityUser,
} from "@/stores/communityCatalogStore";
import { afterAbove, topDown } from "@/shared/lib/topDown";
import { LeaderboardUser, StudyGroup } from "../types";
import { processLeaderboardWithUser } from "./useLeaderboardData";

export function useSidebarData(userParam?: any) {
  const storeAuthUser = useAuthStore((s) => s.user);
  const storeUser = useUserStore((s) => (s as { user?: any })?.user);
  const isCheckingSession = useUserStore((s) => Boolean((s as { isCheckingSession?: boolean })?.isCheckingSession));
  const hasCheckedSessionFlag = useUserStore((s) => (s as { hasCheckedSession?: boolean })?.hasCheckedSession);
  const hasCheckedSession = Boolean(hasCheckedSessionFlag);

  const user =
    userParam !== undefined ? userParam : storeAuthUser ?? storeUser;
  const userId = typeof user?.id === "string" ? user.id : undefined;
  const isAuthenticatedUser = isAuthenticatedCommunityUser(userId);
  const isAuthPending =
    !isAuthenticatedUser &&
    user == null &&
    (hasCheckedSessionFlag === false || (isCheckingSession && !hasCheckedSession));

  const lbHydrated = useLeaderboardCatalogStore((s) => s.hasClientHydrated);
  const leaderboardByKey = useLeaderboardCatalogStore((s) => s.leaderboardByKey);
  const commHydrated = useCommunityCatalogStore((s) => s.hasClientHydrated);
  const groupsByScope = useCommunityCatalogStore((s) => s.groupsByScope);

  const lbSwrKey = buildLeaderboardSwrKey({
    userId,
    period: "week",
    criterion: "xp",
    page: 1,
    limit: 50,
  });
  const groupsSwrKey = buildGroupsSwrKey(userId);

  const cachedLeaderboardEntry =
    lbHydrated && !isAuthPending ? leaderboardByKey[lbSwrKey] : undefined;
  const cachedGroupsEntry =
    commHydrated && !isAuthPending && groupsByScope[groupsSwrKey]?.version === COMMUNITY_CACHE_VERSION
      ? groupsByScope[groupsSwrKey]
      : undefined;

  const [fetchingLeaders, setFetchingLeaders] = useState<boolean>(
    () => !isAuthPending && !cachedLeaderboardEntry
  );
  const [fetchingGroups, setFetchingGroups] = useState<boolean>(
    () => !isAuthPending && !cachedGroupsEntry
  );
  const [leadersError, setLeadersError] = useState<string | null>(null);
  const [groupsError, setGroupsError] = useState<string | null>(null);
  const [prevUserScope, setPrevUserScope] = useState<string>(`${userId ?? ""}:${isAuthPending}`);

  const currentUserScope = `${userId ?? ""}:${isAuthPending}`;
  if (currentUserScope !== prevUserScope) {
    setPrevUserScope(currentUserScope);
    setLeadersError(null);
    setGroupsError(null);
    setFetchingLeaders(!isAuthPending && !cachedLeaderboardEntry);
    setFetchingGroups(!isAuthPending && !cachedGroupsEntry);
  }

  const syncSidebar = useCallback(
    async (options: { forceRefresh?: boolean; signal?: AbortSignal } = {}) => {
      const lbStore = useLeaderboardCatalogStore.getState();
      const commStore = useCommunityCatalogStore.getState();
      lbStore.markClientHydrated();
      lbStore.hydrateLeaderboardSessionCaches();
      commStore.markClientHydrated();
      commStore.hydrateCommunitySessionCache();

      if (isAuthPending) {
        return;
      }

      const lbSnapshot = lbStore.getCachedLeaderboardSnapshot({
        userId,
        period: "week",
        criterion: "xp",
        page: 1,
        limit: 50,
      });
      const grSnapshot = commStore.getCachedGroupsSnapshot(userId);

      const needLbFetch = Boolean(options.forceRefresh) || !lbSnapshot || lbSnapshot.isStale;
      const needGrFetch = Boolean(options.forceRefresh) || !grSnapshot || grSnapshot.isStale;

      if (!needLbFetch) {
        setFetchingLeaders(false);
        setLeadersError(null);
      } else if (!lbSnapshot) {
        setFetchingLeaders(true);
      }

      if (!needGrFetch) {
        setFetchingGroups(false);
        setGroupsError(null);
      } else if (!grSnapshot) {
        setFetchingGroups(true);
      }

      if (!needLbFetch && !needGrFetch) {
        return;
      }

      const lbPromise = needLbFetch
        ? lbStore
            .fetchLeaderboard({
              userId,
              period: "week",
              criterion: "xp",
              page: 1,
              limit: 50,
              forceRefresh: Boolean(options.forceRefresh),
              signal: options.signal,
            })
            .then(() => {
              if (!options.signal?.aborted) {
                setLeadersError(null);
              }
            })
            .catch((err) => {
              if ((err as { name?: string })?.name === "AbortError" || options.signal?.aborted) {
                return;
              }
              const fallback = useLeaderboardCatalogStore.getState().getCachedLeaderboardSnapshot({
                userId,
                period: "week",
                criterion: "xp",
                page: 1,
                limit: 50,
              });
              if (!fallback?.data) {
                setLeadersError(
                  err instanceof Error && err.message
                    ? err.message
                    : "Không thể tải bảng xếp hạng tuần này."
                );
              }
            })
            .finally(() => {
              if (!options.signal?.aborted) {
                setFetchingLeaders(false);
              }
            })
        : Promise.resolve();

      const runGroupsFetch = () =>
        commStore
          .fetchGroupsList({
            userId,
            forceRefresh: Boolean(options.forceRefresh),
            signal: options.signal,
          })
          .then(() => {
            if (!options.signal?.aborted) {
              setGroupsError(null);
            }
          })
          .catch((err) => {
            if ((err as { name?: string })?.name === "AbortError" || options.signal?.aborted) {
              return;
            }
            const fallback = useCommunityCatalogStore
              .getState()
              .getCachedGroupsSnapshot(userId);
            if (!fallback?.data) {
              setGroupsError(
                err instanceof Error && err.message
                  ? err.message
                  : "Không thể tải danh sách nhóm học."
              );
            }
          })
          .finally(() => {
            if (!options.signal?.aborted) {
              setFetchingGroups(false);
            }
          });

      const grPromise = needGrFetch
        ? grSnapshot
          ? runGroupsFetch()
          : afterAbove(lbPromise, runGroupsFetch)
        : Promise.resolve();

      await Promise.all([lbPromise, grPromise]);
    },
    [isAuthPending, userId]
  );

  useEffect(() => {
    const controller = new AbortController();
    queueMicrotask(() => {
      if (!controller.signal.aborted) {
        void syncSidebar({ signal: controller.signal });
      }
    });

    const onFocus = () => {
      void syncSidebar();
    };
    window.addEventListener("focus", onFocus);

    return () => {
      controller.abort();
      window.removeEventListener("focus", onFocus);
    };
  }, [syncSidebar]);

  const refetch = useCallback(async () => {
    await syncSidebar({ forceRefresh: true });
  }, [syncSidebar]);

  const rawLeaders = useMemo(
    () => cachedLeaderboardEntry?.data?.leaders ?? [],
    [cachedLeaderboardEntry]
  );
  const topLearners = useMemo<LeaderboardUser[]>(() => {
    const processed = processLeaderboardWithUser(rawLeaders, user, "xp", "week");
    return processed.slice(0, 3);
  }, [rawLeaders, user]);

  const studyGroups = useMemo<StudyGroup[]>(() => {
    const rawGroups = cachedGroupsEntry?.data ?? [];
    return rawGroups.slice(0, 3).map((g) => ({
      id: g.id,
      name: g.name,
      description: g.description,
      memberCount: Number(g.memberCount || 0),
      tag: g.tag || (g as StudyGroup & { themeName?: string }).themeName || "Cộng đồng",
      joined: Boolean(g.joined),
    }));
  }, [cachedGroupsEntry]);

  const rawLeadersLoading = isAuthPending || (!cachedLeaderboardEntry && fetchingLeaders);
  const rawGroupsLoading = isAuthPending || (!cachedGroupsEntry && fetchingGroups);
  const canRenderSection = topDown([rawLeadersLoading, rawGroupsLoading]);
  const leadersLoading = !canRenderSection(0);
  // Strict top-down presentation gate: Section 2 reveals only after Section 1 finishes loading.
  const groupsLoading = !canRenderSection(1);

  return {
    topLearners,
    studyGroups,
    loading: leadersLoading && groupsLoading,
    leadersLoading,
    groupsLoading,
    leadersError,
    groupsError,
    refetch,
  };
}
