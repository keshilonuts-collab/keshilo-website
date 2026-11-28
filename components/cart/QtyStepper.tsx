"use client";

export function QtyStepper({ value, onChange, small = false, max = 20 }: { value: number; onChange: (v: number) => void; small?: boolean; max?: number }) {
  const s = small ? "h-9 w-9 text-base" : "h-11 w-11 text-lg";
  return (
    <div className="inline-flex items-center rounded-full border border-line bg-white">
      <button type="button" className={`${s} rounded-full`} onClick={() => onChange(value - 1)} aria-label="Decrease quantity">−</button>
      <span className="min-w-7 text-center font-semibold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={`${s} rounded-full disabled:opacity-40`} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label="Increase quantity">+</button>
    </div>
  );
}
