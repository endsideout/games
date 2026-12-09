/* © 2026 EndsideOut, Inc. All rights reserved. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

interface FakeEl { attrs: Record<string, string>; style: Record<string, string>; textContent: string; setAttribute(k: string, v: string): void }

let appended: FakeEl[];

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  appended = [];
  vi.stubGlobal("document", {
    createElement: (): FakeEl => ({
      attrs: {}, style: {}, textContent: "",
      setAttribute(k, v) { this.attrs[k] = v; },
    }),
    body: { appendChild: (el: FakeEl) => { appended.push(el); } },
  });
});

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("announce", () => {
  it("adds two hidden polite live regions once, when the app loads", async () => {
    const { initAnnouncer } = await import("./announce");
    initAnnouncer();
    initAnnouncer();
    expect(appended).toHaveLength(2);
    for (const el of appended) {
      expect(el.attrs["aria-live"]).toBe("polite");
      expect(el.attrs["aria-atomic"]).toBe("true");
      expect(el.style.position).toBe("absolute");
      expect(el.style.width).toBe("1px");
    }
  });

  it("puts the text in a region after a short delay", async () => {
    const { announce } = await import("./announce");
    announce("Correct!");
    expect(appended.map(e => e.textContent)).toEqual(["", ""]);
    vi.advanceTimersByTime(60);
    expect(appended.map(e => e.textContent)).toContain("Correct!");
  });

  it("switches regions so the same message is read twice", async () => {
    const { announce } = await import("./announce");
    announce("Correct!");
    vi.advanceTimersByTime(60);
    announce("Correct!");
    vi.advanceTimersByTime(60);
    expect(appended[0].textContent).toBe("");
    expect(appended[1].textContent).toBe("Correct!");
  });

  it("ignores empty text", async () => {
    const { announce } = await import("./announce");
    announce("   ");
    vi.advanceTimersByTime(60);
    expect(appended).toHaveLength(0);
  });
});
