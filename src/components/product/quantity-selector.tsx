"use client";

import { Minus, Plus } from "lucide-react";

type QuantitySelectorProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
};

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 10,
}: QuantitySelectorProps) {
  const canDecrease = value > min;
  const canIncrease = value < max;

  return (
    <div className="grid gap-3">
      <p className="text-sm font-medium leading-none text-foreground">
        Quantity
      </p>
      <div className="inline-flex w-fit items-center rounded-md border border-border bg-background">
        <button
          type="button"
          aria-label="Decrease quantity"
          disabled={!canDecrease}
          onClick={() => onChange(Math.max(min, value - 1))}
          className="inline-flex size-11 items-center justify-center text-foreground transition-colors duration-standard hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Minus className="size-4" aria-hidden="true" />
        </button>
        <output
          aria-live="polite"
          aria-label={`Quantity ${value}`}
          className="min-w-12 text-center text-sm font-medium leading-none text-foreground"
        >
          {value}
        </output>
        <button
          type="button"
          aria-label="Increase quantity"
          disabled={!canIncrease}
          onClick={() => onChange(Math.min(max, value + 1))}
          className="inline-flex size-11 items-center justify-center text-foreground transition-colors duration-standard hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Plus className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
