/* © 2026 EndsideOut, Inc. All rights reserved. */
import { describe, expect, it } from "vitest";
import { lowTimeText } from "./lowTime";

describe("lowTimeText", () => {
  it("adds a warning symbol at or below the low-time mark", () => {
    expect(lowTimeText(10, 10)).toBe("⚠️ 10s");
    expect(lowTimeText(3, 10)).toBe("⚠️ 3s");
  });
  it("leaves the time alone above the mark and at zero", () => {
    expect(lowTimeText(11, 10)).toBe("11s");
    expect(lowTimeText(0, 10)).toBe("0s");
  });
  it("keeps a custom format", () => {
    expect(lowTimeText(25, 30, "0:25")).toBe("⚠️ 0:25");
  });
});
