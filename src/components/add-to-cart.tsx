"use client";

import { useState } from "react";
import type { Product } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { maxQty, money } from "@/lib/pricing";

export function AddToCart({ product, color, qty = 1, className = "" }: { product: Product; color: string; qty?: number; className?: string }) {
  const { add, setDrawer, ready } = useCart();
  const [note, setNote] = useState("");
  if (product.stock === 0) return <button disabled className={`btn ${className}`}>Sold out</button>;
  return (
    <>
      <button
        disabled={!ready}
        className={`btn ${className}`}
        onClick={() => {
          const added = add(product.slug, color, qty);
          setNote(added < qty ? (added === 0 ? `You already have the most we can sell you, ${maxQty(product)}.` : `We added ${added}, which is all we have left for you.`) : "");
          if (added > 0) setDrawer(true);
        }}
      >
        Add to cart, {money(product.price * qty)}
      </button>
      <p role="status" className="text-tomato empty:hidden">{note}</p>
    </>
  );
}
