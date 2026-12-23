import Image from "next/image";
import Link from "next/link";
import { AddToCart } from "@/components/add-to-cart";
import { HeroScene } from "@/components/hero-scene";
import { Price } from "@/components/price";
import { ProductCard } from "@/components/product-card";
import { categories, detailImageFor, filterProducts, getProduct, imageFor, newest } from "@/lib/catalog";

export default function Home() {
  const pick = getProduct("over-ear-headphones")!;
  const small = filterProducts({ price: "0-30", stock: "in", sort: "price-asc" }).slice(0, 4);
  return (
    <>
      <section className="overflow-hidden bg-(--hero)">
        <div className="wrap relative z-10 flex flex-col items-start gap-x-10 gap-y-6 pt-10 md:flex-row md:items-end md:justify-between md:pt-14">
          <h1 className="max-w-[12ch] md:max-w-[16ch] text-[clamp(2.75rem,7vw,6.25rem)] font-semibold leading-[0.95] tracking-[-0.045em]">One shop for nearly everything</h1>
          <div className="max-w-[32ch] md:pb-2">
            <p className="text-lg">Everything in this photo is for sale. Pick something up.</p>
            <Link href="/shop" className="btn mt-5">Shop everything</Link>
          </div>
        </div>
        <div className="-mt-16 md:-mt-[15.5%]"><HeroScene /></div>
      </section>

      <section className="wrap mt-16 md:mt-24" aria-labelledby="cats">
        <h2 id="cats" className="title">Find your aisle</h2>
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => (
            <li key={c.id}>
              <Link href={`/shop?category=${c.id}`} className="group block">
                <Image src={imageFor(getProduct(c.cover)!)} alt="" width={800} height={1000} sizes="(min-width: 1024px) 16vw, 50vw" className="aspect-square w-full rounded-full bg-mist object-cover" />
                <span className="mt-4 block text-center text-lg font-semibold underline-offset-4 group-hover:underline">{c.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap mt-20 md:mt-32" aria-labelledby="new">
        <div className="flex items-end justify-between gap-6">
          <h2 id="new" className="title">Just in</h2>
          <Link href="/shop" className="link shrink-0 py-2">See all products</Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
          {newest(8).map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      </section>

      <section className="mt-20 grid bg-mist md:mt-32 md:grid-cols-2" aria-labelledby="pick">
        <Image src={detailImageFor(pick)} alt="Close view of the soft black ear cushions" width={800} height={1000} sizes="(min-width: 768px) 50vw, 100vw" className="aspect-square h-full w-full object-cover md:aspect-[5/4]" />
        <div className="flex flex-col items-start justify-center gap-5 px-5 py-14 md:px-16">
          <h2 id="pick" className="title">Quiet, wherever you are</h2>
          <p className="max-w-[44ch] text-lg">{pick.summary} One charge lasts up to 40 hours.</p>
          <div className="text-lg"><p className="font-semibold">{pick.name}</p><Price product={pick} /></div>
          <AddToCart product={pick} color={pick.colors[0].id} />
          <Link href={`/product/${pick.slug}`} className="link py-1">See the details</Link>
        </div>
      </section>

      <section className="wrap mt-20 md:mt-32" aria-labelledby="small">
        <div className="flex items-end justify-between gap-6">
          <h2 id="small" className="title">Good things under $30</h2>
          <Link href="/shop?price=0-30" className="link shrink-0 py-2">See all under $30</Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
          {small.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      </section>
    </>
  );
}
