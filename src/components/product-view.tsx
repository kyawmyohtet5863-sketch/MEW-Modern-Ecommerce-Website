"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { detailImageFor, imageFor, type Product } from "@/lib/catalog";
import { FREE_DELIVERY_FROM, maxQty, money } from "@/lib/pricing";
import { AddToCart } from "./add-to-cart";
import { Price } from "./price";
import { QtyStepper } from "./qty-stepper";
import { Swatches } from "./swatches";

export function ProductViewFromUrl({ product }: { product: Product }) {
  const color = useSearchParams().get("color");
  return <ProductView key={color} product={product} initialColor={color} />;
}

export function ProductView({ product, initialColor }: { product: Product; initialColor?: string | null }) {
  const first = product.colors[0].id;
  const [color, setColor] = useState(product.colors.some((c) => c.id === initialColor) ? initialColor! : first);
  const [qty, setQty] = useState(1);
  const colorName = product.colors.find((c) => c.id === color)!.name;
  const choose = (id: string) => {
    setColor(id);
    window.history.replaceState(null, "", id === first ? window.location.pathname : `?color=${id}`);
  };
  const img = "w-full bg-mist object-cover";

  return (
    <div className="grid grid-cols-1 gap-x-14 gap-y-8 lg:grid-cols-[1.45fr_1fr]">
      <div className={`grid gap-4 ${color === first ? "sm:grid-cols-2" : ""}`}>
        <Image src={imageFor(product, color)} alt={`${product.name} in ${colorName}`} width={800} height={1000} preload sizes="(min-width: 1024px) 58vw, 100vw" className={`${img} ${color === first ? "aspect-[4/5]" : "aspect-[4/5] sm:aspect-[8/5]"}`} />
        {color === first && <Image src={detailImageFor(product)} alt={`Close view of the ${product.name.toLowerCase()}`} width={800} height={1000} sizes="(min-width: 1024px) 30vw, 100vw" className={`${img} aspect-[4/5]`} />}
      </div>
      <div className="lg:sticky lg:top-8 lg:self-start">
        <h1 className="title">{product.name}</h1>
        <div className="mt-3 text-xl"><Price product={product} /></div>
        <p className="mt-5 max-w-[46ch] text-lg">{product.summary}</p>
        <div className="mt-7">
          {product.colors.length > 1 ? <Swatches name="color" legend="Color" colors={product.colors} value={color} onChange={choose} /> : <p><span className="font-semibold">Color:</span> {colorName}</p>}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {product.stock > 0 && <QtyStepper value={qty} max={maxQty(product)} label={product.name} onChange={setQty} />}
          <AddToCart product={product} color={color} qty={qty} className="flex-1" />
        </div>
        <p className="mt-4 text-quiet">
          {product.stock === 0 ? "Sold out for now." : product.stock < 10 ? `Only ${product.stock} left.` : "In stock."}
          {product.stock > 0 && ` Free standard delivery on orders from ${money(FREE_DELIVERY_FROM)}.`}
        </p>
        <h2 className="mt-9 border-t border-line pt-6 font-semibold">Details</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 marker:text-pine">{product.details.map((d) => <li key={d}>{d}</li>)}</ul>
      </div>
    </div>
  );
}
