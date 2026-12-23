"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getProduct } from "./catalog";
import { maxQty, type CartItem } from "./pricing";

type CartState = {
  items: CartItem[];
  /** False until the saved cart has loaded, so pages don't flash an empty cart. */
  ready: boolean;
  drawerOpen: boolean;
  add: (slug: string, color: string, qty?: number) => number;
  setQty: (slug: string, color: string, qty: number) => void;
  remove: (slug: string, color: string) => void;
  clear: () => void;
  setDrawer: (open: boolean) => void;
};

const same = (i: CartItem, slug: string, color: string) => i.slug === slug && i.color === color;

/** How many more of this line fit, counting the product's other colors against its stock. */
function room(items: CartItem[], slug: string, color: string) {
  const product = getProduct(slug);
  if (!product) return 0;
  const others = items.filter((i) => i.slug === slug && i.color !== color).reduce((s, i) => s + i.qty, 0);
  return Math.max(0, maxQty(product) - others);
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      ready: false,
      drawerOpen: false,
      /** Returns how many were really added, which can be fewer than asked for. */
      add: (slug, color, qty = 1) => {
        const { items } = get();
        const current = items.find((i) => same(i, slug, color))?.qty ?? 0;
        const next = Math.min(current + qty, room(items, slug, color));
        const added = next - current;
        if (added <= 0) return 0;
        set({
          items: current ? items.map((i) => (same(i, slug, color) ? { ...i, qty: next } : i)) : [...items, { slug, color, qty: next }],
        });
        return added;
      },
      setQty: (slug, color, qty) =>
        set(({ items }) => {
          const next = Math.min(Math.floor(qty), room(items, slug, color));
          return { items: next < 1 ? items.filter((i) => !same(i, slug, color)) : items.map((i) => (same(i, slug, color) ? { ...i, qty: next } : i)) };
        }),
      remove: (slug, color) => set(({ items }) => ({ items: items.filter((i) => !same(i, slug, color)) })),
      clear: () => set({ items: [] }),
      setDrawer: (drawerOpen) => set({ drawerOpen }),
    }),
    {
      name: "mew-cart",
      version: 1,
      skipHydration: true,
      partialize: (s) => ({ items: s.items }),
      onRehydrateStorage: () => () => useCart.setState({ ready: true }),
    },
  ),
);
