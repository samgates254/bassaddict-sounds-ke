import { test, expect } from "@playwright/test";

test("budget controls and package previews stay in sync with the system", async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto("/build");
  await page.getByRole("button",{name:"02 Sound & budget"}).click();
  await page.getByRole("button",{name:"Deep Bass"}).click();
  const slider=page.getByRole("slider",{name:"Adjust budget in Kenyan shillings"});
  await slider.focus();
  await page.keyboard.press("End");
  const amount=page.getByRole("spinbutton",{name:"Custom budget (KSh)"});
  await expect(amount).toHaveValue("500000");
  await page.getByRole("button",{name:"Under KSh 20,000"}).click();
  await expect(amount).toHaveValue("");
  await page.getByRole("button",{name:"03 Equipment"}).click();
  const packageCard=page.locator("article").filter({has:page.getByRole("heading",{name:"Browser bass package fixture"})});
  await expect(packageCard).toBeVisible();
  await packageCard.getByRole("button",{name:"Add 2 available items"}).click();
  await expect(packageCard.getByRole("button",{name:"Add 0 available items"})).toBeDisabled();
  await expect(packageCard.getByText("Already in your system",{exact:false})).toHaveCount(2);
});
