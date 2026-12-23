import { expect, test } from "@playwright/test";

test("search finds a product, and helps when nothing matches", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("searchbox").fill("mug");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/q=mug/);
  await expect(page.getByRole("searchbox")).toHaveValue("mug");
  await expect(page.getByRole("heading", { name: "Everyday mug" })).toBeVisible();

  await page.goto("/shop?q=xyzzy");
  await expect(page.getByText("Nothing matches yet")).toBeVisible();
  await page.getByRole("link", { name: "Show everything" }).click();
  await expect(page.getByRole("status")).toHaveText("24 products");
});

test("filters combine, live in the URL and undo with Back", async ({ page, isMobile }) => {
  await page.goto("/shop");
  if (isMobile) await page.getByText("Filters", { exact: true }).click();
  await page.getByRole("radio", { name: "Kitchen" }).check();
  await expect(page.getByRole("status")).toHaveText("4 products");
  await page.getByRole("checkbox", { name: "Hide sold-out products" }).check();
  await expect(page.getByRole("status")).toHaveText("3 products");
  await expect(page).toHaveURL(/category=kitchen&stock=in/);
  await page.goBack();
  await expect(page.getByRole("status")).toHaveText("4 products");
});

test("sorting by price puts the dearest first", async ({ page }) => {
  await page.goto("/shop");
  await page.getByLabel("Sort by").selectOption("price-desc");
  await expect(page.getByRole("article").first()).toContainText("Smart watch");
});

test("an unknown product is a real 404", async ({ page }) => {
  const response = await page.goto("/product/nope");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("We can't find that page");
});

test("product pages remember what you looked at", async ({ page }) => {
  const recent = page.getByRole("region", { name: "Recently viewed" });
  await page.goto("/product/yoga-mat");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Yoga mat");
  await expect(recent).toHaveCount(0);
  await page.goto("/product/everyday-mug");
  await expect(recent.getByRole("article")).toHaveCount(1);
  await expect(recent).toContainText("Yoga mat");
});
