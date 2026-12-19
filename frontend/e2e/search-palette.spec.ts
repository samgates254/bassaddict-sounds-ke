import { test, expect } from "@playwright/test";

test("search connects equipment, brands, guides and tools with keyboard navigation", async ({ page })=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto("/");
  await page.keyboard.press("Control+k");
  const dialog=page.getByRole("dialog",{name:"Search Bassaddict"});
  const input=dialog.getByRole("textbox",{name:"Search equipment"});
  await expect(input).toBeFocused();
  await input.fill("impedance");
  const guide=dialog.getByRole("link",{name:/Understanding impedance/});
  await expect(guide).toBeVisible();
  await expect(dialog.getByRole("link",{name:/RMS and impedance matcher/})).toHaveAttribute("href","/tools#matcher-heading");
  await page.keyboard.press("ArrowDown");
  await expect(dialog.locator("[data-search-result]").first()).toBeFocused();
  await guide.click();
  await expect(page).toHaveURL(/\/learn\/understanding-impedance$/);
  await page.keyboard.press("Control+k");
  await input.fill("Pioneer");
  await expect(dialog.getByRole("link",{name:"Pioneer Brand"})).toHaveAttribute("href","/products?brand=Pioneer");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.keyboard.press("Control+k");
  await expect(dialog.getByRole("button",{name:"impedance"})).toBeVisible();
});
