"use client";

import { useEffect, useId, useState } from "react";
import { Search, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { useShopQuery } from "@/features/shop/use-shop-query";

type ProductSearchProps = {
  initialValue: string;
  className?: string;
};

export function ProductSearch({ initialValue, className }: ProductSearchProps) {
  const inputId = useId();
  const [value, setValue] = useState(initialValue);
  const { isPending, updateShopQuery } = useShopQuery();

  useEffect(() => {
    const normalizedValue = value.trim();

    if (normalizedValue === initialValue.trim()) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      updateShopQuery({ q: normalizedValue || null });
    }, 300);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [initialValue, updateShopQuery, value]);

  return (
    <form
      role="search"
      className={cn("grid gap-2", className)}
      onSubmit={(event) => {
        event.preventDefault();
        updateShopQuery(
          { q: value.trim() || null },
          { method: "push" },
        );
      }}
    >
      <label
        htmlFor={inputId}
        className="text-sm font-medium leading-none text-foreground"
      >
        Search products
      </label>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          id={inputId}
          type="search"
          value={value}
          placeholder="Search graphic tees"
          aria-controls="shop-product-results"
          aria-busy={isPending || undefined}
          onChange={(event) => setValue(event.target.value)}
          className="h-12 w-full rounded-md border border-input bg-background px-11 text-sm text-foreground shadow-sm transition-colors duration-standard placeholder:text-muted-foreground hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        />
        {value ? (
          <button
            type="button"
            aria-label="Clear product search"
            onClick={() => {
              setValue("");
              updateShopQuery({ q: null });
            }}
            className="absolute right-2 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors duration-standard hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>
      <span className="sr-only" aria-live="polite">
        {isPending ? "Updating product results." : ""}
      </span>
    </form>
  );
}
