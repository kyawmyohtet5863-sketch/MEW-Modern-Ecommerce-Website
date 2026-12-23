"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useId, useOptimistic, useTransition } from "react";
import { categories, filterColors, priceRanges, sorts } from "@/lib/catalog";

/** Shows a choice right away, while the matching products load. */
function useParam() {
  const router = useRouter();
  const current = useSearchParams().toString();
  const [shown, setShown] = useOptimistic(current);
  const [, start] = useTransition();
  const params = new URLSearchParams(shown);
  const set = (key: string, value: string) => {
    const next = new URLSearchParams(shown);
    if (value) next.set(key, value);
    else next.delete(key);
    start(() => {
      setShown(next.toString());
      router.push(`/shop${next.size ? `?${next}` : ""}`, { scroll: false });
    });
  };
  return { params, set };
}

type Param = ReturnType<typeof useParam>;

function Choice({ name, legend, options, params, set }: { name: string; legend: string; options: { id: string; label: string; hex?: string }[] } & Param) {
  // The filters appear twice in the page (phone and desktop), so each copy needs its own radio group.
  const group = name + useId();
  const value = params.get(name) ?? "";
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{legend}</legend>
      {[{ id: "", label: "Any" } as (typeof options)[number], ...options].map((o) => (
        <label key={o.id} className="flex min-h-10 items-center gap-3">
          <input type="radio" name={group} value={o.id} checked={value === o.id} onChange={() => set(name, o.id)} className="size-5 accent-pine" />
          {o.hex && <span className="size-4 rounded-full border border-black/25" style={{ background: o.hex }} />}
          {o.label}
        </label>
      ))}
    </fieldset>
  );
}

export function ShopFilters() {
  const param = useParam();
  const { params, set } = param;
  return (
    <div className="space-y-8">
      <Choice name="category" legend="Category" options={categories.map((c) => ({ id: c.id, label: c.name }))} {...param} />
      <Choice name="price" legend="Price" options={priceRanges.map((r) => ({ id: r.id, label: r.label }))} {...param} />
      <Choice name="color" legend="Color" options={filterColors.map((c) => ({ id: c.id, label: c.name, hex: c.hex }))} {...param} />
      <label className="flex min-h-10 items-center gap-3">
        <input type="checkbox" checked={params.get("stock") === "in"} onChange={(e) => set("stock", e.target.checked ? "in" : "")} className="size-5 accent-pine" />
        Hide sold-out products
      </label>
    </div>
  );
}

export function SortSelect() {
  const { params, set } = useParam();
  return (
    <label className="flex items-center gap-3">
      <span className="shrink-0">Sort by</span>
      <select value={params.get("sort") ?? "new"} onChange={(e) => set("sort", e.target.value === "new" ? "" : e.target.value)} className="field w-auto">
        {sorts.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
      </select>
    </label>
  );
}
