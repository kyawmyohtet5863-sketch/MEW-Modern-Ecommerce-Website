import type { Product } from "@/lib/catalog";
import { money } from "@/lib/pricing";

export function Price({ product }: { product: Product }) {
  if (!product.compareAt) return <p className="tabular-nums">{money(product.price)}</p>;
  return (
    <p className="tabular-nums">
      <span className="font-semibold text-tomato">{money(product.price)}</span>{" "}
      <span className="text-quiet"><span className="sr-only">Was </span><s>{money(product.compareAt)}</s></span>
    </p>
  );
}
