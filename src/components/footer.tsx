import Link from "next/link";
import { categories } from "@/lib/catalog";
import { FREE_DELIVERY_FROM, money } from "@/lib/pricing";
import { Wordmark } from "./wordmark";

export function Footer() {
  return (
    <footer className="mt-24 bg-pine text-white md:mt-32 [&_:focus-visible]:outline-white">
      <div className="wrap grid gap-12 py-14 md:grid-cols-[2fr_1fr_1fr] md:py-20">
        <div>
          <Wordmark className="h-14 w-auto md:h-20" />
          <p className="mt-6 max-w-[38ch] text-lg">Free standard delivery from {money(FREE_DELIVERY_FROM)}. If something isn&apos;t right, send it back within 30 days.</p>
        </div>
        <nav aria-label="Shop">
          <h2 className="font-semibold">Shop</h2>
          <ul className="mt-3 space-y-1">
            {categories.map((c) => <li key={c.id}><Link className="inline-block py-1 underline-offset-4 hover:underline" href={`/shop?category=${c.id}`}>{c.name}</Link></li>)}
          </ul>
        </nav>
        <nav aria-label="Help">
          <h2 className="font-semibold">Help</h2>
          <ul className="mt-3 space-y-1">
            <li><Link className="inline-block py-1 underline-offset-4 hover:underline" href="/help#delivery">Delivery</Link></li>
            <li><Link className="inline-block py-1 underline-offset-4 hover:underline" href="/help#returns">Returns</Link></li>
            <li><Link className="inline-block py-1 underline-offset-4 hover:underline" href="/help#demo">About this demo</Link></li>
          </ul>
        </nav>
      </div>
      <p className="wrap border-t border-white/25 py-6">MEW is a demo store. Orders are tests, and nothing is charged or shipped.</p>
    </footer>
  );
}
