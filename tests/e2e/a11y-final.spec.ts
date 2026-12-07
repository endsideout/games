/* © 2026 EndsideOut, Inc. All rights reserved. */
// End-to-end checks for the last WCAG 2.1 AA items on the /accessibility schedule:
// 1.3.5 input purpose, 3.3.1–3.3.3 form errors, 2.4.5 multiple ways, 2.5.3 label in name,
// 1.4.11 non-text contrast, 2.4.7 focus visible, 2.4.2 page titles, 1.4.1 colour-only timer cues.
import { createRequire } from "node:module";
import { expect, test, type Page } from "@playwright/test";

const require = createRequire(import.meta.url);
const AXE_PATH = require.resolve("axe-core/axe.min.js");
const profileStorageKey = "endsideout-player-profile";

async function withProfile(page: Page) {
  await page.addInitScript((storageKey) => {
    window.localStorage.setItem(storageKey, JSON.stringify({
      name: "Test User", grade: "3", teacherName: "Ms Test",
      schoolName: "Graceland Park", school: "Graceland Park",
    }));
  }, profileStorageKey);
}

// Runs axe-core with only the given rules and returns "rule: target" lines for any violations
async function axeViolations(page: Page, rules: string[]): Promise<string[]> {
  await page.addScriptTag({ path: AXE_PATH });
  return page.evaluate(async (ruleIds) => {
    // @ts-expect-error axe is injected above
    const result = await window.axe.run(document, { runOnly: { type: "rule", values: ruleIds } });
    return result.violations.flatMap((v: { id: string; nodes: { target: string[] }[] }) =>
      v.nodes.map((n) => `${v.id}: ${n.target.join(" ")}`));
  }, rules);
}

test.describe("Player profile form (1.3.5, 3.3.1, 3.3.2, 3.3.3)", () => {
  test("fields have labels, autocomplete tokens and required markup", async ({ page }) => {
    await page.goto("/player-info");
    const name = page.getByLabel(/student name/i);
    await expect(name).toHaveAttribute("autocomplete", "name");
    await expect(name).toHaveAttribute("aria-required", "true");
    await expect(page.getByLabel(/school name/i)).toHaveAttribute("autocomplete", "organization");
    await expect(page.getByLabel(/^grade/i)).toBeVisible();
    await expect(page.getByLabel(/teacher name/i)).toBeVisible();
    await expect(page.getByText("All fields are required.")).toBeVisible();
    expect(await axeViolations(page, ["label", "autocomplete-valid", "color-contrast"])).toEqual([]);
  });

  test("empty submit shows text errors tied to each field and focuses the first", async ({ page }) => {
    await page.goto("/player-info");
    await page.getByTestId("player-profile-submit").click();

    const summary = page.getByTestId("player-profile-errors");
    await expect(summary).toHaveAttribute("role", "alert");
    await expect(summary).toContainText("4 fields need fixing");

    const name = page.getByLabel(/student name/i);
    await expect(name).toBeFocused();
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(name).toHaveAccessibleDescription(/enter your name, for example/i);
    await expect(page.getByLabel(/^grade/i)).toHaveAccessibleDescription(/choose your grade/i);

    // Fixing a field clears its message straight away
    await name.fill("Maya Lee");
    await expect(name).not.toHaveAttribute("aria-invalid", "true");
    await expect(summary).toContainText("3 fields need fixing");

    // The links in the summary move focus to the field
    await summary.getByRole("link", { name: /teacher's name/i }).click();
    await expect(page.getByLabel(/teacher name/i)).toBeFocused();
    expect(await axeViolations(page, ["aria-valid-attr-value", "color-contrast", "label"])).toEqual([]);
  });

  test("a blank-looking name made of spaces is rejected", async ({ page }) => {
    await page.goto("/player-info");
    await page.getByLabel(/student name/i).fill("   ");
    await page.getByLabel(/^grade/i).selectOption("3");
    await page.getByLabel(/teacher name/i).fill("Ms Brown");
    await page.getByLabel(/school name/i).selectOption("Arundel");
    await page.getByTestId("player-profile-submit").click();
    await expect(page.getByTestId("player-profile-errors")).toContainText("1 field needs fixing");
    await expect(page.getByLabel(/student name/i)).toBeFocused();
  });

  test("admin sign-in fields identify their purpose", async ({ page }) => {
    await page.goto("/admin/login");
    await expect(page.getByLabel(/email/i)).toHaveAttribute("autocomplete", "email");
    await expect(page.getByLabel(/password/i)).toHaveAttribute("autocomplete", "current-password");
  });
});

test.describe("A second way to find games (2.4.5)", () => {
  test("every page links to the All games list from the footer", async ({ page }) => {
    await withProfile(page);
    for (const path of ["/", "/know-your-health/module-3", "/budgeting-game", "/accessibility"]) {
      await page.goto(path);
      const footerNav = page.getByRole("contentinfo").getByRole("navigation", { name: "Site" });
      await expect(footerNav.getByRole("link", { name: "All games" })).toHaveAttribute("href", "/all-games");
    }
  });

  test("the All games list includes every game route in the app", async ({ page }) => {
    const fs = await import("node:fs");
    const app = fs.readFileSync(new URL("../../src/App.tsx", import.meta.url), "utf8");
    // Game routes are the ones wrapped in withGame(...) or withPlayerInfoGate(...)
    const gameRoutes = [...app.matchAll(/path="([^"]+)"\s*element=\{with(?:Game|PlayerInfoGate)\(/g)].map((m) => m[1]);
    expect(gameRoutes.length).toBeGreaterThan(15);

    await withProfile(page);
    await page.goto("/all-games");
    await expect(page.getByRole("heading", { level: 1, name: "All games" })).toBeVisible();
    await expect(page).toHaveTitle("All games | EndsideOut Games");
    const hrefs = await page.getByRole("main").getByRole("listitem").getByRole("link").evaluateAll(
      (links) => links.map((a) => a.getAttribute("href")));
    for (const route of gameRoutes) expect(hrefs, `missing ${route}`).toContain(route);
    expect(hrefs).toContain("/first-paycheck/money-town/index.html");
    expect(await axeViolations(page, ["color-contrast", "heading-order", "label", "list", "listitem", "link-name", "region"])).toEqual([]);
  });

  test("the filter narrows the list and announces how many match", async ({ page }) => {
    await withProfile(page);
    await page.goto("/all-games");
    const search = page.getByRole("searchbox", { name: "Find a game" });
    await search.fill("budget");
    await expect(page.getByRole("status")).toHaveText('1 game match "budget"');
    await page.getByRole("link", { name: "Budgeting Jars" }).click();
    await expect(page).toHaveURL(/\/budgeting-game$/);

    await page.goto("/all-games");
    await page.getByRole("searchbox", { name: "Find a game" }).fill("zzz");
    await expect(page.getByText(/No games match/)).toBeVisible();
  });
});

// Returns controls whose aria-label does not contain the first line of their visible text
async function labelInNameProblems(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const norm = (s: string) => s.toLowerCase()
      .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, " ")
      .replace(/[^\p{L}\p{N}%$]+/gu, " ").trim();
    const problems: string[] = [];
    for (const el of Array.from(document.querySelectorAll<HTMLElement>("[aria-label]"))) {
      const role = el.getAttribute("role") ?? el.tagName.toLowerCase();
      if (!/^(button|a|link|checkbox|radio|tab|switch|gridcell|input|select|summary)$/.test(role)) continue;
      const box = el.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) continue;
      const firstLine = norm((el.innerText ?? "").split("\n").map((l) => l.trim()).find((l) => norm(l)) ?? "");
      if (firstLine.length < 2) continue;
      const name = norm(el.getAttribute("aria-label") ?? "");
      if (!name.includes(firstLine)) problems.push(`"${el.getAttribute("aria-label")}" does not include "${firstLine}"`);
    }
    return problems;
  });
}

test.describe("Accessible names include the visible label (2.5.3)", () => {
  const games: [string, RegExp][] = [
    ["/budgeting-game", /^🎮 start game!$/i],
    ["/environmental-wellbeing/eco-fix-it", /start sorting/i],
    ["/fruit-vegetable-matching-game", /start game/i],
    ["/skills-jobs-sort", /start sorting/i],
    ["/healthy-plate", /build my plate/i],
    ["/study-habits-game", /start|let's go|play/i],
    ["/surya-namaskar", /^start!/i],
    ["/principle-of-relationship-pair-matching-game", /start playing/i],
  ];
  for (const [path, start] of games) {
    test(`controls on ${path} say what they show`, async ({ page }) => {
      await withProfile(page);
      await page.goto(path);
      expect(await labelInNameProblems(page)).toEqual([]);
      const button = page.getByRole("button", { name: start }).first();
      await button.click();
      await page.waitForTimeout(500);
      expect(await labelInNameProblems(page)).toEqual([]);
    });
  }

  test("drop zones start with the zone's visible name", async ({ page }) => {
    await withProfile(page);
    await page.goto("/budgeting-game");
    await page.getByRole("button", { name: /^🎮 start game!$/i }).click();
    await expect(page.getByRole("button", { name: /^Needs: put .+ in this jar$/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Wants: put .+ in this jar$/ })).toBeVisible();
    // Voice-control users say the visible word; it must match the start of the name
    await expect(page.getByRole("button", { name: "Needs", exact: false }).first()).toBeVisible();
  });
});

// Contrast ratio between two "rgb(r, g, b)" strings
function contrast(a: string, b: string): number {
  const lum = (c: string) => {
    const [r, g, bl] = (c.match(/\d+(\.\d+)?/g) ?? ["0", "0", "0"]).slice(0, 3).map(Number).map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

test.describe("Focus is always visible (2.4.7, 1.4.11)", () => {
  for (const path of ["/", "/social-wellbeing", "/challenge-quiz", "/player-info", "/all-games", "/budgeting-game"]) {
    test(`every control on ${path} shows a two-tone focus ring`, async ({ page }) => {
      if (path !== "/player-info") await withProfile(page);
      await page.goto(path);
      const seen = new Set<string>();
      for (let i = 0; i < 25; i++) {
        await page.keyboard.press("Tab");
        await page.waitForTimeout(700); // let transition-all (up to 500ms) finish on buttons that animate
        const ring = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el || el === document.body) return null;
          const s = getComputedStyle(el);
          return {
            name: (el.getAttribute("aria-label") ?? el.innerText ?? el.tagName).trim().slice(0, 40),
            style: s.outlineStyle, width: parseFloat(s.outlineWidth), color: s.outlineColor,
            inner: (s.boxShadow.match(/rgba?\([^)]+\) 0px 0px 0px 2px/) ?? [""])[0],
            // The first solid background behind the control (null if a gradient or image comes first)
            behind: (() => {
              for (let n = el.parentElement; n; n = n.parentElement) {
                const ns = getComputedStyle(n);
                if (ns.backgroundImage !== "none") return null;
                if (!/rgba\(.*, 0\)$/.test(ns.backgroundColor) && ns.backgroundColor !== "transparent") return ns.backgroundColor;
              }
              return "rgb(255, 255, 255)";
            })(),
          };
        });
        if (!ring || seen.has(ring.name)) continue;
        seen.add(ring.name);
        expect(ring.style, `outline on "${ring.name}"`).toBe("solid");
        expect(ring.width, `outline width on "${ring.name}"`).toBeGreaterThanOrEqual(2);
        expect(contrast(ring.color, "rgb(255, 255, 255)")).toBeGreaterThanOrEqual(3);
        // Either the white inner band is there (dark + white always contrast with one of them),
        // or the control sits on a plain background that the dark ring contrasts with
        const ok = ring.inner.includes("rgb(255, 255, 255)") ||
          (ring.behind !== null && contrast(ring.color, ring.behind) >= 3);
        expect(ok, `focus ring on "${ring.name}" (behind: ${ring.behind})`).toBe(true);
      }
      expect(seen.size).toBeGreaterThan(2);
    });
  }

  test("text fields have a 3:1 border so you can see where to type", async ({ page }) => {
    await page.goto("/player-info");
    for (const field of [page.getByLabel(/student name/i), page.getByLabel(/^grade/i), page.getByLabel(/teacher name/i), page.getByLabel(/school name/i)]) {
      const border = await field.evaluate((el) => getComputedStyle(el).borderTopColor);
      expect(contrast(border, "rgb(255, 255, 255)")).toBeGreaterThanOrEqual(3);
    }
    await page.goto("/admin/login");
    for (const field of [page.getByLabel(/email/i), page.getByLabel(/password/i)]) {
      const border = await field.evaluate((el) => getComputedStyle(el).borderTopColor);
      expect(contrast(border, "rgb(255, 255, 255)")).toBeGreaterThanOrEqual(3);
    }
  });
});

test.describe("Low time is not shown by colour alone (1.4.1, 508 302.3)", () => {
  test("the timer gets a warning symbol and a spoken warning near the end", async ({ page }) => {
    await page.clock.install();
    await withProfile(page);
    await page.goto("/healthy-plate");
    await page.getByRole("button", { name: /build my plate/i }).click();
    await expect(page.getByText(/⏱️ 90s/)).toBeVisible();
    await expect(page.getByText(/⚠️/)).toHaveCount(0);

    await page.clock.runFor(80_000);
    await expect(page.getByText("⏱️ ⚠️ 10s")).toBeVisible();
    await expect(page.getByTestId("sr-announcer").filter({ hasText: "Hurry! 10 seconds left." })).toHaveCount(1);
  });

  test("no warning when No time limit is on", async ({ page }) => {
    await page.clock.install();
    await page.addInitScript(() => localStorage.setItem("endsideout-a11y-prefs", JSON.stringify({ noTimeLimit: true, soundOn: true })));
    await withProfile(page);
    await page.goto("/healthy-plate");
    await page.getByRole("button", { name: /build my plate/i }).click();
    await page.clock.runFor(85_000);
    await expect(page.getByText(/No limit/)).toBeVisible();
    await expect(page.getByText(/⚠️/)).toHaveCount(0);
  });
});

test.describe("Every page has its own title (2.4.2)", () => {
  test("titles are descriptive and different on every route", async ({ page }) => {
    test.setTimeout(120_000);
    const fs = await import("node:fs");
    const app = fs.readFileSync(new URL("../../src/App.tsx", import.meta.url), "utf8");
    const routes = [...app.matchAll(/path="([^"]+)"/g)].map((m) => m[1])
      .filter((r) => r !== "/" && !r.startsWith("/admin") && r !== "/player-info" && r !== "*");
    await withProfile(page);
    const titles = new Map<string, string>();
    for (const route of routes) {
      await page.goto(route);
      await expect.poll(() => page.title(), { message: `title on ${route}` }).not.toBe("EndsideOut Games");
      const title = await page.title();
      expect(title, `title on ${route}`).toMatch(/^.{3,} \| EndsideOut Games$/);
      titles.set(route, title);
    }
    expect(titles.size).toBeGreaterThan(40);
    const seen = new Map<string, string>();
    for (const [route, title] of titles) {
      expect(seen.get(title), `${route} and ${seen.get(title)} share "${title}"`).toBeUndefined();
      seen.set(title, route);
    }
  });
});

test.describe("Instructions don't rely on position or dragging alone (1.3.3, 3.3.2)", () => {
  const pages: [string, RegExp][] = [
    ["/sometimes-anytime-food", /drag, or tap sometimes or anytime/i],
    ["/budgeting-game", /drag or tap each item/i],
    ["/skills-jobs-sort", /or tap the career/i],
    ["/environmental-wellbeing/planet-protector", /or tap a good action/i],
    ["/know-your-health/module-1", /drag or tap each food/i],
    ["/intellectual-wellbeing", /drag or tap each habit/i],
  ];
  for (const [path, text] of pages) {
    test(`${path} tells players they can tap`, async ({ page }) => {
      await withProfile(page);
      await page.goto(path);
      await expect(page.getByText(text).first()).toBeVisible();
      await expect(page.getByText(/from the right|on the left|step above/i)).toHaveCount(0);
    });
  }
});

test.describe("Results screens have readable text (1.4.3)", () => {
  test("Sometimes or Anytime: play to the end, then no contrast failures", async ({ page }) => {
    await withProfile(page);
    await page.clock.install();
    await page.goto("/sometimes-anytime-food");
    await page.clock.runFor(1500);
    expect(await axeViolations(page, ["color-contrast"])).toEqual([]);
    const zones = page.getByRole("button", { name: /^(← )?(Sometimes|Anytime)/ });
    for (let i = 0; i < 60 && (await zones.count()); i++) {
      await zones.nth(i % 2).click({ timeout: 1000 }).catch(() => {});
      await page.clock.runFor(1500);
    }
    await page.clock.runFor(120_000);
    await expect(page.getByRole("heading", { name: /keep practicing|great|well done|awesome|amazing/i }).first()).toBeVisible();
    expect(await axeViolations(page, ["color-contrast"])).toEqual([]);
  });
});
