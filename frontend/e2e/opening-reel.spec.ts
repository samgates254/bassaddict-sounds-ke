import { test, expect } from "@playwright/test";

test("opening reel respects reduced motion and can be played on request", async ({ page }) => {
  const videoRequests: string[] = [];
  page.on("request", request => {
    if (/\/videos\/hero-sound\./.test(request.url())) videoRequests.push(request.url());
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByText("Workshop reel · Play on request")).toBeVisible();
  await expect(page.locator(".cinematic-backdrop video")).toHaveCount(0);
  expect(videoRequests).toHaveLength(0);
  await page.getByRole("button", { name: "Play opening video" }).click();
  await expect(page.getByRole("button", { name: "Pause opening video" })).toBeVisible();
  await page.getByRole("button", { name: "Pause opening video" }).click();
  await expect(page.getByRole("button", { name: "Play opening video" })).toBeVisible();
  expect(videoRequests.length).toBeGreaterThan(0);
});

test("failed opening reel keeps its poster and offers retry", async ({ page }) => {
  await page.route("**/videos/hero-sound.*", route => route.abort());
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Retry opening video" })).toBeVisible({ timeout: 20000 });
  await expect(page.getByText("Video unavailable · Retry")).toBeVisible();
  await page.unroute("**/videos/hero-sound.*");
  await page.getByRole("button", { name: "Retry opening video" }).click();
  await expect(page.getByRole("button", { name: "Pause opening video" })).toBeVisible();
});

test("data saver defers playback and unrelated connection changes preserve pause", async ({ page }) => {
  await page.addInitScript(() => {
    const connection = Object.assign(new EventTarget(), { saveData: true, effectiveType: "4g" });
    Object.defineProperty(navigator, "connection", { value: connection, configurable: true });
  });
  await page.goto("/");
  await expect(page.getByText("Workshop reel · Play on request")).toBeVisible();
  await expect(page.locator(".cinematic-backdrop video")).toHaveCount(0);
  await page.evaluate(() => {
    const connection = (navigator as Navigator & { connection: EventTarget & { saveData: boolean } }).connection;
    connection.saveData = false;
    connection.dispatchEvent(new Event("change"));
  });
  await page.getByRole("button", { name: "Pause opening video" }).click();
  await page.evaluate(() => {
    const connection = (navigator as Navigator & { connection: EventTarget }).connection;
    connection.dispatchEvent(new Event("change"));
  });
  await expect(page.getByRole("button", { name: "Play opening video" })).toBeVisible();
});
