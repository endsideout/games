/* © 2026 EndsideOut, Inc. All rights reserved. */
// Low-time warning that does not rely on colour (WCAG 1.4.1 Use of Color, 508 302.3).
// Timers turn red near the end; this adds a ⚠ symbol to the visible time and, once, a spoken
// "Hurry" message for screen-reader users. Nothing happens when "No time limit" is on.
import { useEffect } from "react";
import { announce } from "./announce";
import { useA11yPrefs } from "./a11yPrefs";

export const LOW_TIME_SYMBOL = "⚠️";

// Text shown in place of the time: "⚠️ 9s" once the timer is at or below lowAt seconds
export function lowTimeText(timeLeft: number, lowAt: number, shown: string = `${timeLeft}s`): string {
  return timeLeft > 0 && timeLeft <= lowAt ? `${LOW_TIME_SYMBOL} ${shown}` : shown;
}

// Announces "Hurry! N seconds left." the moment the countdown reaches lowAt
export function useLowTimeWarning(timeLeft: number, lowAt: number): void {
  const { noTimeLimit } = useA11yPrefs();
  useEffect(() => {
    if (!noTimeLimit && timeLeft === lowAt && lowAt > 0) {
      announce(`Hurry! ${lowAt} seconds left.`);
    }
  }, [timeLeft, lowAt, noTimeLimit]);
}
