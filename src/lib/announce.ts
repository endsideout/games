/* © 2026 EndsideOut, Inc. All rights reserved. */
// Screen-reader announcer: a visually hidden live region shared by the whole app.
// Use announce() for feedback that is otherwise only shown visually
// ("Correct!", score changes, "Time's up") so screen readers read it out (WCAG 4.1.2 / 4.1.3).

let regions: [HTMLElement, HTMLElement] | null = null;
let flip = 0;

function makeRegion(): HTMLElement {
  const el = document.createElement("div");
  el.setAttribute("aria-live", "polite");
  el.setAttribute("aria-atomic", "true");
  el.setAttribute("data-testid", "sr-announcer");
  // Visually hidden but still read by screen readers
  Object.assign(el.style, {
    position: "absolute", width: "1px", height: "1px", padding: "0", margin: "-1px",
    overflow: "hidden", clip: "rect(0, 0, 0, 0)", whiteSpace: "nowrap", border: "0",
  });
  document.body.appendChild(el);
  return el;
}

function ensureRegions(): [HTMLElement, HTMLElement] {
  regions ??= [makeRegion(), makeRegion()];
  return regions;
}

// Add the regions to the page when the app loads. Some screen readers (VoiceOver especially)
// miss the first message sent to a live region that was only just added.
export function initAnnouncer() {
  if (typeof document === "undefined") return;
  ensureRegions();
}

// Two regions used in turn, so announcing the same text twice is still read out
export function announce(text: string) {
  if (typeof document === "undefined" || !text.trim()) return;
  const [a, b] = ensureRegions();
  const next = flip === 0 ? a : b;
  const prev = flip === 0 ? b : a;
  flip = 1 - flip;
  prev.textContent = "";
  next.textContent = "";
  // Let the empty state land first, then set the text
  setTimeout(() => { next.textContent = text; }, 50);
}
