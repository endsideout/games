/* © 2026 EndsideOut, Inc. All rights reserved. */
import { afterEach, describe, expect, it, vi } from "vitest";

const KEY = "endsideout-a11y-prefs";

function fakeStorage(initial: Record<string, string> = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k: string) => data[k] ?? null,
    setItem: (k: string, v: string) => { data[k] = v; },
  };
}

async function load(storage: ReturnType<typeof fakeStorage> | { getItem: () => never; setItem: () => never }) {
  vi.resetModules();
  vi.stubGlobal("window", { localStorage: storage });
  return import("./a11yPrefs");
}

afterEach(() => vi.unstubAllGlobals());

describe("a11y preferences", () => {
  it("defaults to sound on and the timer on", async () => {
    const { getA11yPrefs } = await load(fakeStorage());
    expect(getA11yPrefs()).toEqual({ soundOn: true, noTimeLimit: false });
  });

  it("reads saved settings, filling in anything missing", async () => {
    const { getA11yPrefs } = await load(fakeStorage({ [KEY]: JSON.stringify({ noTimeLimit: true }) }));
    expect(getA11yPrefs()).toEqual({ soundOn: true, noTimeLimit: true });
  });

  it("falls back to defaults when the saved value is broken or storage is blocked", async () => {
    expect((await load(fakeStorage({ [KEY]: "{not json" }))).getA11yPrefs()).toEqual({ soundOn: true, noTimeLimit: false });
    const blocked = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } };
    const mod = await load(blocked);
    expect(mod.getA11yPrefs()).toEqual({ soundOn: true, noTimeLimit: false });
    expect(() => mod.setA11yPrefs({ soundOn: false })).not.toThrow();
    expect(mod.getA11yPrefs().soundOn).toBe(false);
  });

  it("saves changes so they last between games", async () => {
    const storage = fakeStorage();
    const { setA11yPrefs, getA11yPrefs } = await load(storage);
    setA11yPrefs({ noTimeLimit: true });
    setA11yPrefs({ soundOn: false });
    expect(getA11yPrefs()).toEqual({ soundOn: false, noTimeLimit: true });
    expect(JSON.parse(storage.data[KEY])).toEqual({ soundOn: false, noTimeLimit: true });
  });
});
