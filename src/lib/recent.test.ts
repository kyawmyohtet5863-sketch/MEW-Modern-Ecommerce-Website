import { beforeEach, expect, it } from "vitest";
import { recentProducts, useRecent } from "./recent";

beforeEach(() => useRecent.setState({ slugs: [] }));
const { visit } = useRecent.getState();
const seen = () => useRecent.getState().slugs;

it("puts the newest first, without repeats", () => {
  ["everyday-mug", "yoga-mat", "everyday-mug"].forEach(visit);
  expect(seen()).toEqual(["everyday-mug", "yoga-mat"]);
});

it("keeps only the last five", () => {
  ["a", "b", "c", "d", "e", "f"].forEach(visit);
  expect(seen()).toEqual(["f", "e", "d", "c", "b"]);
});

it("skips the open product and products that no longer exist", () => {
  expect(recentProducts(["yoga-mat", "gone", "everyday-mug"], "yoga-mat").map((p) => p.slug)).toEqual(["everyday-mug"]);
});
