import { beforeEach, describe, expect, it } from "vitest";
import { filterProducts, products } from "./catalog";
import { useCart } from "./cart";
import { checkoutSchema } from "./checkout";
import { totals } from "./pricing";

describe("catalog", () => {
  it("has unique slugs and at least one color each", () => {
    expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
    expect(products.every((p) => p.colors.length > 0)).toBe(true);
  });
  it("searches names, details and colors, matching every word", () => {
    expect(filterProducts({ q: "pine lamp" }).map((p) => p.slug)).toEqual(["dome-table-lamp"]);
    expect(filterProducts({ q: "zzz" })).toEqual([]);
  });
  it("combines filters and puts a boundary price in one range only", () => {
    expect(filterProducts({ category: "kitchen", stock: "in" }).some((p) => p.slug === "pepper-mill")).toBe(false);
    const counts = ["0-30", "30-75", "75-150", "150-"].map((price) => filterProducts({ price }).length);
    expect(counts.reduce((a, b) => a + b)).toBe(products.length);
  });
  it("sorts by price", () => {
    const prices = filterProducts({ sort: "price-asc" }).map((p) => p.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });
});

describe("cart", () => {
  beforeEach(() => useCart.setState({ items: [] }));
  const { add, setQty } = useCart.getState();

  it("merges the same color and keeps different colors apart", () => {
    add("everyday-mug", "tomato"); add("everyday-mug", "tomato"); add("everyday-mug", "sky");
    expect(useCart.getState().items).toEqual([{ slug: "everyday-mug", color: "tomato", qty: 2 }, { slug: "everyday-mug", color: "sky", qty: 1 }]);
  });
  it("never goes past stock, even across colors", () => {
    expect(add("round-stool", "tomato", 5)).toBe(5);
    expect(add("round-stool", "oak", 5)).toBe(1); // 6 in stock
    expect(add("round-stool", "oak", 1)).toBe(0);
  });
  it("refuses sold-out products", () => expect(add("pepper-mill", "cobalt")).toBe(0));
  it("removes a line set to zero", () => {
    add("everyday-mug", "sky"); setQty("everyday-mug", "sky", 0);
    expect(useCart.getState().items).toEqual([]);
  });
});

describe("totals", () => {
  it("charges delivery below $75 and not from $75", () => {
    expect(totals([{ slug: "portable-speaker", color: "pine", qty: 1 }])).toMatchObject({ subtotal: 79, delivery: 0, total: 79 });
    expect(totals([{ slug: "gooseneck-kettle", color: "chalk", qty: 1 }])).toMatchObject({ subtotal: 74, delivery: 8, total: 82, untilFree: 1 });
  });
  it("always charges for express", () => expect(totals([{ slug: "smart-watch", color: "sky", qty: 1 }], "express").delivery).toBe(18));
  it("ignores unknown products saved in an old cart", () => expect(totals([{ slug: "gone", color: "x", qty: 3 }])).toMatchObject({ count: 0, total: 0 }));
});

describe("checkout form", () => {
  const ok = { email: "a@b.co", name: "Aye Aye", address: "12 Main Road", city: "Bangkok", postcode: "10110", country: "Thailand", delivery: "standard" };
  it("accepts a complete form", () => expect(checkoutSchema.safeParse(ok).success).toBe(true));
  it("rejects a bad email and blank fields", () => {
    expect(checkoutSchema.safeParse({ ...ok, email: "nope" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...ok, name: "   " }).success).toBe(false);
  });
  it("asks for a country when none is chosen, in plain words", () => {
    const { country: _, ...missing } = ok;
    expect(checkoutSchema.safeParse(missing).error?.issues.map((i) => i.message)).toEqual(["Choose a country"]);
  });
});
