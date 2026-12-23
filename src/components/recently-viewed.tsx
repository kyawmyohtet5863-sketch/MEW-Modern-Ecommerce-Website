"use client";

import { useEffect } from "react";
import { recentProducts, useRecent } from "@/lib/recent";
import { ProductCard } from "./product-card";

export function RecentlyViewed({ current }: { current: string }) {
  const { slugs, visit } = useRecent();
  useEffect(() => {
    void useRecent.persist.rehydrate();
    visit(current);
  }, [current, visit]);

  const list = recentProducts(slugs, current);
  if (!list.length) return null;
  return (
    <section className="mt-20 md:mt-28" aria-labelledby="recent">
      <h2 id="recent" className="title">Recently viewed</h2>
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
        {list.map((p) => <ProductCard key={p.slug} product={p} />)}
      </div>
    </section>
  );
}
