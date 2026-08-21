"use client";

import { SHOP_SORT_OPTIONS } from "@/lib/product-filters";
import { cn } from "@/lib/utils";
import type { ShopSortOption } from "@/types/shop";
import { useShopQuery } from "@/features/shop/use-shop-query";

type ProductSortProps = {
  value: ShopSortOption;
  className?: string;
};

export function ProductSort({ value, className }: ProductSortProps) {
  const { isPending, updateShopQuery } = useShopQuery();

  return (
    <label className={cn("grid min-w-44 gap-2", className)}>
      <span className="text-sm font-medium leading-none text-foreground">
        Sort
      </span>
      <select
        value={value}
        disabled={isPending}
        onChange={(event) =>
          updateShopQuery(
            { sort: event.target.value as ShopSortOption },
            { method: "push" },
          )
        }
        className="h-11 min-w-0 rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm transition-colors duration-standard hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-45"
      >
        {SHOP_SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
