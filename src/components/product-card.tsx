"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { imageFor, type Product } from "@/lib/catalog";
import { Price } from "./price";
import { Swatches } from "./swatches";

export function ProductCard({ product, initialColor, priority }: { product: Product; initialColor?: string; priority?: boolean }) {
  const [color, setColor] = useState(product.colors.some((c) => c.id === initialColor) ? initialColor! : product.colors[0].id);
  const href = `/product/${product.slug}${color === product.colors[0].id ? "" : `?color=${color}`}`;
  return (
    <article className="flex flex-col">
      <Link href={href} className="group flex flex-col">
        <div className="relative bg-mist">
          <Image src={imageFor(product, color)} alt="" width={800} height={1000} priority={priority} sizes="(min-width: 1024px) 25vw, 50vw" className="aspect-[4/5] w-full object-cover" />
          {product.stock === 0 && <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-sm font-semibold">Sold out</span>}
          {product.compareAt && <span className="absolute left-3 top-3 rounded-full bg-tomato px-3 py-1 text-sm font-semibold text-white">Save ${product.compareAt - product.price}</span>}
        </div>
        <h3 className="mt-3 font-semibold group-hover:underline group-hover:underline-offset-4">{product.name}</h3>
        <Price product={product} />
      </Link>
      {product.colors.length > 1 && <Swatches name={`${product.slug}-card`} legend={`${product.name} color`} colors={product.colors} value={color} onChange={setColor} small />}
    </article>
  );
}
