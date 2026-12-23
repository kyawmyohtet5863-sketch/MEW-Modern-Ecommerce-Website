import data from "@/data/products.json";

export type CategoryId = "home" | "kitchen" | "tech" | "style" | "beauty" | "play";
export type Color = { id: string; name: string; hex: string };
export type Product = {
  slug: string;
  name: string;
  category: CategoryId;
  price: number;
  compareAt?: number;
  added: string;
  featured: boolean;
  stock: number;
  colors: Color[];
  summary: string;
  details: string[];
};

export const products = data as Product[];

export const categories: { id: CategoryId; name: string; cover: string }[] = [
  { id: "home", name: "Home", cover: "fluted-vase" },
  { id: "kitchen", name: "Kitchen", cover: "everyday-mug" },
  { id: "tech", name: "Tech", cover: "over-ear-headphones" },
  { id: "style", name: "Style", cover: "ribbed-beanie" },
  { id: "beauty", name: "Beauty", cover: "cedar-perfume" },
  { id: "play", name: "Play and sport", cover: "stacking-rings" },
];

export const priceRanges = [
  { id: "0-30", label: "Under $30", min: 0, max: 30 },
  { id: "30-75", label: "$30 to $75", min: 30, max: 75 },
  { id: "75-150", label: "$75 to $150", min: 75, max: 150 },
  { id: "150-", label: "$150 and over", min: 150, max: Infinity },
] as const;

export const sorts = [
  { id: "new", label: "Newest" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "name", label: "Name" },
] as const;

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const categoryName = (id: string) => categories.find((c) => c.id === id)?.name;

export const imageFor = (p: Product, colorId = p.colors[0].id) => `/products/${p.slug}-${colorId}.webp`;
/** A close-up exists for each product's first color only. */
export const detailImageFor = (p: Product) => `/products/${p.slug}-${p.colors[0].id}-detail.webp`;

export const newest = (n: number) => [...products].sort((a, b) => b.added.localeCompare(a.added)).slice(0, n);

export const related = (p: Product, n = 4) => [
  ...products.filter((x) => x.category === p.category && x.slug !== p.slug),
  ...newest(products.length).filter((x) => x.category !== p.category),
].slice(0, n);

export type Filters = { q?: string; category?: string; color?: string; price?: string; stock?: string; sort?: string };

export function filterProducts(f: Filters, list = products): Product[] {
  const words = (f.q ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  const range = priceRanges.find((r) => r.id === f.price);
  const out = list.filter((p) => {
    const text = [p.name, p.summary, categoryName(p.category), ...p.details, ...p.colors.map((c) => c.name)].join(" ").toLowerCase();
    return (
      words.every((w) => text.includes(w)) &&
      (!f.category || p.category === f.category) &&
      (!f.color || p.colors.some((c) => c.id === f.color)) &&
      (!range || (p.price >= range.min && p.price < range.max)) &&
      (f.stock !== "in" || p.stock > 0)
    );
  });
  switch (f.sort) {
    case "price-asc": return out.sort((a, b) => a.price - b.price);
    case "price-desc": return out.sort((a, b) => b.price - a.price);
    case "name": return out.sort((a, b) => a.name.localeCompare(b.name));
    default: return out.sort((a, b) => b.added.localeCompare(a.added));
  }
}

/** Colors that at least two products share, so every option in the filter is useful. */
export const filterColors: Color[] = [...new Map(products.flatMap((p) => p.colors).map((c) => [c.id, c])).values()].filter(
  (c) => products.filter((p) => p.colors.some((x) => x.id === c.id)).length > 1,
);
