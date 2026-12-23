import { getProduct, type Product } from "./catalog";

export const FREE_DELIVERY_FROM = 75;
export const MAX_PER_LINE = 10;

export const deliveryMethods = {
  standard: { label: "Standard", time: "3 to 5 working days", price: 8 },
  express: { label: "Express", time: "Next working day", price: 18 },
} as const;
export type DeliveryMethod = keyof typeof deliveryMethods;

export type CartItem = { slug: string; color: string; qty: number };
export type CartLine = CartItem & { product: Product; colorName: string; total: number };

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const usdWhole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
export const money = (n: number) => (Number.isInteger(n) ? usdWhole : usd).format(n);

/** The most of one product a person can order, across all its colors. */
export const maxQty = (p: Product) => Math.min(p.stock, MAX_PER_LINE);

/** Prices always come from the catalog, never from what is saved in the browser. */
export function toLines(items: CartItem[]): CartLine[] {
  return items.flatMap((i) => {
    const product = getProduct(i.slug);
    const color = product?.colors.find((c) => c.id === i.color);
    if (!product || !color || i.qty < 1) return [];
    return [{ ...i, product, colorName: color.name, total: product.price * i.qty }];
  });
}

export function totals(items: CartItem[], method: DeliveryMethod = "standard") {
  const lines = toLines(items);
  const subtotal = lines.reduce((s, l) => s + l.total, 0);
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const free = method === "standard" && subtotal >= FREE_DELIVERY_FROM;
  const delivery = count === 0 || free ? 0 : deliveryMethods[method].price;
  return { lines, count, subtotal, delivery, total: subtotal + delivery, untilFree: Math.max(0, FREE_DELIVERY_FROM - subtotal) };
}
