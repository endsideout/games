/* © 2026 EndsideOut, Inc. All rights reserved. */
// Helpers that make custom game pieces work with a keyboard and screen readers (WCAG 2.1.1, 4.1.2).
import type React from "react";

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
