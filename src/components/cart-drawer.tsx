"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useCart } from "@/lib/cart";
import { money, totals } from "@/lib/pricing";
import { CartLines, DeliveryNote } from "./cart-lines";
import { CloseIcon } from "./icons";

export function CartDrawer() {
  const { items, drawerOpen, setDrawer } = useCart();
  const ref = useRef<HTMLDialogElement>(null);
  const { count, subtotal, untilFree } = totals(items);
  const close = () => setDrawer(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (drawerOpen && !d.open) d.showModal();
    if (!drawerOpen && d.open) d.close();
    document.documentElement.style.overflow = drawerOpen ? "hidden" : "";
  }, [drawerOpen]);

  return (
    <dialog ref={ref} onClose={close} onClick={(e) => e.target === ref.current && close()} aria-labelledby="drawer-title" className="drawer ml-auto mr-0 h-dvh max-h-none w-full max-w-md bg-white text-ink">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 id="drawer-title" className="text-xl font-semibold">Your cart</h2>
          <button onClick={close} aria-label="Close cart" className="-mr-2 grid size-11 place-items-center rounded-full hover:bg-mist"><CloseIcon /></button>
        </div>
        {count === 0 ? (
          <div className="grid flex-1 place-content-center justify-items-center gap-5 p-6 text-center">
            <p className="text-lg">Your cart is empty.</p>
            <Link href="/shop" onClick={close} className="btn">Shop everything</Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6"><CartLines onNavigate={close} /></div>
            <div className="space-y-4 border-t border-line p-6">
              <DeliveryNote untilFree={untilFree} />
              <p className="flex justify-between text-lg font-semibold"><span>Subtotal</span><span className="tabular-nums">{money(subtotal)}</span></p>
              <Link href="/checkout" onClick={close} className="btn w-full">Go to checkout</Link>
              <Link href="/cart" onClick={close} className="link block text-center">View cart</Link>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
