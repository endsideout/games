/* © 2026 EndsideOut, Inc. All rights reserved. */
import { expect, test, type Page } from "@playwright/test";

// End-to-end check of the LMS Game API (rubyforgood/endsideout docs/game-api.md)
// using Fruit & Veggie Quiz and a mocked LMS. No real LMS is contacted.

const STAGING_LMS = "https://staging-classroom.endsideout.org";

interface LmsCall {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: unknown;
}

async function mockLms(
  page: Page,
  startResponse?: { status: number; body: object }
): Promise<LmsCall[]> {
  const calls: LmsCall[] = [];
  const cors = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST",
  };
  // Match both hosts so a call to the production LMS is caught, not sent.
  await page.route(/https:\/\/(staging-)?classroom\.endsideout\.org\/.*/, async (route) => {
    const request = route.request();
    if (request.method() === "OPTIONS") {
      return route.fulfill({ status: 204, headers: cors });
    }
    calls.push({
      url: request.url(),
      method: request.method(),
      headers: await request.allHeaders(),
      body: JSON.parse(request.postData() || "null"),
    });
    const isStart = request.url().endsWith("/game_attempts/start");
    const reply = isStart && startResponse
      ? startResponse
      : { status: 200, body: { status: "ok" } };
    return route.fulfill({
      status: reply.status,
      headers: cors,
      contentType: "application/json",
      body: JSON.stringify(reply.body),
    });
  });
  return calls;
}

const answerButtons = (page: Page) => page.locator("div.grid.gap-4 > button");

async function playQuizToEnd(page: Page): Promise<void> {
  const finish = page.getByRole("button", { name: /finish quiz/i });
  const next = page.getByRole("button", { name: /next question/i });
  const done = page.getByText(/great job/i);
  for (let step = 0; step < 60; step++) {
    if (await done.isVisible()) return;
    if (await finish.isVisible()) { await finish.click(); continue; }
    if (await next.isVisible()) { await next.click(); continue; }
    await answerButtons(page).first().click();
  }
  throw new Error("Quiz did not finish");
}

test.describe("LMS game reporting", () => {
  test("token in URL: reports start and finish as the Game API requires", async ({ page }) => {
    const calls = await mockLms(page);
    const token = "abc+def/ghi==";
    await page.goto(`/fruit-veggie-quiz?token=${encodeURIComponent(token)}`);

    // LMS students skip the player-info form and the grade picker.
    await expect(page).toHaveURL(/\/fruit-veggie-quiz\?token=/);
    await expect(page.getByRole("heading", { name: /choose your level/i })).toHaveCount(0);
    await expect(answerButtons(page).first()).toBeVisible();
    expect(calls).toHaveLength(0);

    await answerButtons(page).first().click();
    await expect.poll(() => calls.length).toBe(1);
    await playQuizToEnd(page);
    await expect.poll(() => calls.length).toBe(2);

    const [start, finish] = calls;
    expect(start.url).toBe(`${STAGING_LMS}/game_attempts/start`);
    expect(start.method).toBe("POST");
    expect(start.headers["content-type"]).toBe("application/json");
    expect(start.headers["cookie"]).toBeUndefined();
    expect(start.body).toEqual({ token });

    expect(finish.url).toBe(`${STAGING_LMS}/game_attempts/finish`);
    expect(finish.method).toBe("POST");
    expect(finish.headers["content-type"]).toBe("application/json");
    expect(finish.headers["cookie"]).toBeUndefined();
    const body = finish.body as { token: string; game_attempt: { outcome: string; score?: number } };
    expect(Object.keys(body).sort()).toEqual(["game_attempt", "token"]);
    expect(body.token).toBe(token);
    expect(body.game_attempt.outcome).toBe("game_completed");
    expect(Number.isInteger(body.game_attempt.score)).toBe(true);
  });

  test("no token: makes no LMS calls", async ({ page }) => {
    const calls = await mockLms(page);
    await page.addInitScript(() => {
      window.localStorage.setItem("endsideout-player-profile", JSON.stringify({
        name: "Test User", grade: "3", teacherName: "Ms Test",
        schoolName: "Graceland Park", school: "Graceland Park",
      }));
    });
    await page.goto("/fruit-veggie-quiz");
    await playQuizToEnd(page);
    await page.waitForTimeout(500);
    expect(calls).toHaveLength(0);
  });

  test("LMS rejects the token: the game still plays to the end", async ({ page }) => {
    const calls = await mockLms(page, {
      status: 422,
      body: { status: "error", message: "Invalid token" },
    });
    await page.goto("/fruit-veggie-quiz?token=bad-token");
    await playQuizToEnd(page);
    await expect(page.getByText(/great job/i)).toBeVisible();
    expect(calls.length).toBeGreaterThan(0);
  });
});
