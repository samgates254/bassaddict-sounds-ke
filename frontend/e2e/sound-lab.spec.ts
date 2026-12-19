import { test, expect } from "@playwright/test";
import { soundLabPhotos } from "../lib/sound-lab-photos";

test("showroom film opens and closes without leaving the homepage", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Play amplifier unboxing video" }).click();
  const dialog = page.getByRole("dialog", { name: "Amplifier unboxing video" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("video")).toHaveAttribute("controls", "");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.getByRole("link", { name: "Explore Sound Lab" }).click();
  await expect(page).toHaveURL(/\/sound-lab$/);
});

test("sound presets, mix, recommendations and gallery work on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/sound-lab?style=bass");
  await expect(page.getByRole("heading", { name: "Nairobi Low End" })).toBeVisible();
  await page.getByRole("button", { name: /Afrobeat Afro Pulse/ }).click();
  await expect(page.getByRole("heading", { name: "Afro Pulse" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Afrobeat Afro Pulse/ })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("slider", { name: /Bass/ }).fill("8");
  await page.getByRole("button", { name: "Reset mix" }).click();
  await expect(page.getByRole("slider", { name: /Bass/ })).toHaveValue("1");
  await page.getByRole("button", { name: "Play preview" }).click();
  await expect(page.getByRole("button", { name: "Stop preview" })).toBeVisible();
  await page.getByRole("button", { name: "Stop preview" }).click();
  await expect(page.getByRole("link", { name: "Build this system" })).toHaveAttribute("href", /goal=Daily%20Driver/);
  await page.getByRole("button", { name: /Subwoofer driver/ }).click();
  const dialog = page.getByRole("dialog", { name: "Showroom photo gallery" });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByRole("heading", { name: "Subwoofer enclosure" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test("showroom gallery filters and reveals more supplied photographs", async ({ page }) => {
  await page.goto("/sound-lab");
  await page.getByRole("button", { name: "Amplifiers", exact: true }).click();
  await expect(page.getByRole("button", { name: "Amplifiers", exact: true })).toHaveAttribute("aria-pressed", "true");
  const more = page.getByRole("button", { name: /Show more photos/ });
  await expect(more).toBeVisible();
  await more.click();
  await expect(more).toHaveCount(0);
  await page.getByRole("button", { name: "Wiring", exact: true }).click();
  await expect(page.locator(".lab-photo")).toHaveCount(1);
});

test("every supplied photo has a caption and opens in the gallery", async ({ page }) => {
  await page.goto("/sound-lab");
  await page.waitForLoadState("networkidle");
  const more = page.getByRole("button", { name: /Show more photos/ });
  const cards = page.locator(".lab-photo");
  await expect(cards).toHaveCount(12);
  for (const count of [24, 36, 48, 59]) {
    await more.click();
    await expect(cards).toHaveCount(count);
  }
  await expect(cards).toHaveCount(soundLabPhotos.length);
  const dialog = page.getByRole("dialog", { name: "Showroom photo gallery" });
  for (let i = 0; i < soundLabPhotos.length; i++) {
    const photo = soundLabPhotos[i];
    await expect(cards.nth(i)).toContainText(photo.description);
  }
  await cards.nth(0).click();
  for (const photo of soundLabPhotos) {
    await expect(dialog.getByRole("heading", { name: photo.label, exact: true })).toBeVisible();
    await expect(dialog.getByText(photo.description, { exact: true })).toBeVisible();
    await expect(dialog.locator("img")).toHaveAttribute("src", photo.src);
    await page.keyboard.press("ArrowRight");
  }
  await expect(dialog.getByRole("heading", { name: soundLabPhotos[0].label })).toBeVisible();
  await expect(dialog.getByRole("link", { name: "Browse related equipment" })).toHaveAttribute("href", /products\?search=/);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});
