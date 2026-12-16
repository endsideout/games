/* © 2026 EndsideOut, Inc. All rights reserved. */
// Helpers that make custom game pieces work with a keyboard and screen readers (WCAG 2.1.1, 4.1.2).
import type React from "react";
import { useEffect, useRef } from "react";

interface PressableOptions {
  label?: string;      // accessible name, when the visible content is not enough (e.g. only an emoji)
  pressed?: boolean;   // for pieces that stay selected, such as "picked up" in pick-then-place
  disabled?: boolean;
}

// Props for a <div> (or other element) that acts like a button: focusable with Tab,
// activated with Enter or Space, and announced as a button.
// Spread it onto the element in place of its onClick.
export function pressable(onActivate: () => void, opts: PressableOptions = {}) {
  const { label, pressed, disabled } = opts;
  return {
    role: "button",
    tabIndex: disabled ? -1 : 0,
    "aria-label": label,
    "aria-pressed": pressed,
    "aria-disabled": disabled || undefined,
    onClick: () => { if (!disabled) onActivate(); },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (disabled) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onActivate();
      }
    },
  } as const;
}

// Returns a ref for a heading (or other element) that should receive focus each time `key`
// changes, e.g. the question heading when a quiz moves to its next round. Without this, keyboard
// and screen-reader users stay on the answer they just picked, which now belongs to the new round
// (WCAG 2.4.3). Not run on first render: the page's own focus handling covers that.
export function useFocusOnChange<T extends HTMLElement>(key: unknown, active = true) {
  const ref = useRef<T>(null);
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return; }
    const el = ref.current;
    if (!active || !el) return;
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: false });
  }, [key, active]);
  return ref;
}
