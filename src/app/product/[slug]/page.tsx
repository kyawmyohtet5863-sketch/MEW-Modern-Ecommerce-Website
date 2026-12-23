import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductCard } from "@/components/product-card";
import { RecentlyViewed } from "@/components/recently-viewed";
import { ProductView, ProductViewFromUrl } from "@/components/product-view";
import { categoryName, getProduct, imageFor, products, related } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => products.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return {};
  return { title: p.name, description: p.summary, alternates: { canonical: `/product/${p.slug}` }, openGraph: { title: p.name, description: p.summary, images: [imageFor(p)] } };
}

export default async function ProductPage({ params }: Props) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  return (
    <div className="wrap pt-6">
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex gap-2 text-quiet">
          <li><Link href="/shop" className="link">Shop</Link></li>
          <li aria-hidden>/</li>
          <li><Link href={`/shop?category=${p.category}`} className="link">{categoryName(p.category)}</Link></li>
        </ol>
      </nav>
      <Suspense fallback={<ProductView product={p} />}><ProductViewFromUrl product={p} /></Suspense>
      <section className="mt-20 md:mt-28" aria-labelledby="more">
        <h2 id="more" className="title">You might also like</h2>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
          {related(p).map((x) => <ProductCard key={x.slug} product={x} />)}
        </div>
      </section>
      <RecentlyViewed current={p.slug} />
    </div>
  );
}
