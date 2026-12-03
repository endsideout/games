/* © 2026 EndsideOut, Inc. All rights reserved. */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

/**
 * First Paycheck is two static apps under public/first-paycheck/, served like
 * Spike Lab: outside the router and outside RequirePlayerProfile, because they
 * collect nothing (progress stays in localStorage). These are the Depth 1
 * journeys: each app opens with no profile, Money Town's map links into a world
 * and back, On Your Own starts a season, the copyright notice is on every page,
 * the hub links with plain anchors, and nothing is fetched from another origin.
 */

// The file, not the directory: Vite's dev server answers ".../money-town/" with
// the SPA shell, so the pretty URL would pass in production and fail in CI.
const TOWN = "/first-paycheck/money-town/index.html";
const OWN = "/first-paycheck/on-your-own/index.html";
const COPYRIGHT = "© 2026 EndsideOut, Inc. All rights reserved.";
const profileStorageKey = "endsideout-player-profile";

test.describe("First Paycheck", () => {
  test("Money Town opens with no player profile", async ({ page }) => {
    await page.goto(TOWN);
    await expect(page).toHaveURL(/\/first-paycheck\/money-town\/index\.html$/);
    await expect(page).toHaveTitle(/First Paycheck/);
    await expect(page.getByText(/STARS/i).first()).toBeVisible();
  });

  test("On Your Own opens with no player profile and starts a season", async ({ page }) => {
    await page.goto(OWN);
    await expect(page).toHaveURL(/\/first-paycheck\/on-your-own\/index\.html$/);
    await page.locator('[data-act="goal"][data-id="fund"]').click();
    await page.locator('[data-act="path"][data-id="job"]').click();
    await page.locator('[data-act="startplan"]').click();
    await expect(page.getByText(/Week 1/).first()).toBeVisible();
  });

  test("every world opens and links back to the town", async ({ page }) => {
    for (let w = 1; w <= 6; w++) {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(`/first-paycheck/money-town/world${w}.html`);
      await expect(page).toHaveTitle(/First Paycheck/);
      expect(errors, `world ${w} script errors`).toEqual([]);
      page.removeAllListeners("pageerror");
    }
    // The world's back button returns to the map (it uses a relative URL).
    await page.getByRole("button", { name: "Back to Money Town" }).first().click();
    await expect(page).toHaveURL(/\/first-paycheck\/money-town\/index\.html$/);
  });

  test("the Corner Store starter world is on the map, plays a question and links back", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(TOWN);
    await page.locator('a.play[href="world0.html"]').click();
    await expect(page).toHaveURL(/\/first-paycheck\/money-town\/world0\.html$/);
    await expect(page).toHaveTitle(/Corner Store · First Paycheck/);

    // First visit to a number type shows its intro, then the job's levels.
    await page.locator('[data-a="zone"][data-z="register"]').click();
    await page.locator('[data-a="introok"]').click();
    await page.locator('[data-a="level"][data-l="rookie"]').click();
    await page.locator('[data-a="hop"]').click();
    await page.locator('[data-a="key"][data-k="9"]').click();
    await page.locator('[data-a="submit"]').click();
    await expect(page.locator(".fb")).toBeVisible();
    expect(errors).toEqual([]);

    await page.locator('[data-a="quit"]').click();
    await page.locator('[data-a="map"]').first().click();
    await page.getByRole("link", { name: "Back to Money Town" }).click();
    await expect(page).toHaveURL(/\/first-paycheck\/money-town\/index\.html$/);
  });

  test("the Corner Store works from the keyboard", async ({ page }) => {
    await page.goto("/first-paycheck/money-town/world0.html");
    await page.evaluate(() => localStorage.setItem("fp-w0-progress", JSON.stringify({ z: {}, f: {}, seen: { natural: true }, teacher: true })));
    await page.reload();
    await page.locator('[data-a="zone"][data-z="register"]').focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("h1.crumb")).toBeFocused();

    // Enter presses the focused button instead of submitting an answer.
    await page.locator('[data-a="level"][data-l="rookie"]').focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".story")).toBeFocused();
    await page.locator('[data-a="hop"]').focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".vis .vlabel").last()).toContainText("1 jump");
    await expect(page.locator('[data-a="hop"]')).toBeFocused();

    // The blank number line can be started without a mouse.
    await page.locator('[data-a="quit"]').click();
    await page.locator('[data-a="level"][data-l="pro"]').click();
    await page.locator("#scstart").fill("5");
    await page.keyboard.press("Enter");
    await expect(page.locator(".scratch .vlabel").first()).toContainText("You're on $5");
    await expect(page.locator('.scratch [data-a="sj"]:not([disabled])').first()).toBeFocused();
  });

  test("every Corner Store screen can be listened to, and money words explain themselves", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/first-paycheck/money-town/world0.html");
    await page.evaluate(() => localStorage.setItem("fp-w0-progress", JSON.stringify({ z: {}, f: {}, seen: { natural: true, integers: true }, teacher: true })));
    await page.reload();
    await expect(page.locator('.bubble [data-a="listen"]')).toBeVisible();
    await expect(page.locator('.sechd [data-a="listen"]')).toHaveCount(5);

    await page.locator('[data-a="zone"][data-z="tab"]').click();
    await page.locator('[data-a="level"][data-l="pro"]').click();
    await expect(page.locator('.q > .row [data-a="listen"]')).toBeVisible();
    await expect(page.locator('.trick [data-a="listen"]')).toBeVisible();
    await page.locator('.q > .row [data-a="listen"]').click();
    await expect(page.locator(".story .w").first()).toBeVisible();

    // Tricky money words in a question open a plain-language meaning.
    const word = page.locator(".story .vw").first();
    await expect(word).toBeVisible();
    await word.click();
    await expect(page.locator(".vdef")).toBeVisible();

    await page.locator('[data-a="key"][data-k="1"]').click();
    await page.locator('[data-a="submit"]').click();
    await expect(page.locator('.fb [data-a="listen"]')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("every Ms. Dot line has a recorded clip that loads", async ({ page, request }) => {
    const script = readFileSync(join(process.cwd(), "docs/ms-dot-voice-script.md"), "utf8");
    const ids = [...script.matchAll(/\| \d+ \| `([a-z0-9-]+)` \|/g)].map((m) => m[1]);
    expect(ids).toHaveLength(41);
    for (const id of ids) {
      const res = await request.get(`/first-paycheck/money-town/audio/ms-dot/${id}.mp3`);
      expect(res.status(), id).toBe(200);
      expect((await res.body()).byteLength, id).toBeGreaterThan(4000);
    }
    await page.goto("/first-paycheck/money-town/world0.html");
    const seconds = await page.evaluate(
      () => new Promise<number>((resolve) => {
        const a = new Audio("audio/ms-dot/map-welcome.mp3");
        a.onloadedmetadata = () => resolve(a.duration);
        a.onerror = () => resolve(0);
      }),
    );
    expect(seconds).toBeGreaterThan(5);
  });

  test("the Corner Store timer can be relaxed or turned off", async ({ page }) => {
    await page.goto("/first-paycheck/money-town/world0.html");
    await page.evaluate(() => localStorage.setItem("fp-w0-progress", JSON.stringify({ z: {}, f: {}, seen: { natural: true }, teacher: true, timer: "off" })));
    await page.reload();
    await page.locator('[data-a="zone"][data-z="register"]').click();
    await page.locator('[data-a="level"][data-l="expert"]').click();
    await expect(page.getByText("Timer off: take your time.")).toBeVisible();
    await expect(page.locator("#pat")).toHaveCount(0);
    await page.locator('[data-a="key"][data-k="1"]').click();
    await page.locator('[data-a="submit"]').click();
    await expect(page.locator('[data-a="next"]')).toBeVisible();
  });

  test("shows the copyright notice on every page", async ({ page }) => {
    const pages = [TOWN, OWN, ...[0, 1, 2, 3, 4, 5, 6].map((w) => `/first-paycheck/money-town/world${w}.html`)];
    for (const url of pages) {
      await page.goto(url);
      await expect(page.locator(".sitefoot"), url).toContainText(COPYRIGHT);
    }
  });

  test("loads nothing from another origin", async ({ page, baseURL }) => {
    // Fonts are self-hosted so school filters and privacy rules are not an issue.
    const origin = new URL(baseURL ?? "http://127.0.0.1").origin;
    const external: string[] = [];
    page.on("request", (r) => {
      const u = new URL(r.url());
      if (u.protocol.startsWith("http") && u.origin !== origin) external.push(r.url());
    });
    for (const url of [TOWN, OWN, "/first-paycheck/money-town/world0.html", "/first-paycheck/money-town/world1.html"]) {
      await page.goto(url);
      await page.waitForLoadState("networkidle");
    }
    expect(external).toEqual([]);
  });

  test("is linked from Financial Literacy with plain anchors", async ({ page }) => {
    await page.addInitScript((storageKey) => {
      window.localStorage.setItem(storageKey, JSON.stringify({
        name: "Test User", grade: "9", teacherName: "Ms Test",
        schoolName: "Graceland Park", school: "Graceland Park",
      }));
    }, profileStorageKey);
    await page.goto("/financial-literacy");

    // A react-router <Link> would be intercepted client-side and land on a blank
    // screen, because no route serves these paths. They have to be real anchors.
    const town = page.getByRole("link", { name: /Money Town/ });
    await expect(town).toHaveAttribute("href", TOWN);
    await expect(page.getByRole("link", { name: /On Your Own/ })).toHaveAttribute("href", OWN);

    await town.click();
    await expect(page).toHaveURL(/\/first-paycheck\/money-town\/index\.html$/);
  });
});
