"use client";

import { X } from "lucide-react";

import { Badge, Button } from "@/components/ui";
import { formatProductPrice } from "@/lib/commerce/mappers";
import type { ShopFilterOptions } from "@/lib/product-filters";
import type { ShopQueryUpdates } from "@/lib/shop-url";
import type { ShopFilters } from "@/types/shop";
import { useShopQuery } from "@/features/shop/use-shop-query";

type ActiveFiltersProps = {
  filters: ShopFilters;
  options: ShopFilterOptions;
};

type ActiveFilterChip = {
  id: string;
  label: string;
  updates: ShopQueryUpdates;
};

function createOptionMap<Value extends string>(
  options: readonly { value: Value; label: string }[],
) {
  return new Map<Value, string>(
    options.map((option) => [option.value, option.label]),
  );
}

function removeValue<Value extends string>(
  selectedValues: readonly Value[],
  value: Value,
) {
  return selectedValues.filter((selectedValue) => selectedValue !== value);
}

export function ActiveFilters({ filters, options }: ActiveFiltersProps) {
  const { clearShopQuery, updateShopQuery } = useShopQuery();
  const categoryLabels = createOptionMap(options.categories);
  const collectionLabels = createOptionMap(options.collections);
  const colorLabels = createOptionMap(options.colors);
  const chips: ActiveFilterChip[] = [];

  if (filters.q) {
    chips.push({
      id: "search",
      label: `Search: ${filters.q}`,
      updates: { q: null },
    });
  }

  for (const value of filters.category) {
    chips.push({
      id: `category-${value}`,
      label: categoryLabels.get(value) ?? value,
      updates: { category: removeValue(filters.category, value) },
    });
  }

  for (const value of filters.collection) {
    chips.push({
      id: `collection-${value}`,
      label: collectionLabels.get(value) ?? value,
      updates: { collection: removeValue(filters.collection, value) },
    });
  }

  if (filters.minPrice !== null) {
    chips.push({
      id: "minimum-price",
      label: `Min: ${formatProductPrice(
        filters.minPrice,
        options.priceBounds.currencyCode,
      )}`,
      updates: { min_price: null },
    });
  }

  if (filters.maxPrice !== null) {
    chips.push({
      id: "maximum-price",
      label: `Max: ${formatProductPrice(
        filters.maxPrice,
        options.priceBounds.currencyCode,
      )}`,
      updates: { max_price: null },
    });
  }

  for (const value of filters.sizes) {
    chips.push({
      id: `size-${value}`,
      label: `Size: ${value}`,
      updates: { size: removeValue(filters.sizes, value) },
    });
  }

  for (const value of filters.colors) {
    const label = colorLabels.get(value) ?? value;

    chips.push({
      id: `color-${value}`,
      label: `Color: ${label}`,
      updates: { color: removeValue(filters.colors, value) },
    });
  }

  if (filters.inStock) {
    chips.push({
      id: "availability-in-stock",
      label: "In Stock",
      updates: { availability: null },
    });
  }

  if (chips.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Active filters">
      {chips.map((chip) => (
        <Badge key={chip.id} variant="muted" className="gap-1.5 pr-1">
          <span>{chip.label}</span>
          <button
            type="button"
            aria-label={`Remove ${chip.label} filter`}
            onClick={() =>
              updateShopQuery(chip.updates, { method: "push" })
            }
            className="inline-flex size-5 items-center justify-center rounded-sm text-muted-foreground transition-colors duration-standard hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </Badge>
      ))}
      <Button
        variant="ghost"
        size="sm"
        className="h-8 px-2 text-xs text-muted-foreground"
        onClick={() => clearShopQuery({ method: "push" })}
      >
        Clear all
      </Button>
    </div>
  );
}
