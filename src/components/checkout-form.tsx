"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useCart } from "@/lib/cart";
import { checkoutSchema, countries, ORDER_KEY, type CheckoutValues, type Order } from "@/lib/checkout";
import { deliveryMethods, FREE_DELIVERY_FROM, money, totals, type DeliveryMethod } from "@/lib/pricing";
import { SummaryRows } from "./order-summary";

type Errors = Partial<Record<keyof CheckoutValues, string>>;

export function CheckoutForm() {
  const { items, ready, clear } = useCart();
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [method, setMethod] = useState<DeliveryMethod>("standard");
  const [placing, setPlacing] = useState(false);
  const { lines, count, subtotal } = totals(items, method);

  const validate = () => {
    const result = checkoutSchema.safeParse(Object.fromEntries(new FormData(form.current!)));
    const next: Errors = {};
    if (!result.success) for (const i of result.error.issues) next[i.path[0] as keyof CheckoutValues] ??= i.message;
    return { values: result.data, next };
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const { values, next } = validate();
    setErrors(next);
    if (!values) {
      const firstBad = [...form.current!.elements].find((el) => (el as HTMLInputElement).name in next);
      (firstBad as HTMLElement | undefined)?.focus();
      return;
    }
    setPlacing(true);
    const order: Order = { id: `MEW-${crypto.randomUUID().slice(0, 6).toUpperCase()}`, items, delivery: values.delivery, email: values.email, name: values.name };
    try { sessionStorage.setItem(ORDER_KEY, JSON.stringify(order)); } catch { /* Private mode: the confirmation page explains what to do. */ }
    router.push("/checkout/complete");
    clear();
  };

  /** Clear a field's error as soon as it's fixed, without flagging fields nobody has reached. */
  const recheck = (e: React.FocusEvent | React.ChangeEvent) => {
    const name = (e.target as HTMLInputElement).name as keyof CheckoutValues;
    if (errors[name]) setErrors((old) => ({ ...old, [name]: validate().next[name] }));
  };

  const input = (name: keyof CheckoutValues, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={name} className="mb-1.5 block font-medium">{label}</label>
      <input id={name} name={name} onChange={recheck} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${name}-error` : undefined} className={`field ${errors[name] ? "border-2 border-tomato" : ""}`} {...props} />
      {errors[name] && <p id={`${name}-error`} className="mt-1.5 text-tomato">{errors[name]}</p>}
    </div>
  );

  if (!ready || placing) return <div className="wrap min-h-[60vh] pt-14"><h1 className="title">Checkout</h1></div>;
  if (count === 0)
    return (
      <div className="wrap min-h-[50vh] pt-10 md:pt-14">
        <h1 className="title">Checkout</h1>
        <p className="mt-4 text-lg">Your cart is empty, so there&apos;s nothing to check out yet.</p>
        <Link href="/shop" className="btn mt-6">Shop everything</Link>
      </div>
    );

  return (
    <div className="wrap pt-10 md:pt-14">
      <h1 className="title">Checkout</h1>
      <form ref={form} onSubmit={submit} noValidate className="mt-8 grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_400px]">
        <div className="max-w-2xl space-y-10">
          <fieldset className="space-y-5">
            <legend className="mb-4 text-xl font-semibold">Where should it go?</legend>
            {input("email", "Email address", { type: "email", autoComplete: "email" })}
            {input("name", "Full name", { autoComplete: "name" })}
            {input("address", "Street address", { autoComplete: "street-address" })}
            <div className="grid gap-5 sm:grid-cols-2">
              {input("city", "Town or city", { autoComplete: "address-level2" })}
              {input("postcode", "Postal code", { autoComplete: "postal-code" })}
            </div>
            <div>
              <label htmlFor="country" className="mb-1.5 block font-medium">Country</label>
              <select id="country" name="country" defaultValue="" autoComplete="country-name" onChange={recheck} aria-invalid={!!errors.country} aria-describedby={errors.country ? "country-error" : undefined} className={`field ${errors.country ? "border-2 border-tomato" : ""}`}>
                <option value="" disabled>Choose a country</option>
                {countries.map((c) => <option key={c}>{c}</option>)}
              </select>
              {errors.country && <p id="country-error" className="mt-1.5 text-tomato">{errors.country}</p>}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-4 text-xl font-semibold">How fast?</legend>
            <div className="divide-y divide-line rounded-md border border-line">
              {(Object.keys(deliveryMethods) as DeliveryMethod[]).map((id) => {
                const m = deliveryMethods[id];
                const free = id === "standard" && subtotal >= FREE_DELIVERY_FROM;
                return (
                  <label key={id} className="flex min-h-16 items-center gap-4 px-4 py-3">
                    <input type="radio" name="delivery" value={id} checked={method === id} onChange={() => setMethod(id)} className="size-5 accent-pine" />
                    <span className="flex-1"><span className="font-semibold">{m.label}</span><br /><span className="text-quiet">{m.time}</span></span>
                    <span className="tabular-nums">{free ? "Free" : money(m.price)}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
          <section>
            <h2 className="mb-3 text-xl font-semibold">Payment</h2>
            <p className="max-w-[56ch]">This is a demo store, so there&apos;s nothing to pay and we don&apos;t ask for a card. Your details stay in this browser.</p>
          </section>
        </div>
        <aside aria-label="Order summary" className="space-y-5 self-start bg-mist p-6 lg:sticky lg:top-8">
          <ul className="space-y-3">
            {lines.map((l) => (
              <li key={l.slug + l.color} className="flex justify-between gap-4">
                <span>{l.qty} × {l.product.name}<br /><span className="text-quiet">{l.colorName}</span></span>
                <span className="tabular-nums">{money(l.total)}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-line pt-5"><SummaryRows items={items} method={method} /></div>
          <button className="btn w-full">Place test order</button>
          <Link href="/cart" className="link block text-center">Change your cart</Link>
        </aside>
      </form>
    </div>
  );
}
