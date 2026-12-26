/**
 * Helpers to enforce strict top-to-bottom progressive loading & rendering order.
 * Shared across Server queries/APIs and Client components ('use client').
 */

/**
 * Server/async sequential execution: starts `load()` ONLY after `above` settles.
 * If `above` rejects, lower queries still execute cleanly so one failed box does not block the rest.
 */
export function afterAbove<T>(above: Promise<unknown>, load: () => Promise<T>): Promise<T> {
  return above.catch(() => null).then(load);
}

/**
 * Parallel execution with ordered settlement: `mine` runs in parallel with `above`,
 * but resolves strictly after `above` settles.
 */
export function inOrder<T>(above: Promise<unknown>, mine: Promise<T>): Promise<T> {
  return Promise.all([above.catch(() => null), mine]).then(([, data]) => data);
}

/**
 * Client ('use client') top-down render gate:
 * Box at `index` renders real data ONLY when it and every box above it have finished loading.
 */
export function topDown(loading: boolean[]): (index: number) => boolean {
  const firstPending = loading.indexOf(true);
  return (index: number) => firstPending === -1 || index < firstPending;
}
