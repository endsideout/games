/* © 2026 EndsideOut, Inc. All rights reserved. */
// App-wide accessibility plumbing:
//   SkipLink        – "Skip to main content", the first thing keyboard users reach (WCAG 2.4.1)
//   MainContent     – the <main> landmark every page renders inside (WCAG 1.3.1 / 2.4.1)
//   RouteTitle      – a browser tab title per page, taken from the page's main heading (WCAG 2.4.2)
//   FocusRescue     – when the focused button disappears (e.g. "Start" swaps to the game),
//                     focus moves to the new heading instead of falling back to the page top (WCAG 2.4.3)
//   FallbackHeading – many game screens drop their visible title once play starts; this keeps a
//                     screen-reader-only <h1> with the game's name on those screens (WCAG 1.3.1 / 2.4.6)
import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

export const MAIN_ID = "main-content";
const SITE_NAME = "EndsideOut Games";

// Pages inside a course often have short headings ("Module 1", "Set 1"). Adding the course name keeps
// every tab title unique and descriptive (WCAG 2.4.2), e.g. "Set 1 – Know Your Health | EndsideOut Games".
const SECTIONS: [string, string][] = [
  ["/know-your-health/", "Know Your Health"],
  ["/3d-wellness/", "3D Wellness"],
];

export function SkipLink(): React.JSX.Element {
  return (
    <a
      href={`#${MAIN_ID}`}
      onClick={(e) => {
        e.preventDefault();
        document.getElementById(MAIN_ID)?.focus();
      }}
      className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[10000] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-bold focus:text-[#005d5b] focus:shadow-lg focus:outline focus:outline-2 focus:outline-[#005d5b]"
    >
      Skip to main content
    </a>
  );
}

export function MainContent({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <main id={MAIN_ID} tabIndex={-1} className="outline-none">
      <FallbackHeading />
      {children}
    </main>
  );
}

// Removes emoji and extra spaces so titles read cleanly
function cleanHeading(text: string): string {
  return text
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

function FallbackHeading(): React.JSX.Element | null {
  const { pathname } = useLocation();
  const [title, setTitle] = useState("");     // last real page heading seen on this route
  const [needed, setNeeded] = useState(false); // true while the page shows no <h1> of its own

  useEffect(() => {
    setTitle("");
    setNeeded(false);
    const main = document.getElementById(MAIN_ID);
    if (!main) return;
    const check = () => {
      const real = main.querySelector("h1:not([data-fallback-heading])");
      if (real) {
        const text = cleanHeading(real.textContent ?? "");
        if (text) setTitle(text);
        setNeeded(false);
      } else {
        setNeeded(true);
      }
    };
    check();
    const observer = new MutationObserver(check);
    observer.observe(main, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [pathname]);

  if (!needed || !title) return null;
  return <h1 data-fallback-heading className="sr-only">{title}</h1>;
}

export function RouteTitle(): null {
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname.startsWith("/admin")) return; // the dashboard sets its own title
    let tries = 0;
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      const h1 = document.querySelector(`#${MAIN_ID} h1`);
      const heading = h1 ? cleanHeading(h1.textContent ?? "") : "";
      if (heading && heading !== SITE_NAME) {
        const section = SECTIONS.find(([prefix]) => pathname.startsWith(prefix))?.[1];
        const withSection = section && !heading.includes(section) ? `${heading} – ${section}` : heading;
        document.title = `${withSection} | ${SITE_NAME}`;
      } else if (heading === SITE_NAME || tries >= 10) {
        document.title = SITE_NAME;
      } else {
        tries += 1;
        timer = setTimeout(update, 100); // heading may render a moment later
      }
    };
    update();
    return () => clearTimeout(timer);
  }, [pathname]);

  return null;
}

export function FocusRescue(): null {
  useEffect(() => {
    const main = document.getElementById(MAIN_ID);
    if (!main) return;
    let lastFocused: Element | null = null;

    // Only track focus inside the page content; the mascot and banner manage their own
    const onFocusIn = (e: FocusEvent) => {
      const el = e.target as Element;
      lastFocused = main.contains(el) && el !== main ? el : null;
    };

    const observer = new MutationObserver(() => {
      const active = document.activeElement;
      const lost = !active || active === document.body;
      if (!lost || !lastFocused || lastFocused.isConnected) return;
      lastFocused = null;
      // Prefer the screen's heading, so screen readers announce where the player is now
      const target = main.querySelector<HTMLElement>("h1, h2") ?? main;
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: false });
    });

    document.addEventListener("focusin", onFocusIn);
    observer.observe(main, { childList: true, subtree: true });
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      observer.disconnect();
    };
  }, []);

  return null;
}
