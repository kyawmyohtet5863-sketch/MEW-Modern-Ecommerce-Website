"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getProduct, type Product } from "./catalog";

const KEEP = 5;

type Recent = { slugs: string[]; visit: (slug: string) => void };

/** Products this browser has opened, newest first. Nothing leaves the browser. */
export const useRecent = create<Recent>()(
  persist((set) => ({ slugs: [], visit: (slug) => set((s) => ({ slugs: [slug, ...s.slugs.filter((x) => x !== slug)].slice(0, KEEP) })) }), {
    name: "mew-recent",
    version: 1,
    skipHydration: true,
  }),
);

/** The products to show, leaving out the one on screen and any that are gone. */
export const recentProducts = (slugs: string[], current: string): Product[] =>
  slugs.filter((s) => s !== current).flatMap((s) => getProduct(s) ?? []).slice(0, KEEP - 1);
