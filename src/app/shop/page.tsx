import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { ShopFilters, SortSelect } from "@/components/shop-filters";
import { categoryName, filterProducts, type Filters } from "@/lib/catalog";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** A repeated parameter arrives as a list, so keep the first value. */
const clean = (raw: Awaited<Props["searchParams"]>): Filters => Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
const heading = (f: Filters) => (f.q?.trim() ? `Results for “${f.q.trim()}”` : (categoryName(f.category ?? "") ?? "Everything"));

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const f = clean(await searchParams);
  return { title: heading(f), robots: f.q ? { index: false } : undefined };
}

export default async function Shop({ searchParams }: Props) {
  const f = clean(await searchParams);
  const list = filterProducts(f);
  const active = [f.price, f.color, f.stock, f.category].filter(Boolean).length;
  return (
    <div className="wrap pt-10 md:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div>
          <h1 className="title">{heading(f)}</h1>
          <p role="status" className="mt-2 text-quiet">{list.length} {list.length === 1 ? "product" : "products"}</p>
        </div>
        <SortSelect />
      </div>
      <div className="mt-8 grid gap-x-12 gap-y-8 lg:grid-cols-[210px_1fr]">
        <aside aria-label="Filters">
          <details className="rounded-md border border-line lg:hidden">
            <summary className="px-4 py-3 font-semibold">Filters{active ? ` (${active} on)` : ""}</summary>
            <div className="border-t border-line p-4"><ShopFilters /></div>
          </details>
          <div className="max-lg:hidden"><ShopFilters /></div>
        </aside>
        {list.length ? (
          <div className="grid grid-cols-2 content-start gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6">
            {list.map((p, i) => <ProductCard key={`${p.slug}-${f.color ?? ""}`} product={p} initialColor={f.color} priority={i < 3} />)}
          </div>
        ) : (
          <div className="py-10">
            <h2 className="text-2xl font-semibold tracking-tight">Nothing matches yet</h2>
            <p className="mt-2 max-w-[48ch] text-lg text-quiet">{f.q ? "Check the spelling, try a simpler word, or turn off a filter." : "Turn off a filter to see more products."}</p>
            <Link href="/shop" className="btn mt-6">Show everything</Link>
          </div>
        )}
      </div>
    </div>
  );
}
