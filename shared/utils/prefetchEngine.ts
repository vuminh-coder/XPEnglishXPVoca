/**
 * Client-Side Intelligent Prefetch Engine
 * Warms up browser HTTP cache and server-side memoryCache on hover/touch
 * Achieving instant page transitions for authenticated user navigation.
 */

import { useUserStore } from "@/stores/userStore";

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
  "/vocabulary": ["/api/user/vocab"],
  "/myvocab": ["/api/user/vocab"],
  "/myvideo": ["/api/myvideo"],
  "/review": ["/api/user/vocab"],
  "/study/practice": ["/api/user/vocab"],
  "/study/word-link": ["/api/user/vocab"],
  "/study/sentence-builder": ["/api/user/vocab"],
  "/study/match": ["/api/user/vocab"],
  "/study/grammar": ["/api/ai/grammar/progress"],
  "/study/games": ["/api/vocabulary?limit=150&random=true"],
  "/study/pvp": ["/api/pvp/match-submit"],
  "/study/rooms": ["/api/study-rooms"],
  "/study/listening-speaking": ["/api/listening/lessons"],
  "/study/dictation": ["/api/listening/lessons"],
  "/study/shadowing": ["/api/listening/lessons"],
  "/study/reading": ["/api/user/profile", "/api/reading/progress"],
  "/study/exam-prep": ["/api/exams?limit=50", "/api/exams/stats"],
  "/analytics": ["/api/user/analytics"],
  "/roadmap": ["/api/roadmap/progress"],
  "/community": [
    "/api/posts",
    "/api/leaderboard?period=week&criterion=xp&limit=10",
    "/api/groups",
  ],
  "/community/leaderboard": ["/api/leaderboard?period=week", "/api/season"],
  "/community/friends": ["/api/friends", "/api/friends/requests", "/api/friends/suggestions"],
  "/community/groups": ["/api/groups"],
  "/profile": ["/api/user/analytics", "/api/user/profile", "/api/user/profile/overview"],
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

  for (const [routePrefix, apis] of Object.entries(ROUTE_API_MAP)) {
    if (cleanHref === routePrefix || cleanHref.startsWith(`${routePrefix}/`)) {
      if (!hasSession && !PUBLIC_PREFETCH_ROUTES.has(routePrefix)) {
        continue;
      }
      endpointsToWarm = endpointsToWarm.concat(apis);
    }
  }

  if (endpointsToWarm.length === 0) return;

  const now = Date.now();

  endpointsToWarm.forEach((endpoint) => {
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
