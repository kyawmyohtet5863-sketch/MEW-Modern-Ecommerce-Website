"use client";

import Image from "next/image";
import Link from "next/link";
import { imageFor } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { FREE_DELIVERY_FROM, maxQty, money, totals } from "@/lib/pricing";
import { QtyStepper } from "./qty-stepper";

export function CartLines({ onNavigate }: { onNavigate?: () => void }) {
  const { items, setQty, remove } = useCart();
  const { lines } = totals(items);
  return (
    <ul className="divide-y divide-line">
      {lines.map((l) => {
        const others = lines.filter((x) => x.slug === l.slug && x.color !== l.color).reduce((s, x) => s + x.qty, 0);
        const label = `${l.product.name}, ${l.colorName}`;
        return (
          <li key={l.slug + l.color} className="flex gap-4 py-5">
            <Link href={`/product/${l.slug}?color=${l.color}`} onClick={onNavigate} className="shrink-0" tabIndex={-1} aria-hidden>
              <Image src={imageFor(l.product, l.color)} alt="" width={96} height={120} className="h-[120px] w-24 bg-mist object-cover" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex justify-between gap-4">
                <Link href={`/product/${l.slug}?color=${l.color}`} onClick={onNavigate} className="font-semibold hover:underline">{l.product.name}</Link>
                <span className="tabular-nums">{money(l.total)}</span>
              </div>
              <p className="text-quiet">{l.colorName}</p>
              <div className="mt-auto flex items-center justify-between">
                <QtyStepper value={l.qty} max={maxQty(l.product) - others} label={label} onChange={(q) => setQty(l.slug, l.color, q)} />
                <button onClick={() => remove(l.slug, l.color)} className="link min-h-11" aria-label={`Remove ${label}`}>Remove</button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function DeliveryNote({ untilFree }: { untilFree: number }) {
  return (
    <p className="text-quiet">
      {untilFree > 0 ? `Add ${money(untilFree)} more for free standard delivery.` : `Your order has free standard delivery, because it's ${money(FREE_DELIVERY_FROM)} or more.`}
    </p>
  );
}
