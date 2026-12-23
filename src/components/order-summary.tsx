import type { CartItem, DeliveryMethod } from "@/lib/pricing";
import { money, totals } from "@/lib/pricing";

export function SummaryRows({ items, method = "standard" }: { items: CartItem[]; method?: DeliveryMethod }) {
  const { subtotal, delivery, total } = totals(items, method);
  return (
    <dl className="space-y-2 tabular-nums">
      <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
      <div className="flex justify-between"><dt>Delivery</dt><dd>{delivery ? money(delivery) : "Free"}</dd></div>
      <div className="flex justify-between border-t border-line pt-3 text-xl font-semibold"><dt>Total</dt><dd>{money(total)}</dd></div>
    </dl>
  );
}
