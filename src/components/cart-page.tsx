"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";
import { totals } from "@/lib/pricing";
import { CartLines, DeliveryNote } from "./cart-lines";
import { SummaryRows } from "./order-summary";

export function CartPage() {
  const { items, ready } = useCart();
  const { count, untilFree } = totals(items);
  return (
    <div className="wrap min-h-[50vh] pt-10 md:pt-14">
      <h1 className="title">Your cart</h1>
      {ready && count === 0 && (
        <div className="mt-6">
          <p className="text-lg">Your cart is empty.</p>
          <Link href="/shop" className="btn mt-6">Shop everything</Link>
        </div>
      )}
      {ready && count > 0 && (
        <div className="mt-6 grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_380px]">
          <CartLines />
          <aside aria-label="Order summary" className="space-y-5 self-start bg-mist p-6">
            <SummaryRows items={items} />
            <DeliveryNote untilFree={untilFree} />
            <Link href="/checkout" className="btn w-full">Go to checkout</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
