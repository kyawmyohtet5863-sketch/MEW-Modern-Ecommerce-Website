import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Colors are measured, so don't catch a button halfway through a fade.
test.use({ contextOptions: { reducedMotion: "reduce" } });

for (const path of ["/", "/shop", "/shop?q=xyzzy", "/product/dome-table-lamp", "/product/pepper-mill", "/cart", "/checkout", "/help"]) {
  test(`${path} is accessible, fits the screen and has no broken photos`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes[0].target} ${v.nodes[0].failureSummary}`)).toEqual([]);

    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    const srcs = await page.locator("main img").evaluateAll((imgs) => imgs.map((i) => (i as HTMLImageElement).src));
    for (const src of new Set(srcs)) expect((await page.request.get(src)).status(), src).toBe(200);
    expect(errors).toEqual([]);
  });
}
