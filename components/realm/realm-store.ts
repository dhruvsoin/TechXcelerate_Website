"use client";

import { useSyncExternalStore } from "react";

/**
 * Tiny shared state for the realm. Scroll updates write here only when something
 * actually changes (active event, arrival, discoveries), so React re-renders stay rare.
 */
export type RealmStage = "hero" | "fade" | "map" | "travel" | "finale";
export type RealmState = {
  stage: RealmStage;
  /** Index into EVENTS of the event being travelled to / shown, or -1. */
  active: number;
  /** True once the camera has arrived at the active event. */
  arrived: boolean;
  /** Number of events discovered so far (in route order). */
  discovered: number;
  /** Event index hovered via sidebar or castle marker, or -1. */
  hover: number;
  /** Whether the hovered event was triggered directly on the castle marker (shows parchment tooltip). */
  hoverFromMap: boolean;
  /** True once Phase II kingdom awakening completes (castles & lights awake). */
  awakened: boolean;
  detailsOpen: boolean;
  /** Event slug currently running the cinematic castle-to-parchment page transition, or null. */
  transitionSlug: string | null;
};

let state: RealmState = {
  stage: "hero",
  active: -1,
  arrived: false,
  discovered: 0,
  hover: -1,
  hoverFromMap: false,
  awakened: false,
  detailsOpen: false,
  transitionSlug: null,
};
const listeners = new Set<() => void>();

export const realmStore = {
  get: () => state,
  set(patch: Partial<RealmState>) {
    let changed = false;
    for (const k in patch) {
      const key = k as keyof RealmState;
      if (state[key] !== patch[key]) changed = true;
    }
    if (!changed) return;
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

const serverState = state;
export function useRealm<T>(select: (s: RealmState) => T): T {
  return useSyncExternalStore(realmStore.subscribe, () => select(state), () => select(serverState));
}

/**
 * Where the map camera is looking (map fractions, 0–1). Written by the camera controller on every
 * move and read by the live compass and MapLife canvas each frame — a plain object so React never re-renders.
 */
export const realmCamera = {
  u: 0.5,
  v: 0.5,
  z: 1,
  /** Where the map sits on the stage, in CSS px: offset and on-screen size (for screen-space effects). */
  tx: 0,
  ty: 0,
  ws: 1,
  hs: 1,
  vw: 1,
  vh: 1,
  /** How much of the golden path has been drawn, 0–1 (the lantern procession only walks that part). */
  path: 0,
};

const camListeners = new Set<() => void>();
export function notifyRealmCamera() {
  camListeners.forEach((fn) => fn());
}
export function subscribeRealmCamera(fn: () => void) {
  camListeners.add(fn);
  return () => {
    camListeners.delete(fn);
  };
}

/** Actions are provided by the experience once its timeline exists. */
export const realmActions = {
  goToEvent: (i: number) => {
    void i;
  },
  enterEventDecree: (index: number, slug: string) => {
    void index;
    void slug;
  },
  inspectZoom: (z: number, eventIndex?: number) => {
    void z;
    void eventIndex;
  },
  openDetails: () => realmStore.set({ detailsOpen: true }),
  closeDetails: () => realmStore.set({ detailsOpen: false }),
};
