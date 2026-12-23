"use client";

import Form from "next/form";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { categories } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { totals } from "@/lib/pricing";
import { BagIcon, SearchIcon } from "./icons";
import { Wordmark } from "./wordmark";

function Search() {
  const q = useSearchParams().get("q") ?? "";
  return <SearchForm key={q} q={q} />;
}

function SearchForm({ q = "" }: { q?: string }) {
  return (
    <Form action="/shop" role="search" className="relative flex-1 max-md:order-last max-md:basis-full">
      <label htmlFor="search" className="sr-only">Search products</label>
      <input id="search" name="q" type="search" defaultValue={q} placeholder="Search for a lamp, a beanie, a kettle" autoComplete="off" className="h-12 w-full rounded-full bg-mist pl-5 pr-14 placeholder:text-quiet" />
      <button aria-label="Search" className="absolute right-1 top-1 grid size-10 place-items-center rounded-full hover:bg-white"><SearchIcon /></button>
    </Form>
  );
}

function CategoryLinks({ active }: { active?: string | null }) {
  const cls = "block whitespace-nowrap border-b-2 py-3 font-medium";
  return (
    <ul className="flex gap-5 overflow-x-auto md:gap-7 [scrollbar-width:none]">
      {categories.map((c) => (
        <li key={c.id}>
          <Link href={`/shop?category=${c.id}`} aria-current={active === c.id ? "page" : undefined} className={`${cls} ${active === c.id ? "border-pine" : "border-transparent hover:border-line"}`}>{c.name}</Link>
        </li>
      ))}
    </ul>
  );
}

function ActiveCategoryLinks() {
  const params = useSearchParams();
  const path = usePathname();
  return <CategoryLinks active={path === "/shop" ? params.get("category") : null} />;
}

export function Header() {
  const items = useCart((s) => s.items);
  const setDrawer = useCart((s) => s.setDrawer);
  const { count } = totals(items);

  useEffect(() => {
    void useCart.persist.rehydrate();
    // Keep the cart in step when it changes in another tab.
    const sync = (e: StorageEvent) => { if (e.key === "mew-cart") void useCart.persist.rehydrate(); };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  return (
    <header className="border-b border-line bg-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
      <div className="wrap flex flex-wrap items-center gap-x-8 gap-y-3 pt-4 md:gap-x-12">
        <Link href="/" className="py-2"><Wordmark className="h-8 w-auto md:h-9" /></Link>
        <Suspense fallback={<SearchForm />}><Search /></Suspense>
        <button onClick={() => setDrawer(true)} className="ml-auto flex h-12 items-center gap-2 font-semibold md:ml-0" aria-label={`Open cart, ${count} ${count === 1 ? "item" : "items"}`}>
          <BagIcon /> Cart
          <span className={`grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-sm tabular-nums ${count ? "bg-pine text-white" : "bg-mist"}`}>{count}</span>
        </button>
      </div>
      <nav aria-label="Categories" className="wrap mt-1">
        <Suspense fallback={<CategoryLinks />}><ActiveCategoryLinks /></Suspense>
      </nav>
    </header>
  );
}
