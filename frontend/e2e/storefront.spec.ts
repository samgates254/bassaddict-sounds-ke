import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";

test("catalog search, comparison and quotation", async ({ page }) => {
  await page.goto("/products");
  const search = page.getByRole("combobox", { name: "Search equipment catalog" });
  await search.pressSequentially("Pioneer", { delay: 20 });
  await expect(page).toHaveURL(/search=Pioneer/);
  await page.getByRole("button", { name: "Clear all", exact: true }).click();
  await page.getByRole("button", { name: "Compare", exact: true }).nth(0).click();
  await page.getByRole("button", { name: "Compare", exact: true }).nth(0).click();
  await page.getByRole("link", { name: "View comparison" }).click();
  await page.getByRole("button", { name: "Save comparison" }).click();
  await page.getByLabel("Show known differences only").check();
  await expect(page.locator(".compare-table thead th")).toHaveCount(3);
  await expect(page.getByRole("link", { name: "Request quotation" })).toHaveAttribute("href", /wa\.me\/254794069405/);
});

test("system planning and technical tool handoff", async ({ page }) => {
  await page.goto("/tools");
  await page.getByLabel("Coils per sub").first().selectOption("2");
  await page.getByLabel("Identical subwoofers").first().selectOption("2");
  await page.getByRole("region", { name: "RMS & impedance matcher" }).getByText("Understand series and parallel wiring").click();
  await expect(page.getByRole("img", { name: "Complete subwoofers: 2 loads in parallel" })).toBeVisible();
  await page.getByRole("region", { name: "RMS & impedance matcher" }).getByRole("button", { name: "Attach to quote brief" }).click();
  await expect(page.getByText(/Audio load estimate:/).first()).toBeVisible();
});

test("verified fitment carries vehicle into installation", async ({ page }) => {
  await page.goto("/fitment");
  await page.getByRole("combobox", { name: "Make", exact: true }).fill("Test Make");
  await page.getByRole("combobox", { name: "Model", exact: true }).fill("Test Model");
  await page.getByRole("combobox", { name: "Year", exact: true }).fill("2016");
  await expect(page.getByText("Trim coverage needs workshop confirmation.")).toBeVisible();
  await page.getByRole("combobox", { name: "Variant", exact: true }).fill("X");
  await expect(page.getByText("Test fixture only")).toBeVisible();
  await page.getByRole("link", { name: "Plan system for this vehicle" }).click();
  await expect(page.getByLabel("Make", { exact: true })).toHaveValue("Test Make");
  await page.getByRole("link", { name: "Check verified fitment" }).click();
  await page.getByRole("link", { name: "Request installation assessment" }).click();
  await expect(page.getByLabel("Requested service")).toHaveValue("Workshop assessment");
  await expect(page.getByLabel("Make", { exact: true })).toHaveValue("Test Make");
});

test("customer sign-in, refresh and sign-out", async ({ page, context }) => {
  await page.goto("/login?next=%2Faccount%2Fgarage");
  await page.getByRole("textbox", { name: "Email", exact: true }).fill("browser-test@example.com");
  await page.locator('input[name="password"]:visible').fill("Browser-Test-Password-82");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/account\/garage/);
  await context.clearCookies({ name: "bass_access" });
  await page.reload();
  await expect(page).toHaveURL(/\/account\/garage/);
  await expect.poll(async () => (await context.cookies()).some(c => c.name === "bass_access")).toBe(true);
  await page.getByRole("button", { name: "Log out", exact: true }).first().click();
  await expect(page).toHaveURL(/127\.0\.0\.1:28768\/$/);
  expect((await context.cookies()).some(c => c.name === "bass_refresh")).toBe(false);
});

test("mobile navigation, workshop media and guide links", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 850 });
  await page.goto("/");
  await page.getByRole("button", { name: "Play workshop preview" }).click();
  await expect(page.getByRole("dialog", { name: "Workshop tuning preview" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Audio guides" }).click();
  await page.getByRole("link", { name: "Subwoofer enclosures", exact: true }).click();
  await page.getByRole("link", { name: "Open enclosure volume calculator" }).click();
  await expect(page.getByLabel("Calculator", { exact: true })).toHaveValue("2");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("builder saves and restores a system for WhatsApp quotation", async ({ page }) => {
  await page.goto("/build");
  await page.getByRole("button", { name: "03 Equipment" }).click();
  await page.getByRole("textbox", { name: "Search equipment" }).fill("Pioneer");
  await page.getByRole("button", { name: "Add", exact: true }).first().click();
  await page.getByRole("button", { name: "Save on device" }).click();
  await page.getByRole("button", { name: "Clear", exact: true }).click();
  await page.getByRole("button", { name: "Restore", exact: true }).click();
  await page.getByRole("button", { name: "05 Review" }).click();
  await expect(page.getByLabel("Quotation brief preview")).toHaveValue(/Pioneer/);
  await expect(page.getByRole("link", { name: "Request WhatsApp quote" })).toHaveAttribute("href", /wa\.me\/254794069405/);
});

test("product image viewer supports zoom and dismissal", async ({ page }) => {
  await page.goto("/products/pioneer-ts-w312d4");
  await page.getByRole("button", { name: /Open full screen photo of/ }).click();
  const viewer = page.getByRole("dialog");
  await expect(viewer).toBeVisible();
  await viewer.getByRole("button", { name: "Zoom in" }).click();
  await expect(viewer.locator(".is-zoomed")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
});

test("customer workspace exposes private summaries and mobile account navigation", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/login?next=%2Faccount");
  await page.getByRole("textbox", { name: "Email", exact: true }).fill("browser-test@example.com");
  await page.locator('input[name="password"]:visible').fill("Browser-Test-Password-82");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("heading", { name: /Welcome back|Welcome,/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your workspace" })).toBeVisible();
  await page.getByText("Account navigation").click();
  await page.getByRole("navigation", { name: "Mobile account" }).getByRole("link", { name: "My Garage" }).click();
  await expect(page).toHaveURL(/\/account\/garage/);
  await expect(page.getByText("Account navigation")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test("individual warranty document shows owner records and prints separately", async ({ page }) => {
  await page.goto("/login?next=%2Faccount%2Fwarranties");
  await page.getByRole("textbox", { name: "Email", exact: true }).fill("browser-test@example.com");
  await page.locator('input[name="password"]:visible').fill("Browser-Test-Password-82");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/account\/warranties$/);
  await page.getByRole("link", { name: "View warranty document" }).click();
  await expect(page.getByRole("heading", { name: "Warranty document" })).toBeVisible();
  await expect(page.getByText("BROWSER-TEST-ONLY")).toBeVisible();
  await expect(page.getByText("Browser inspection fixture")).toBeVisible();
  await expect(page.getByRole("link", { name: "Request warranty assistance" })).toHaveAttribute("href", /wa\.me\/254794069405/);
  await page.evaluate(() => { window.print = () => { document.body.dataset.printRequested = "yes"; }; });
  await page.getByRole("button", { name: "Print warranty record" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-print-requested", "yes");
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("heading", { name: "Warranty document" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Account", exact: true })).toBeHidden();
});

test("workshop notifications can be read and marked unread", async ({ page }) => {
  await page.goto("/login?next=%2Faccount%2Fnotifications");
  await page.getByRole("textbox", { name: "Email", exact: true }).fill("browser-test@example.com");
  await page.locator('input[name="password"]:visible').fill("Browser-Test-Password-82");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  const card = page.locator(".notification-card").filter({ hasText: "BROWSER-TEST-ONLY" }).first();
  await expect(card).toBeVisible();
  if (await card.getByRole("button", { name: "Mark as unread" }).count()) {
    await card.getByRole("button", { name: "Mark as unread" }).click();
  }
  await card.getByRole("button", { name: "Mark as read" }).click();
  await expect(card.getByRole("button", { name: "Mark as unread" })).toBeVisible();
  await page.getByRole("link", { name: "Unread", exact: true }).click();
  await expect(page.locator(".notification-card").filter({ hasText: "BROWSER-TEST-ONLY" })).toHaveCount(0);
  await page.getByRole("link", { name: "All updates" }).click();
  await card.getByRole("button", { name: "Mark as unread" }).click();
  await expect(card.getByRole("button", { name: "Mark as read" })).toBeVisible();
});

test("documented manufacturer specifications appear without claiming stock", async ({ page }) => {
  await page.goto("/products/pioneer-ts-w3254-sub");
  await expect(page.getByRole("heading", { name: "Technical Specifications" })).toBeVisible();
  await expect(page.getByText("400 W", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Single 4 Ohm (4 Ω SVC)", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Check availability").first()).toBeVisible();
});

test("dual coil subwoofer shows sourced RMS and per-coil impedance", async ({ page }) => {
  await page.goto("/products/pioneer-ts-w312d4");
  await expect(page.getByRole("heading", { name: "Technical Specifications" })).toBeVisible();
  await expect(page.getByText("500 W", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Dual 4 Ohm (4 Ω per coil)", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Check availability").first()).toBeVisible();
});

test("workshop-only quote previews and preserves details", async ({ page }) => {
  await page.goto("/cart");
  await page.getByRole("textbox", { name: "Vehicle", exact: true }).fill("Toyota Axio");
  await page.getByRole("textbox", { name: "Sound goal", exact: true }).fill("Daily Driver");
  await page.getByRole("textbox", { name: "Installation preferences", exact: true }).fill("DSP tuning");
  await page.getByText("Preview WhatsApp message").click();
  await expect(page.locator("pre")).toContainText("Vehicle: Toyota Axio");
  const link = page.getByRole("link", { name: "Request Quote via WhatsApp" });
  await expect(link).toHaveAttribute("href", /wa\.me\/254794069405/);
  expect(decodeURIComponent((await link.getAttribute("href")) || "")).toContain("Installation: DSP tuning");
  await page.getByRole("button", { name: "Save brief" }).first().click();
  await page.reload();
  await expect(page.getByRole("textbox", { name: "Vehicle", exact: true })).toHaveValue("Toyota Axio");
});

test("installation requests retain structured workshop details", async ({ page }) => {
  await page.goto("/login?next=%2Finstallation");
  await page.getByRole("textbox", { name: "Email", exact: true }).fill("browser-test@example.com");
  await page.locator('input[name="password"]:visible').fill("Browser-Test-Password-82");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/installation$/);
  await page.getByLabel("Make", { exact: true }).fill("Toyota");
  await page.getByLabel("Model", { exact: true }).fill("Axio");
  await page.getByLabel("Year", { exact: true }).fill("2018");
  await page.getByLabel("Requested service").selectOption({ label: "Workshop assessment" });
  const date = await page.getByLabel("Preferred date").getAttribute("min");
  await page.getByLabel("Preferred date").fill(date!);
  await page.getByLabel("Existing equipment").fill("Factory head unit");
  await page.getByLabel("New equipment").fill("DSP");
  await page.getByLabel("Choose equipment").selectOption("pioneer-ts-w312d4");
  await page.getByRole("button", { name: "Add equipment" }).click();
  await page.getByLabel("Quantity").fill("2");
  await page.getByRole("button", { name: "Review request" }).click();
  await expect(page.getByLabel("Installation request preview")).toHaveValue(/2 × .*TS-W312D4/);
  await page.getByRole("button", { name: "Submit request to workshop" }).click();
  await page.getByRole("link", { name: "View requests" }).click();
  await expect(page.getByText("Factory head unit").first()).toBeVisible();
  await expect(page.getByText("Workshop assessment").first()).toBeVisible();
  await expect(page.getByText(/2 × .*TS-W312D4/).first()).toBeVisible();
});

test("private garage photo upload and removal", async ({ page, request }) => {
  await page.goto("/login?next=%2Faccount%2Fgarage");
  await page.getByRole("textbox", { name: "Email", exact: true }).fill("browser-test@example.com");
  await page.locator('input[name="password"]:visible').fill("Browser-Test-Password-82");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/account\/garage$/);
  await page.getByRole("button", { name: "Add vehicle" }).click();
  const make = "Test Photo " + randomUUID().slice(0, 8);
  await page.getByLabel("make", { exact: true }).fill(make);
  await page.getByLabel("model", { exact: true }).fill("Vehicle");
  await page.getByLabel("year", { exact: true }).fill("2018");
  await page.getByRole("button", { name: "Save vehicle" }).click();
  const card = page.locator("article").filter({ has: page.getByRole("heading", { name: `${make} Vehicle 2018` }) });
  await expect(card).toBeVisible();
  await card.getByLabel("Add private vehicle photo").setInputFiles({
    name: "vehicle.png", mimeType: "image/png",
    buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAACAAAAAYCAIAAAAUMWhjAAAAJUlEQVR4nGNkaGCgKWCirfGjFoxaMGrBqAWjFoxaMGrBqAXUAgBuowCwfFg98AAAAABJRU5ErkJggg==", "base64"),
  });
  await card.getByRole("button", { name: "Upload photo" }).click();
  const image = card.getByRole("img", { name: `${make} Vehicle` });
  await expect(image).toBeVisible();
  const src = await image.getAttribute("src");
  expect((await request.get(src!)).status()).toBe(404);
  page.once("dialog", dialog => dialog.accept());
  await card.getByRole("button", { name: "Remove photo" }).click();
  await expect(card.getByRole("img", { name: `${make} Vehicle` })).toHaveCount(0);
});

test("quick view supports comparison, favorites and quotation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/products");
  await page.getByRole("button", { name: "Quick view" }).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Compare", exact: true }).click();
  await expect(dialog.getByRole("button", { name: "Compared" })).toHaveAttribute("aria-pressed", "true");
  await dialog.getByRole("button", { name: "Add to favorites" }).click();
  await expect(dialog.getByRole("button", { name: "Remove favorite" })).toBeVisible();
  await expect(dialog.getByRole("link", { name: "Enquire on WhatsApp" })).toHaveAttribute("href", /wa\.me\/254794069405/);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page.locator("article").filter({ has: page.getByRole("button", { name: "Quick view" }) }).first()
    .getByRole("button", { name: "Remove favorite" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("link", { name: "View comparison" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("registration verifies email before sign-in and preserves destination", async ({ page }) => {
  const { readdir, readFile, unlink } = await import("node:fs/promises");
  const { join } = await import("node:path");
  const email = `verify-${randomUUID()}@example.com`;
  const password = "Browser-Verification-Pass-82!";
  await page.goto("/register?next=%2Faccount%2Fgarage");
  await page.locator('input[name="email"]:visible').fill(email);
  await page.locator('input[name="password"]:visible').fill(password);
  await page.locator('input[name="password_confirm"]:visible').fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/verify-email\?sent=1/);
  const directory = process.env.E2E_EMAIL_DIR!;
  let link = "";
  let file = "";
  await expect.poll(async () => {
    for (const name of await readdir(directory)) {
      const content = await readFile(join(directory, name), "utf8");
      if (content.includes(email)) {
        file = name;
        const decoded = content.replace(/=\r?\n/g, "").replace(/=([0-9A-F]{2})/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)));
        link = decoded.match(/http:\/\/127\.0\.0\.1:28768\/verify-email\?[^\s]+/)?.[0] || "";
        if (link) break;
      }
    }
    return Boolean(link);
  }).toBe(true);
  await page.goto(link);
  await expect(page.getByRole("button", { name: "Confirm email" })).toBeVisible();
  await page.getByRole("button", { name: "Confirm email" }).click();
  await expect(page.getByRole("status")).toContainText("Email verified");
  await page.getByRole("link", { name: "Return to sign in" }).click();
  await page.getByRole("textbox", { name: "Email", exact: true }).fill(email);
  await page.locator('input[name="password"]:visible').fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/account\/garage$/);
  await unlink(join(directory, file));
});

test("signed-in comparisons can be saved, restored and deleted privately", async ({ page }) => {
  const name = `Browser comparison ${randomUUID()}`;
  await page.goto("/login?next=%2Fproducts");
  await page.getByRole("textbox", { name: "Email", exact: true }).fill("browser-test@example.com");
  await page.locator('input[name="password"]:visible').fill("Browser-Test-Password-82");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/products$/);
  await page.getByRole("button", { name: "Compare", exact: true }).first().click();
  await page.getByRole("link", { name: "View comparison" }).click();
  await page.getByLabel("Comparison name").fill(name);
  await page.getByRole("button", { name: "Save comparison" }).click();
  await expect(page.getByRole("status")).toContainText("Comparison saved to your account.");
  await page.getByRole("link", { name: "Manage saved comparisons" }).click();
  const record = page.locator("article").filter({ has: page.getByRole("heading", { name }) });
  await expect(record).toBeVisible();
  await record.getByRole("link", { name: "Restore comparison" }).click();
  await expect(page.getByRole("status")).toContainText("Comparison restored.");
  await expect(page.locator(".compare-table thead th")).toHaveCount(2);
  await page.getByRole("link", { name: "Manage saved comparisons" }).click();
  await record.getByRole("button", { name: "Delete comparison" }).click();
  await expect(record).toHaveCount(0);
});

test("confirmed installation pairs compare in the gallery and project detail", async ({ page }) => {
  await page.route("https://www.youtube-nocookie.com/**", route => route.fulfill({contentType:"text/html",body:"<title>Workshop player</title>"}));
  await page.route("https://example.invalid/*.svg", route => route.fulfill({
    contentType: "image/svg+xml",
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="250"><rect width="400" height="250" fill="#303830"/></svg>',
  }));
  await page.goto("/gallery");
  await page.getByRole("button", { name: "Open gallery for Browser image pair fixture" }).click();
  const dialog = page.getByRole("dialog", { name: "Installation image gallery" });
  const divider = dialog.getByRole("slider", { name: "Reveal before image" });
  await expect(divider).toHaveValue("50");
  await divider.focus();
  await page.keyboard.press("ArrowRight");
  await expect(divider).toHaveValue("51");
  await expect(dialog.getByAltText("Browser image pair fixture before installation")).toBeVisible();
  await dialog.getByRole("button", { name: "Play video from YouTube" }).click();
  await expect(dialog.locator('iframe[title="Browser image pair fixture"]')).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.getByRole("link", { name: "Project details" }).click();
  await expect(page).toHaveURL(/\/gallery\/\d+$/);
  await expect(page.getByRole("slider", { name: "Reveal before image" })).toHaveValue("50");
  await expect(page.getByRole("button", { name: "Play video from YouTube" })).toBeVisible();
});

test("builder equipment carries into an installation request", async ({ page }) => {
  await page.goto("/build");
  const visibleLabel = (name: string) => page.getByLabel(name, { exact: true }).and(page.locator(":visible"));
  await visibleLabel("Make").fill("Toyota");
  await visibleLabel("Model").fill("Axio");
  await visibleLabel("Year").fill("2018");
  await page.getByRole("button", { name: "03 Equipment" }).click();
  await page.getByRole("textbox", { name: "Search equipment" }).fill("TS-W312D4");
  await page.getByRole("button", { name: "Add", exact: true }).first().click();
  await page.getByRole("button", { name: "Increase Pioneer Champion Series TS-W312D4 12-Inch DVC Subwoofer" }).click();
  await page.getByRole("link", { name: "Request installation" }).click();
  await expect(visibleLabel("Make")).toHaveValue("Toyota");
  await expect(visibleLabel("Quantity")).toHaveValue("2");
  await expect(page.getByText("Pioneer Champion Series TS-W312D4 12-Inch DVC Subwoofer", { exact: true })).toBeVisible();
});

test("product and category pages publish safe catalog structured data", async ({ page }) => {
  await page.goto("/products/pioneer-ts-w312d4");
  const readSchemas = async () => (await page.locator('script[type="application/ld+json"]').allTextContents()).map(s => JSON.parse(s));
  const product = (await readSchemas()).find(s => s["@type"] === "Product");
  expect(product?.url).toBe("https://bassaddict.co.ke/products/pioneer-ts-w312d4");
  expect(product?.offers).toBeUndefined();
  expect(product?.aggregateRating).toBeUndefined();
  expect((await readSchemas()).some(s => s["@type"] === "BreadcrumbList")).toBeTruthy();
  await page.goto("/categories/subwoofers");
  const category = (await readSchemas()).find(s => s["@type"] === "ItemList");
  expect(category?.itemListElement.length).toBeGreaterThan(0);
});

test("builder suggestions update as equipment is selected", async ({ page }) => {
  await page.goto("/build");
  await page.getByRole("button", { name: "02 Sound & budget" }).click();
  await page.getByRole("button", { name: "Deep Bass" }).click();
  await page.getByRole("spinbutton", { name: "Custom budget (KSh)" }).fill("20000");
  await page.getByRole("button", { name: "03 Equipment" }).click();
  const suggestions = page.locator(".suggestion-note").filter({ hasText: "Suggested equipment for Deep Bass" });
  await expect(suggestions).toBeVisible();
  const first = suggestions.locator("article").first();
  const name = await first.locator("strong").innerText();
  await first.getByRole("button", { name: "Add suggestion" }).click();
  await expect(suggestions.locator("article").filter({ hasText: name })).toHaveCount(0);
  await expect(page.locator(".summary-product").filter({ hasText: name })).toHaveCount(1);
});

test("signed-in notification panel loads private updates and changes read state", async ({ page }) => {
  await page.goto("/login?next=%2F");
  await page.getByRole("textbox", { name: "Email", exact: true }).fill("browser-test@example.com");
  await page.locator('input[name="password"]:visible').fill("Browser-Test-Password-82");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("button", { name: /Notifications, \d+ unread/ })).toBeVisible();
  await page.getByRole("button", { name: /Notifications/ }).click();
  const panel = page.getByRole("dialog", { name: "Notifications" });
  const item = panel.locator("article").filter({ hasText: "Workshop panel fixture" });
  await expect(item).toBeVisible();
  if (await item.getByRole("button", { name: "Mark as unread" }).count()) {
    await item.getByRole("button", { name: "Mark as unread" }).click();
  }
  await item.getByRole("button", { name: "Mark as read" }).click();
  await expect(item.getByRole("button", { name: "Mark as unread" })).toBeVisible();
  const countAfterRead = await page.getByRole("button", { name: /Notifications/ }).getAttribute("aria-label");
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(page.getByRole("button", { name: /Notifications/ })).toBeFocused();
  await page.getByRole("button", { name: /Notifications/ }).click();
  await expect(item.getByRole("button", { name: "Mark as unread" })).toBeVisible();
  await item.getByRole("button", { name: "Mark as unread" }).click();
  await expect(item.getByRole("button", { name: "Mark as read" })).toBeVisible();
  await expect.poll(() => page.getByRole("button", { name: /Notifications/ }).getAttribute("aria-label"))
    .not.toBe(countAfterRead);
});

test("saved systems can be duplicated and deleted from the account", async ({ page }) => {
  const name = "System test " + randomUUID();
  await page.goto("/login?next=%2Fbuild");
  await page.getByRole("textbox", { name: "Email", exact: true }).fill("browser-test@example.com");
  await page.locator('input[name="password"]:visible').fill("Browser-Test-Password-82");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.getByRole("button", { name: "03 Equipment" }).click();
  await page.getByRole("textbox", { name: "Search equipment" }).fill("Pioneer");
  await page.getByRole("button", { name: "Add", exact: true }).first().click();
  await page.getByLabel("System name").fill(name);
  await page.getByRole("button", { name: "Save to account" }).click();
  await expect(page.getByText("System saved to your account.")).toBeVisible();
  await page.getByRole("link", { name: "Saved systems" }).click();
  const original = page.locator("article").filter({ has: page.getByRole("heading", { name, exact: true }) });
  await original.getByRole("button", { name: "Duplicate draft" }).click();
  const copy = page.locator("article").filter({ has: page.getByRole("heading", { name: name + " copy", exact: true }) });
  await expect(copy).toBeVisible();
  await copy.getByRole("button", { name: "Delete draft" }).click();
  await copy.getByRole("button", { name: "Cancel" }).click();
  await expect(copy).toBeVisible();
  await copy.getByRole("button", { name: "Delete draft" }).click();
  await copy.getByRole("button", { name: "Confirm deletion" }).click();
  await expect(copy).toHaveCount(0);
  await original.getByRole("button", { name: "Delete draft" }).click();
  await original.getByRole("button", { name: "Confirm deletion" }).click();
  await expect(original).toHaveCount(0);
});

test("comparison replacement stays in the studio and preserves the other items", async ({ page }) => {
  await page.goto("/products?search=TS-W312D4");
  await page.getByRole("button", { name: "Compare", exact: true }).first().click();
  await page.goto("/products?search=TS-A30S4");
  await page.getByRole("button", { name: "Compare", exact: true }).first().click();
  await page.getByRole("link", { name: "View comparison" }).click();
  await page.getByRole("button", { name: /Replace Pioneer.*TS-W312D4/ }).click();
  const picker = page.getByRole("dialog", { name: /Replace Pioneer/ });
  await expect(picker).toBeVisible();
  await picker.getByLabel("Search replacement equipment").fill("TS-W32S4");
  await picker.getByRole("button", { name: /TS-W32S4/ }).click();
  await expect(picker).toBeHidden();
  await expect(page.locator(".compare-table thead").getByRole("link", { name: /TS-W32S4/ })).toBeVisible();
  await expect(page.getByRole("status")).toContainText("Comparison item replaced.");
  await expect(page.locator(".compare-table thead").getByRole("link", { name: /TS-A30S4/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Replace Pioneer.*TS-W32S4/ })).toBeFocused();
});

test("technical estimates attach to a private saved system and can be removed", async ({ page }) => {
  const name = "Calculation system " + randomUUID();
  await page.goto("/login?next=%2Fbuild");
  await page.getByRole("textbox", { name: "Email", exact: true }).fill("browser-test@example.com");
  await page.locator('input[name="password"]:visible').fill("Browser-Test-Password-82");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.getByLabel("System name").fill(name);
  await page.getByRole("button", { name: "Save to account" }).click();
  await expect(page.getByText("System saved to your account.")).toBeVisible();
  await page.goto("/tools");
  const tools = page.locator("#calculators");
  await tools.getByRole("textbox", { name: /Impedances/ }).fill("4, 4");
  await tools.getByRole("combobox", { name: "Connection", exact: true }).selectOption("parallel");
  const systemOption = tools.getByRole("combobox", { name: "Saved system" });
  await systemOption.selectOption({ label: name });
  await tools.getByRole("button", { name: "Attach to saved system" }).click();
  await expect(tools.getByRole("status").last()).toContainText("Calculation saved");
  await tools.getByRole("link", { name: "Review system" }).click();
  await page.getByRole("button", { name: "05 Review" }).click();
  await expect(page.getByRole("heading", { name: "Saved calculations" }).locator("..").getByText(/Impedances \(Ω\), comma separated: 4, 4/)).toBeVisible();
  await page.getByRole("button", { name: "Remove calculation" }).click();
  await page.getByRole("button", { name: "Save to account" }).click();
  await expect(page.getByText("System saved to your account.")).toBeVisible();
});

test("audio guide search connects to a practical checklist and catalog equipment", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn");
  await page.getByRole("link", { name: "Audio fundamentals" }).click();
  await page.getByRole("textbox", { name: "Search guides" }).fill("impedance");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect.poll(() => new URL(page.url()).searchParams.get("q")).toBe("impedance");
  await expect.poll(() => new URL(page.url()).searchParams.get("topic")).toBe("Audio fundamentals");
  await page.getByRole("link", { name: "Understanding impedance", exact: true }).click();
  await expect(page).toHaveURL(/\/learn\/understanding-impedance$/);
  await expect(page.getByRole("heading", { name: "Understanding impedance", level: 1 })).toBeVisible();
  const checklist = page.getByRole("heading", { name: "Before you enquire" }).locator("..");
  await checklist.getByRole("checkbox").first().check();
  await expect(checklist.getByRole("status")).toContainText("1 of 3");
  await checklist.getByRole("button", { name: "Reset checklist" }).click();
  await expect(checklist.getByRole("status")).toContainText("0 of 3");
  await expect(page.getByRole("link", { name: "Open RMS and impedance matcher" })).toHaveAttribute("href", /\/tools/);
  await expect(page.getByRole("heading", { name: "Related equipment" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
