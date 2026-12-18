import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";

test("a private quote brief can be restored on another device", async ({ page, browser }) => {
  const name="Quote test "+randomUUID();
  await page.goto("/login?next=%2Fcart");
  await page.getByRole("textbox",{name:"Email",exact:true}).fill("browser-test@example.com");
  await page.locator('input[name="password"]:visible').fill("Browser-Test-Password-82");
  await page.getByRole("button",{name:"Sign in",exact:true}).click();
  await page.getByLabel("Vehicle",{exact:true}).fill("Toyota Axio");
  await page.getByLabel("Sound goal").fill("Deep Bass");
  await page.getByLabel("Account brief name").fill(name);
  await page.getByRole("button",{name:"Save to account"}).first().click();
  await expect(page.getByRole("status").filter({hasText:"Quote brief saved to your account."}).first()).toBeVisible();

  const context=await browser.newContext();
  const other=await context.newPage();
  try{
    await other.goto("http://127.0.0.1:28768/login?next=%2Faccount%2Fquotes");
    await other.getByRole("textbox",{name:"Email",exact:true}).fill("browser-test@example.com");
    await other.locator('input[name="password"]:visible').fill("Browser-Test-Password-82");
    await other.getByRole("button",{name:"Sign in",exact:true}).click();
    const card=other.locator("article").filter({has:other.getByRole("heading",{name,exact:true})});
    await expect(card).toBeVisible();
    await card.getByRole("button",{name:"Rename"}).click();
    await card.getByLabel("Brief name").fill(name+" renamed");
    await card.getByRole("button",{name:"Save name"}).click();
    const renamed=other.locator("article").filter({has:other.getByRole("heading",{name:name+" renamed",exact:true})});
    await renamed.getByRole("button",{name:"Restore brief"}).click();
    await expect(other.getByLabel("Vehicle",{exact:true})).toHaveValue("Toyota Axio");
    await expect(other.getByLabel("Sound goal")).toHaveValue("Deep Bass");
    await expect.poll(()=>other.evaluate(()=>localStorage.getItem("bassaddict_quote_context"))).toBeNull();
    await other.reload();
    await expect(other.getByLabel("Vehicle",{exact:true})).toHaveValue("Toyota Axio");
    await other.getByRole("button",{name:"Update saved brief"}).waitFor();
    await other.getByLabel("Vehicle",{exact:true}).fill("Toyota Fielder");
    await other.getByRole("button",{name:"Update saved brief"}).click();
    await expect(other.getByRole("status").filter({hasText:"Saved quote brief updated."}).first()).toBeVisible();
    await other.goto("http://127.0.0.1:28768/account/quotes");
    await expect(renamed).toContainText("Toyota Fielder");
    await renamed.getByRole("button",{name:"Delete brief"}).click();
    await renamed.getByRole("button",{name:"Confirm deletion"}).click();
    await expect(renamed).toHaveCount(0);
  }finally{await context.close();}
});
