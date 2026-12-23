"use client";

import { MinusIcon, PlusIcon } from "./icons";

export function QtyStepper({ value, max, label, onChange }: { value: number; max: number; label: string; onChange: (n: number) => void }) {
  const cls = "grid size-11 place-items-center rounded-full hover:bg-mist disabled:text-line disabled:hover:bg-transparent";
  return (
    <div role="group" aria-label={`Quantity of ${label}`} className="inline-flex items-center rounded-full border border-line">
      <button type="button" className={cls} disabled={value <= 1} onClick={() => onChange(value - 1)} aria-label="One less"><MinusIcon /></button>
      <span aria-live="polite" className="w-7 text-center font-semibold tabular-nums">{value}</span>
      <button type="button" className={cls} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label="One more"><PlusIcon /></button>
    </div>
  );
}
