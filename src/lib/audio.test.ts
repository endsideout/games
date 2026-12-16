/* © 2026 EndsideOut, Inc. All rights reserved. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const announced: string[] = [];
vi.mock("./announce", () => ({ announce: (t: string) => { announced.push(t); } }));

let synth: { speaking: boolean; pending: boolean; speak: ReturnType<typeof vi.fn>; cancel: ReturnType<typeof vi.fn>; getVoices: () => unknown[] };
let audios: { src: string; play: ReturnType<typeof vi.fn>; pause: ReturnType<typeof vi.fn> }[];

async function load(soundOn: boolean) {
  vi.resetModules();
  const store: Record<string, string> = { "endsideout-a11y-prefs": JSON.stringify({ soundOn, noTimeLimit: false }) };
  synth = { speaking: false, pending: false, speak: vi.fn(), cancel: vi.fn(), getVoices: () => [] };
  audios = [];
  vi.stubGlobal("window", {
    localStorage: { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; } },
    speechSynthesis: synth,
  });
  vi.stubGlobal("SpeechSynthesisUtterance", class { constructor(public text: string) {} });
  vi.stubGlobal("Audio", class {
    play = vi.fn(() => Promise.resolve());
    pause = vi.fn();
    currentTime = 0;
    addEventListener = vi.fn();
    constructor(public src: string) { audios.push(this as never); }
  });
  return import("./audio");
}

beforeEach(() => { announced.length = 0; vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("audio with sound off", () => {
  it("sends spoken text to the screen-reader announcer instead of speaking", async () => {
    const { speak } = await load(false);
    const onEnd = vi.fn();
    speak("Drag each food into the right group", onEnd);
    expect(synth.speak).not.toHaveBeenCalled();
    expect(announced).toEqual(["Drag each food into the right group"]);
    vi.advanceTimersByTime(4000);
    expect(onEnd).toHaveBeenCalledWith(false);
  });

  it("does not play clips but still lets the game continue", async () => {
    const { playClip } = await load(false);
    const onEnd = vi.fn();
    playClip("/audio/hello.mp3", { onEnd });
    vi.advanceTimersByTime(1);
    expect(audios).toHaveLength(0);
    expect(onEnd).toHaveBeenCalledWith(false);
  });
});

describe("audio with sound on", () => {
  it("speaks through the browser voice", async () => {
    const { speak } = await load(true);
    speak("Hello");
    expect(synth.speak).toHaveBeenCalledTimes(1);
    expect(announced).toEqual([]);
  });

  it("turning sound off stops what is playing and saves the setting", async () => {
    const { speak, setSoundOn } = await load(true);
    const { getA11yPrefs } = await import("./a11yPrefs");
    const onEnd = vi.fn();
    speak("A long instruction", onEnd);
    setSoundOn(false);
    expect(synth.cancel).toHaveBeenCalled();
    expect(onEnd).toHaveBeenCalledWith(true);
    expect(getA11yPrefs().soundOn).toBe(false);
  });

  it("a new line interrupts the one before it, so voices never overlap", async () => {
    const { speak } = await load(true);
    const first = vi.fn();
    speak("First", first);
    speak("Second");
    expect(first).toHaveBeenCalledWith(true);
  });
});
