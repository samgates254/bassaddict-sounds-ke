import { test, expect } from "@playwright/test";

test("dashboard shows owned workshop equipment and scheduled inspections", async ({ page }) => {
  await page.goto("/login?next=%2Faccount");
  await page.getByRole("textbox", { name: "Email", exact: true }).fill("browser-test@example.com");
  await page.locator('input[name="password"]:visible').fill("Browser-Test-Password-82");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Installed equipment" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Maintenance reminders" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Inspection ·/ })).toBeVisible();
  await page.getByRole("link", { name: /Inspection ·/ }).click();
  await expect(page.getByText("Browser inspection fixture")).toBeVisible();
});
