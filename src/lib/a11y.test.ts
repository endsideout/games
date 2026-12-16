/* © 2026 EndsideOut, Inc. All rights reserved. */
import { describe, expect, it, vi } from "vitest";
import { pressable } from "./a11y";

const key = (k: string) => ({ key: k, preventDefault: vi.fn() }) as unknown as React.KeyboardEvent;

describe("pressable", () => {
  it("makes an element a focusable, named button", () => {
    const p = pressable(() => {}, { label: "Apple: add to the plate", pressed: true });
    expect(p.role).toBe("button");
    expect(p.tabIndex).toBe(0);
    expect(p["aria-label"]).toBe("Apple: add to the plate");
    expect(p["aria-pressed"]).toBe(true);
    expect(p["aria-disabled"]).toBeUndefined();
  });

  it("activates on click, Enter and Space, and stops Space from scrolling", () => {
    const fn = vi.fn();
    const p = pressable(fn);
    p.onClick();
    const enter = key("Enter");
    const space = key(" ");
    p.onKeyDown(enter);
    p.onKeyDown(space);
    expect(fn).toHaveBeenCalledTimes(3);
    expect(enter.preventDefault).toHaveBeenCalled();
    expect(space.preventDefault).toHaveBeenCalled();
  });

  it("ignores other keys", () => {
    const fn = vi.fn();
    const p = pressable(fn);
    for (const k of ["Tab", "a", "Escape", "ArrowDown"]) p.onKeyDown(key(k));
    expect(fn).not.toHaveBeenCalled();
  });

  it("does nothing when disabled and leaves the Tab order", () => {
    const fn = vi.fn();
    const p = pressable(fn, { disabled: true });
    expect(p.tabIndex).toBe(-1);
    expect(p["aria-disabled"]).toBe(true);
    p.onClick();
    p.onKeyDown(key("Enter"));
    expect(fn).not.toHaveBeenCalled();
  });
});
