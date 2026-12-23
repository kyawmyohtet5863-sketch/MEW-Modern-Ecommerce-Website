import { expect, test } from "@playwright/test";

test("the sitemap lists pages that all open", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1].replaceAll("&amp;", "&")));
  expect(urls).toHaveLength(33);
  for (const u of urls) expect((await request.get(u.pathname + u.search)).status(), u.href).toBe(200);
  expect(await (await request.get("/robots.txt")).text()).toContain("/sitemap.xml");
});

test("every color of a product points to one main address", async ({ page }) => {
  await page.goto("/product/everyday-mug?color=sky");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/product\/everyday-mug$/);
});
