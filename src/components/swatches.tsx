"use client";

import { useId } from "react";
import type { Color } from "@/lib/catalog";

type Props = { name: string; legend: string; colors: Color[]; value: string; onChange: (id: string) => void; small?: boolean };

export function Swatches({ name, legend, colors, value, onChange, small }: Props) {
  const group = name + useId();
  return (
    <fieldset className={small ? "-ml-1.5 mt-1" : ""}>
      <legend className={small ? "sr-only" : "mb-2"}>
        {small ? legend : <><span className="font-semibold">Color:</span> {colors.find((c) => c.id === value)?.name}</>}
      </legend>
      <div className={`flex ${small ? "" : "-ml-1 gap-1"}`}>
        {colors.map((c) => (
          <label key={c.id} title={c.name} className={`grid place-items-center rounded-full has-focus-visible:outline-3 has-focus-visible:outline-pine ${small ? "size-8" : "size-12"}`}>
            <input type="radio" name={group} value={c.id} checked={value === c.id} onChange={() => onChange(c.id)} className="peer sr-only" />
            <span className={`block rounded-full border border-black/25 peer-checked:ring-2 peer-checked:ring-ink peer-checked:ring-offset-2 ${small ? "size-4" : "size-8"}`} style={{ background: c.hex }} />
            <span className="sr-only">{c.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
