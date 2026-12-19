import { test, expect } from "@playwright/test";

test("speaker size conversion works in both directions", async ({ page }) => {
  await page.goto("/tools?calculator=speaker#calculators");
  await page.getByLabel("Millimetres", { exact: true }).fill("254");
  await expect(page.getByText("10.00 inches", { exact: true })).toBeVisible();
  await page.getByLabel("Speaker size input unit").selectOption("in");
  await page.getByLabel("Inches", { exact: true }).fill("10");
  await expect(page.getByText("254.00 mm", { exact: true })).toBeVisible();
});
