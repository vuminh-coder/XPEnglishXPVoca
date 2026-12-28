/**
 * Client-Side Intelligent Prefetch Engine
 * Warms up browser HTTP cache and server-side memoryCache on hover/touch
 * Achieving instant page transitions for authenticated user navigation.
 */

import { useUserStore } from "@/stores/userStore";
import { useLeaderboardCatalogStore } from "@/stores/leaderboardCatalogStore";
import { useProfileCatalogStore } from "@/stores/profileCatalogStore";
import { useCommunityCatalogStore } from "@/stores/communityCatalogStore";
import { useRoadmapCatalogStore } from "@/stores/roadmapCatalogStore";

const prefetchedEndpoints = new Map<string, number>();
const PREFETCH_COOLDOWN_MS = 45_000; // 45s cooldown per endpoint

const PUBLIC_PREFETCH_ROUTES = new Set<string>([
  "/study/listening-speaking",
  "/study/dictation",
  "/study/shadowing",
  "/study/exam-prep",
  "/community",
  "/community/leaderboard",
  "/community/groups",
]);

/**
 * Maps frontend application routes to their corresponding critical backend API endpoints
 */
const ROUTE_API_MAP: Record<string, string[]> = {
  "/dashboard": ["/api/dashboard/overview"],
  "/myvocab": ["/api/user/vocab"],
  "/myvideo": ["/api/myvideo"],
  "/review": ["/api/user/vocab"],
  "/study/word-link": ["/api/user/vocab"],
  "/study/sentence-builder": ["/api/user/vocab"],
  "/study/match": ["/api/user/vocab"],
  "/study/games": ["/api/vocabulary?limit=150&random=true"],
  "/study/pvp": ["/api/pvp/match-submit"],
  "/study/rooms": ["/api/study-rooms"],
  "/study/reading": ["/api/user/profile", "/api/reading/progress"],
  "/analytics": ["/api/user/analytics"],
  "/roadmap": ["/api/roadmap/progress"],
  "/community": [
    "/api/posts",
    "/api/leaderboard?period=week&criterion=xp",
    "/api/groups",
  ],
  "/community/leaderboard": ["/api/leaderboard?period=week", "/api/season"],
  "/community/friends": ["/api/friends", "/api/friends/requests", "/api/friends/suggestions"],
  "/community/groups": ["/api/groups"],
  "/profile": ["/api/user/profile/overview"],
  "/profile/achievements": ["/api/user/profile/overview"],
  "/shop": ["/api/shop/inventory"],
};

/**
 * Prefetches the critical API data for a given destination route.
 * Skips private `/api/user/*` & `/api/dashboard/*` endpoints when no authenticated user session is present.
 */
export function prefetchRouteData(targetHref: string): void {
  if (typeof window === "undefined") return;

  const cleanHref = targetHref.split("?")[0].split("#")[0];
  const hasSession = Boolean(useUserStore.getState().user);

  let endpointsToWarm: string[] = [];

  const exactApis = ROUTE_API_MAP[cleanHref];
  if (exactApis) {
    if (hasSession || PUBLIC_PREFETCH_ROUTES.has(cleanHref)) {
      endpointsToWarm = endpointsToWarm.concat(exactApis);
    }
  } else {
    for (const [routePrefix, apis] of Object.entries(ROUTE_API_MAP)) {
      if (cleanHref.startsWith(`${routePrefix}/`)) {
        if (!hasSession && !PUBLIC_PREFETCH_ROUTES.has(routePrefix)) {
          continue;
        }
        endpointsToWarm = endpointsToWarm.concat(apis);
      }
    }
  }

  if (endpointsToWarm.length === 0) return;

  const now = Date.now();

  endpointsToWarm.forEach((endpoint) => {
    if (cleanHref === "/community/leaderboard") {
      const lbStore = useLeaderboardCatalogStore.getState();
      const currentUser = useUserStore.getState().user;
      const scope =
        currentUser && currentUser.id && currentUser.id !== "local_user"
          ? currentUser.id
          : null;
      if (
        endpoint.startsWith("/api/leaderboard") &&
        lbStore.getCachedLeaderboardSnapshot({
          userId: scope,
          period: "week",
          criterion: "xp",
        })?.isFresh
      ) {
        return;
      }
      if (
        endpoint.startsWith("/api/season") &&
        lbStore.getCachedSeasonSnapshot(scope)?.isFresh
      ) {
        return;
      }
    }

    if (cleanHref === "/roadmap" && endpoint.startsWith("/api/roadmap/progress")) {
      const currentUser = useUserStore.getState().user;
      if (
        useRoadmapCatalogStore
          .getState()
          .getCachedRoadmapSnapshot(currentUser?.id)?.isFresh
      ) {
        return;
      }
    }

    if (
      cleanHref === "/community" ||
      cleanHref === "/community/friends" ||
      cleanHref === "/community/groups"
    ) {
      const currentUser = useUserStore.getState().user;
      const scope =
        currentUser && currentUser.id && currentUser.id !== "local_user"
          ? currentUser.id
          : null;
      const commStore = useCommunityCatalogStore.getState();

      if (
        endpoint.startsWith("/api/posts") &&
        commStore.getCachedFeedSnapshot(scope)?.isFresh
      ) {
        return;
      }
      if (
        endpoint.startsWith("/api/groups") &&
        commStore.getCachedGroupsSnapshot(scope)?.isFresh
      ) {
        return;
      }
      if (
        endpoint.startsWith("/api/friends") &&
        (!scope || commStore.getCachedFriendsSnapshot(scope)?.isFresh)
      ) {
        return;
      }
      if (
        endpoint.startsWith("/api/leaderboard") &&
        useLeaderboardCatalogStore
          .getState()
          .getCachedLeaderboardSnapshot({
            userId: scope,
            period: "week",
            criterion: "xp",
          })?.isFresh
      ) {
        return;
      }
    }

    if (
      (cleanHref === "/profile" || cleanHref === "/profile/achievements") &&
      endpoint.startsWith("/api/user/profile/overview")
    ) {
      const currentUser = useUserStore.getState().user;
      if (
        useProfileCatalogStore
          .getState()
          .getCachedProfileSnapshot(currentUser?.id)?.isFresh
      ) {
        return;
      }
    }

    const lastPrefetched = prefetchedEndpoints.get(endpoint) || 0;
    if (now - lastPrefetched < PREFETCH_COOLDOWN_MS) {
      return;
    }

    prefetchedEndpoints.set(endpoint, now);

    try {
      if (typeof window.fetch === "function") {
        fetch(endpoint, {
          method: "GET",
          headers: {
            "X-Purpose": "preview",
            "X-Prefetch": "true",
          },
        }).catch(() => {
          // Prefetching is opportunistic — suppress network errors
        });
      }
    } catch {
      // Ignore prefetch exceptions
    }
  });
}
