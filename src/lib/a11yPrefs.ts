/* © 2026 EndsideOut, Inc. All rights reserved. */
// Player accessibility preferences, kept in localStorage so they last between games.
//   soundOn      – mascot voice, read-aloud and sound effects (WCAG 1.4.2)
//   noTimeLimit  – countdown timers stop, so a student can take as long as they need (WCAG 2.2.1)
import { useSyncExternalStore } from "react";

export interface A11yPrefs {
  soundOn: boolean;
  noTimeLimit: boolean;
}

const STORAGE_KEY = "endsideout-a11y-prefs";
const DEFAULTS: A11yPrefs = { soundOn: true, noTimeLimit: false };

function load(): A11yPrefs {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch (_) { /* storage blocked or bad JSON: fall back to defaults */ }
  return DEFAULTS;
}

let prefs: A11yPrefs = typeof window === "undefined" ? DEFAULTS : load();
const listeners = new Set<() => void>();

export function getA11yPrefs(): A11yPrefs {
  return prefs;
}

export function setA11yPrefs(patch: Partial<A11yPrefs>) {
  prefs = { ...prefs, ...patch };
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs)); } catch (_) { /* ignore */ }
  listeners.forEach(l => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useA11yPrefs(): A11yPrefs {
  return useSyncExternalStore(subscribe, getA11yPrefs, () => DEFAULTS);
}
