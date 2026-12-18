import { test, expect } from "@playwright/test";

test("authorized product video loads its player only on request", async ({ page }) => {
  const requests: string[] = [];
  await page.route("https://www.youtube-nocookie.com/**", route => {
    requests.push(route.request().url());
    return route.fulfill({ contentType: "text/html", body: "<title>Test player</title>" });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/products/pioneer-ts-w312d4");
  await expect(page.getByRole("heading", { name: "Browser demonstration fixture" })).toBeVisible();
  await expect(page.locator('iframe[title="Browser demonstration fixture"]')).toHaveCount(0);
  expect(requests).toHaveLength(0);
  await page.getByRole("button", { name: "Play video from YouTube" }).click();
  await expect(page.locator('iframe[title="Browser demonstration fixture"]')).toBeVisible();
  await expect.poll(() => requests.length).toBe(1);
  expect(requests[0]).toContain("/embed/abcdefghijk");
});
