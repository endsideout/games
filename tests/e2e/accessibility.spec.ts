/* © 2026 EndsideOut, Inc. All rights reserved. */
import { expect, test, type Page } from "@playwright/test";

const profileStorageKey = "endsideout-player-profile";

async function withProfile(page: Page) {
  await page.addInitScript((storageKey) => {
    window.localStorage.setItem(storageKey, JSON.stringify({
      name: "Test User", grade: "3", teacherName: "Ms Test",
      schoolName: "Graceland Park", school: "Graceland Park",
    }));
  }, profileStorageKey);
}

test.describe("Accessibility basics", () => {
  test("every page has a skip link and a main landmark", async ({ page }) => {
    await withProfile(page);
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to main content" });
    await expect(skip).toBeFocused();
    await expect(page.getByRole("main")).toHaveCount(1);
    await skip.press("Enter");
    await expect(page.getByRole("main")).toBeFocused();
  });

  test("game pages get their own browser tab title", async ({ page }) => {
    await withProfile(page);
    await page.goto("/least-sugar-game");
    await expect(page).toHaveTitle(/^Added vs\. Natural Sugar \| EndsideOut Games$/);
    await page.goto("/");
    await expect(page).toHaveTitle("EndsideOut Games");
  });

  test("focus moves into the game when Start removes the button", async ({ page }) => {
    await withProfile(page);
    await page.goto("/least-sugar-game");
    await page.getByRole("button", { name: /let's go!/i }).press("Enter");
    const focusedTag = await page.evaluate(() => document.activeElement?.tagName);
    expect(focusedTag).not.toBe("BODY");
  });

  test("sound and time limit settings are remembered and stop the timer", async ({ page }) => {
    await withProfile(page);
    await page.goto("/least-sugar-game");

    await page.getByRole("button", { name: /^Settings:/ }).click();
    const sound = page.getByRole("button", { name: /^🔊 sound on$/i });
    await sound.click();
    await expect(page.getByRole("button", { name: /^🔇 sound off$/i })).toHaveAttribute("aria-pressed", "true");

    await page.getByRole("button", { name: /^⏱️ timer on$/i }).click();
    await expect(page.getByRole("button", { name: /^⏸️ no time limit$/i })).toHaveAttribute("aria-pressed", "true");

    await page.getByRole("button", { name: /let's go!/i }).click();
    await expect(page.getByText("No limit")).toBeVisible();

    // Settings carry over to the next game
    await page.goto("/brain-health-game");
    await expect(page.getByRole("button", { name: "Settings: sound off, no time limit" })).toBeVisible();
    await page.getByRole("button", { name: /^Settings:/ }).click();
    await expect(page.getByRole("button", { name: /^🔇 sound off$/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /^⏸️ no time limit$/i })).toBeVisible();
  });
});

test.describe("Hand-check follow-ups (PR 25)", () => {
  async function soundOff(page: Page) {
    await page.addInitScript(() => {
      window.localStorage.setItem("endsideout-a11y-prefs", JSON.stringify({ soundOn: false, noTimeLimit: true }));
    });
  }

  test("the screen-reader announcer exists as soon as the app loads", async ({ page }) => {
    await withProfile(page);
    await page.goto("/");
    await expect(page.getByTestId("sr-announcer")).toHaveCount(2);
    await expect(page.getByTestId("sr-announcer").first()).toHaveAttribute("aria-live", "polite");
  });

  test("Least Sugar cards are named by the food alone", async ({ page }) => {
    await withProfile(page);
    await page.goto("/least-sugar-game");
    await page.getByRole("button", { name: /let's go!/i }).click();
    await expect(page.getByRole("button", { name: "Donut", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Orange", exact: true })).toBeVisible();
  });

  test("Least Sugar moves focus to the new question each round", async ({ page }) => {
    await withProfile(page);
    await soundOff(page);
    await page.goto("/least-sugar-game");
    await page.getByRole("button", { name: /let's go!/i }).click();
    await page.getByRole("button", { name: "Orange", exact: true }).focus();
    await page.keyboard.press("Enter");
    const heading = page.getByRole("heading", { name: /which has added sugar/i });
    await expect(heading).toBeFocused({ timeout: 8000 });
  });

  test("Emotion Detective moves focus back to the question each scenario", async ({ page }) => {
    await withProfile(page);
    await soundOff(page);
    await page.goto("/emotion-detective-game");
    await page.getByRole("button", { name: /start detective work/i }).click();
    const firstOption = page.getByRole("main").locator("button:not([disabled])").filter({ hasNotText: /settings|exit|back/i }).last();
    await firstOption.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { name: "How do they feel?", exact: true })).toBeFocused({ timeout: 5000 });
  });
});

test.describe("Games can be played without a mouse", () => {
  test("Least Sugar answer cards work with the keyboard", async ({ page }) => {
    await withProfile(page);
    await page.goto("/least-sugar-game");
    await page.getByRole("button", { name: /let's go!/i }).click();
    const choice = page.getByRole("button", { name: /donut|orange/i }).first();
    await choice.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText(/correct!|not quite!/i).first()).toBeVisible();
  });

  test("Healthy Plate foods can be added by pressing them", async ({ page }) => {
    await withProfile(page);
    await page.goto("/healthy-plate");
    await page.getByRole("button", { name: /build my plate/i }).click();
    const food = page.getByRole("button", { name: /^.+: add to the plate$/ }).first();
    const name = (await food.getAttribute("aria-label"))!.replace(/: add to the plate$/, "");
    await food.press("Enter");
    await expect(page.getByRole("button", { name: `${name}: remove from the plate` })).toBeVisible();
  });

  test("Budgeting jars can be chosen with the keyboard", async ({ page }) => {
    await withProfile(page);
    await page.goto("/budgeting-game");
    await page.getByRole("button", { name: /start|play|let/i }).first().click();
    const jar = page.getByRole("button", { name: /^Needs: put .+ in this jar$/ });
    await jar.press("Enter");
    await expect(page.getByText(/2 \/ 10/)).toBeVisible();
  });

  test("Banking Word Hunt letters are reachable with arrow keys", async ({ page }) => {
    await withProfile(page);
    await page.goto("/banking-word-search");
    await page.getByRole("button", { name: /start word hunt/i }).click();
    const first = page.getByRole("gridcell", { name: /row 1, column 1$/ });
    await first.focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("gridcell", { name: /row 1, column 2/ })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("gridcell", { name: /row 1, column 2, chosen/ })).toBeVisible();
  });
});
