/* © 2026 EndsideOut, Inc. All rights reserved. */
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
