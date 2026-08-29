"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/**
 * zustand persist rehydrates after mount, so the first SSR render and the
 * first client render must match. Returns false on the server/hydration
 * render and true once the client has taken over.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
