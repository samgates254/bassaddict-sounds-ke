import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const widths = [360, 390, 768, 1024, 1440];
const routes = ["/", "/products", "/products/pioneer-ts-w312d4", "/build", "/tools",
  "/fitment", "/gallery", "/installation", "/cart", "/login", "/compare"];

for (const width of widths) {
  test(`customer pages fit a ${width}px viewport`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const route of routes) {
      const response = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(response?.ok(), `${route} response at ${width}px`).toBeTruthy();
      await expect(page.getByRole("main"), route).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const size = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        page: document.documentElement.scrollWidth,
        body: document.body.scrollWidth,
      }));
      if (Math.max(size.page, size.body) > size.viewport) {
        const offenders = await page.evaluate(() => Array.from(document.querySelectorAll("body *"))
          .map(el => ({ tag: el.tagName, className: String(el.className).slice(0, 100), right: Math.round(el.getBoundingClientRect().right) }))
          .filter(el => el.right > document.documentElement.clientWidth + 2).slice(0, 12));
        expect.soft(Math.max(size.page, size.body), `${route} overflows at ${width}px: ${JSON.stringify(offenders)}`).toBeLessThanOrEqual(size.viewport);
      }
      const screenshotDir = process.env.RESPONSIVE_SCREENSHOT_DIR;
      if (screenshotDir && [360, 390, 1440].includes(width) && ["/", "/products", "/build"].includes(route)) {
        await mkdir(screenshotDir, { recursive: true });
        await page.screenshot({ path: path.join(screenshotDir, `${width}-${route.slice(1) || "home"}.png`) });
      }
    }
  });
}

test("phone catalog filters expand, persist and reset", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/products");
  const toggle = page.getByRole("button", { name: /^Filters/ });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByLabel("Filter by category")).toBeHidden();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  const category = page.getByLabel("Filter by category");
  await category.selectOption({ index: 1 });
  await expect(page).toHaveURL(/category=/);
  await toggle.click();
  await expect(toggle).toHaveText(/Filters.*1/);
  await page.reload();
  await expect(toggle).toHaveText(/Filters.*1/);
  await toggle.click();
  await page.getByTitle("Reset all filters").click();
  await expect(page).not.toHaveURL(/category=/);
});

test("featured audio equipment appears first in the catalog", async ({ page }) => {
  await page.goto("/products");
  await expect(page.locator("article.premium-card").first()).toContainText("KUERL");
});

test("verified RMS range filters catalog and survives reload on phones", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/products");
  await page.getByRole("button", { name: /^Filters/ }).click();
  await page.getByRole("spinbutton", { name: "Minimum (W)" }).fill("500");
  await page.getByRole("spinbutton", { name: "Maximum (W)" }).fill("500");
  await expect(page).toHaveURL(/rms_min=500.*rms_max=500/);
  await expect(page.locator("article.premium-card")).toHaveCount(1);
  await expect(page.locator("article.premium-card").first()).toContainText("TS-W312D4");
  await page.reload();
  await page.getByRole("button", { name: /^Filters/ }).click();
  await expect(page.getByRole("spinbutton", { name: "Minimum (W)" })).toHaveValue("500");
  await page.getByRole("spinbutton", { name: "Maximum (W)" }).fill("400");
  await expect(page.getByRole("alert").filter({ hasText: "minimum at or below" })).toBeVisible();
  await page.getByRole("button", { name: "Remove RMS range" }).click();
  await expect(page).not.toHaveURL(/rms_(min|max)/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
