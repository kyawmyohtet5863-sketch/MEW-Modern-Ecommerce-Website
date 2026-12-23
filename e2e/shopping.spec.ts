import { expect, test } from "@playwright/test";

test("an object in the home photo opens its product", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Dome table lamp $89" }).locator("visible=true").first().click();
  await expect(page).toHaveURL(/\/product\/dome-table-lamp/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Dome table lamp");
});

test("choosing a color changes the photo, the link and the cart line", async ({ page }) => {
  await page.goto("/product/everyday-mug");
  await page.getByRole("group", { name: /Color/ }).first().getByText("Sky", { exact: true }).click({ force: true });
  await expect(page).toHaveURL(/color=sky/);
  await expect(page.getByAltText("Everyday mug in Sky")).toBeVisible();
  await page.getByRole("button", { name: "Add to cart, $16" }).click();
  await expect(page.getByRole("dialog")).toContainText("Sky");
});

test("the cart survives a reload and stops at the stock limit", async ({ page }) => {
  await page.goto("/product/round-stool");
  const more = page.getByRole("main").getByRole("button", { name: "One more" });
  for (let i = 0; i < 5; i++) await more.click();
  await expect(more).toBeDisabled();
  await page.getByRole("button", { name: "Add to cart, $720" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(page.getByRole("button", { name: /^Cart 6 items$/ })).toBeVisible();
  await page.getByRole("button", { name: "Add to cart, $120" }).click();
  await expect(page.getByText("You already have the most we can sell you, 6.")).toBeVisible();
});

test("a sold-out product can't be bought", async ({ page }) => {
  await page.goto("/product/pepper-mill");
  await expect(page.getByRole("button", { name: "Sold out" })).toBeDisabled();
});

test("checkout explains what's missing, then places the order", async ({ page }) => {
  await page.goto("/product/gooseneck-kettle");
  await page.getByRole("button", { name: "Add to cart, $74" }).click();
  await page.getByRole("link", { name: "Go to checkout" }).click();
  const summary = page.getByRole("complementary", { name: "Order summary" });
  await expect(summary).toContainText("$82");

  await page.getByRole("button", { name: "Place test order" }).click();
  await expect(page.getByLabel("Email address")).toBeFocused();
  for (const text of ["Enter your email address", "Enter your full name", "Enter your street address", "Enter your town or city", "Enter your postal code"]) await expect(page.getByText(text)).toBeVisible();
  await expect(page.locator("#country-error")).toHaveText("Choose a country");

  await page.getByLabel("Email address").fill("not-an-email");
  await expect(page.getByText("Enter an email address like name@example.com")).toBeVisible();
  await page.getByLabel("Email address").fill("test@example.com");
  await page.getByLabel("Full name").fill("Test Person");
  await page.getByLabel("Street address").fill("1 Test Road");
  await page.getByLabel("Town or city").fill("Bangkok");
  await page.getByLabel("Postal code").fill("10110");
  await page.getByLabel("Country").selectOption("Thailand");
  await page.getByRole("radio", { name: /Express/ }).check();
  await expect(summary).toContainText("$92");

  await page.getByRole("button", { name: "Place test order" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Thanks, Test. Your test order is placed.");
  await expect(page.getByRole("button", { name: /^Cart 0 items$/ })).toBeVisible();
});
