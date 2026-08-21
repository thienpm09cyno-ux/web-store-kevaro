"use client";

import Link from "next/link";

import type { CommerceProductSize } from "@/lib/commerce/types";
import { cn } from "@/lib/utils";

type SizeSelectorProps = {
  sizes: CommerceProductSize[];
  selectedSize: CommerceProductSize | null;
  onChange: (size: CommerceProductSize) => void;
  errorMessage?: string;
  unavailableSizes?: CommerceProductSize[];
};

export function SizeSelector({
  sizes,
  selectedSize,
  onChange,
  errorMessage,
  unavailableSizes = [],
}: SizeSelectorProps) {
  return (
    <fieldset
      className="grid gap-3"
      aria-describedby={errorMessage ? "size-selector-error" : undefined}
      aria-invalid={errorMessage ? "true" : undefined}
    >
      <legend className="text-sm font-medium leading-none text-foreground">
        Size
      </legend>
      <div className="-mt-1 flex justify-end">
        <Link
          href="/size-guide"
          className="text-sm font-medium leading-none text-muted-foreground underline-offset-4 transition-colors duration-standard hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Size Guide
        </Link>
      </div>
      <div
        className="grid grid-cols-2 gap-2 sm:grid-cols-5"
        role="radiogroup"
        aria-label="Size"
        aria-required="true"
      >
        {sizes.map((size) => {
          const isSelected = selectedSize === size;
          const isUnavailable = unavailableSizes.includes(size);

          return (
            <label
              key={size}
              className={cn(
                "inline-flex h-12 cursor-pointer items-center justify-center rounded-md border text-sm font-medium transition-colors duration-standard focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background",
                isSelected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:border-border-strong hover:bg-surface-muted",
                isUnavailable && "cursor-not-allowed opacity-45",
              )}
            >
              <input
                type="radio"
                name="size"
                value={size}
                checked={isSelected}
                disabled={isUnavailable}
                onChange={() => onChange(size)}
                className="sr-only"
              />
              {size}
            </label>
          );
        })}
      </div>
      {errorMessage ? (
        <p id="size-selector-error" className="text-sm leading-6 text-error">
          {errorMessage}
        </p>
      ) : null}
    </fieldset>
  );
}
