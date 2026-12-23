import type { MetadataRoute } from "next";
import { categories, products } from "@/lib/catalog";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/shop", ...categories.map((c) => `/shop?category=${c.id}`), "/help"];
  return [...paths.map((p) => ({ url: siteUrl + p })), ...products.map((p) => ({ url: `${siteUrl}/product/${p.slug}`, lastModified: p.added }))];
}
