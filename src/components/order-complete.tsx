"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { imageFor } from "@/lib/catalog";
import { ORDER_KEY, type Order } from "@/lib/checkout";
import { deliveryMethods, toLines } from "@/lib/pricing";
import { SummaryRows } from "./order-summary";

export function OrderComplete() {
  const [order, setOrder] = useState<Order | null | undefined>();
  useEffect(() => {
    try { setOrder(JSON.parse(sessionStorage.getItem(ORDER_KEY) ?? "null")); } catch { setOrder(null); }
  }, []);

  if (order === undefined) return <div className="min-h-[60vh]" />;
  if (!order)
    return (
      <div className="wrap min-h-[50vh] pt-10 md:pt-14">
        <h1 className="title">No recent order here</h1>
        <p className="mt-4 max-w-[52ch] text-lg">Test orders are only kept in the browser tab that placed them.</p>
        <Link href="/shop" className="btn mt-6">Shop everything</Link>
      </div>
    );

  return (
    <div className="wrap grid gap-x-16 gap-y-10 pt-10 md:pt-14 lg:grid-cols-[1fr_400px]">
      <div>
        <h1 className="title">Thanks, {order.name.split(" ")[0]}. Your test order is placed.</h1>
        <p className="mt-4 max-w-[56ch] text-lg">Your order number is <strong>{order.id}</strong>. In a real store we&apos;d email {order.email} and deliver in {deliveryMethods[order.delivery].time.toLowerCase().replace("next", "one")}. Here, nothing is charged or shipped.</p>
        <Link href="/shop" className="btn mt-7">Keep shopping</Link>
      </div>
      <aside aria-label="Your order" className="space-y-5 self-start bg-mist p-6">
        <ul className="space-y-4">
          {toLines(order.items).map((l) => (
            <li key={l.slug + l.color} className="flex items-center gap-4">
              <Image src={imageFor(l.product, l.color)} alt="" width={64} height={80} className="h-20 w-16 bg-white object-cover" />
              <span>{l.qty} × {l.product.name}<br /><span className="text-quiet">{l.colorName}</span></span>
            </li>
          ))}
        </ul>
        <div className="border-t border-line pt-5"><SummaryRows items={order.items} method={order.delivery} /></div>
      </aside>
    </div>
  );
}
