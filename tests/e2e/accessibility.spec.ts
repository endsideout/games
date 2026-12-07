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

    const sound = page.getByRole("button", { name: /sound on/i });
    await sound.click();
    await expect(page.getByRole("button", { name: /sound off/i })).toHaveAttribute("aria-pressed", "true");

    await page.getByRole("button", { name: /timer on/i }).click();
    await expect(page.getByRole("button", { name: /no time limit/i })).toHaveAttribute("aria-pressed", "true");

    await page.getByRole("button", { name: /let's go!/i }).click();
    await expect(page.getByText("No limit")).toBeVisible();

    // Settings carry over to the next game
    await page.goto("/brain-health-game");
    await expect(page.getByRole("button", { name: /sound off/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /no time limit/i })).toBeVisible();
  });
});
