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

test("featured showroom preview works on desktop and mobile", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 });
    await page.goto("/");
    const showcase = page.getByRole("region", { name: "Featured equipment showcase" });
    await expect(showcase).toBeVisible();
    const initial = await showcase.getByRole("button", { name: /^Preview / }).getAttribute("aria-label");
    await page.screenshot({ path: testInfo.outputPath(`homepage-${width}.png`) });
    await showcase.getByRole("button", { name: "Next featured product" }).click();
    await expect(showcase.getByRole("button", { name: /^Preview / })).not.toHaveAttribute("aria-label", initial!);
    await showcase.getByRole("button", { name: "Previous featured product" }).click();
    await expect(showcase.getByRole("button", { name: /^Preview / })).toHaveAttribute("aria-label", initial!);
    await showcase.getByRole("button", { name: /^Preview / }).click();
    const dialog = page.getByRole("dialog", { name: "Featured equipment preview" });
    await expect(dialog.getByRole("link", { name: "View details" })).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Add to quote" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});
