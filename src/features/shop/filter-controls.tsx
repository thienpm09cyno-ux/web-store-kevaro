"use client";

import type { FormEvent, ReactNode } from "react";
import { useState } from "react";

import { Button } from "@/components/ui";
import type {
  CommerceProductCategory,
  CommerceProductColorValue,
  CommerceProductSize,
} from "@/lib/commerce/types";
import { formatProductPrice } from "@/lib/commerce/mappers";
import {
  countActiveShopFilters,
  type ColorFilterOption,
  type FilterOption,
  type ShopFilterOptions,
} from "@/lib/product-filters";
import type { ShopQueryUpdates } from "@/lib/shop-url";
import { cn } from "@/lib/utils";
import type { ShopFilters } from "@/types/shop";
import { useShopQuery } from "@/features/shop/use-shop-query";

type FilterControlsProps = {
  filters: ShopFilters;
  options: ShopFilterOptions;
  className?: string;
  showClearButton?: boolean;
};

type FilterGroupProps<
  Value extends string,
  Option extends FilterOption<Value> = FilterOption<Value>,
> = {
  id: string;
  legend: string;
  options: readonly Option[];
  selectedValues: readonly Value[];
  onToggle: (value: Value) => void;
  renderVisual?: (option: Option) => ReactNode;
};

type FilterKey = "category" | "collection" | "size" | "color";

const filterFieldsetClassName =
  "border-t border-border py-6 first:border-t-0 first:pt-0";
const filterHeadingClassName =
  "mb-4 text-sm font-medium leading-none text-foreground";

function toggleValue<Value extends string>(
  selectedValues: readonly Value[],
  value: Value,
) {
  return selectedValues.includes(value)
    ? selectedValues.filter((selectedValue) => selectedValue !== value)
    : [...selectedValues, value];
}

function FilterGroup<
  Value extends string,
  Option extends FilterOption<Value> = FilterOption<Value>,
>({
  id,
  legend,
  options,
  selectedValues,
  onToggle,
  renderVisual,
}: FilterGroupProps<Value, Option>) {
  return (
    <fieldset className={filterFieldsetClassName}>
      <legend className="sr-only">{legend}</legend>
      <div className={filterHeadingClassName} aria-hidden="true">
        {legend}
      </div>
      <div className="grid gap-3">
        {options.map((option) => {
          const inputId = `${id}-${option.value}`;
          const isSelected = selectedValues.includes(option.value);

          return (
            <label
              key={option.value}
              htmlFor={inputId}
              className="flex min-h-6 cursor-pointer items-center gap-3 text-sm leading-6 text-muted-foreground transition-colors duration-standard hover:text-foreground"
            >
              <input
                id={inputId}
                type="checkbox"
                checked={isSelected}
                onChange={() => onToggle(option.value)}
                className="size-4 rounded-sm border-border bg-background accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              />
              {renderVisual ? renderVisual(option) : null}
              <span>{option.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function SizeFilterGroup({
  options,
  selectedValues,
  onToggle,
}: {
  options: readonly FilterOption<CommerceProductSize>[];
  selectedValues: readonly CommerceProductSize[];
  onToggle: (value: CommerceProductSize) => void;
}) {
  return (
    <fieldset className={filterFieldsetClassName}>
      <legend className="sr-only">Sizes</legend>
      <div className={filterHeadingClassName} aria-hidden="true">
        Sizes
      </div>
      <div className="grid grid-cols-2 gap-2">
        {options.map((option) => {
          const inputId = `shop-sizes-${option.value}`;
          const isSelected = selectedValues.includes(option.value);

          return (
            <label
              key={option.value}
              htmlFor={inputId}
              className={cn(
                "flex h-9 cursor-pointer items-center justify-center border border-border bg-background px-3 text-sm font-medium text-muted-foreground transition-colors duration-standard hover:border-border-strong hover:text-foreground focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background",
                isSelected &&
                  "border-foreground bg-foreground text-background hover:border-foreground hover:text-background",
              )}
            >
              <input
                id={inputId}
                type="checkbox"
                checked={isSelected}
                onChange={() => onToggle(option.value)}
                className="sr-only"
              />
              <span>{option.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function ColorFilterGroup({
  options,
  selectedValues,
  onToggle,
}: {
  options: readonly ColorFilterOption[];
  selectedValues: readonly CommerceProductColorValue[];
  onToggle: (value: CommerceProductColorValue) => void;
}) {
  return (
    <fieldset className={filterFieldsetClassName}>
      <legend className="sr-only">Colors</legend>
      <div className={filterHeadingClassName} aria-hidden="true">
        Colors
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {options.map((option) => {
          const inputId = `shop-colors-${option.value}`;
          const isSelected = selectedValues.includes(option.value);

          return (
            <label
              key={option.value}
              htmlFor={inputId}
              className="group flex cursor-pointer items-center gap-2 text-xs text-muted-foreground transition-colors duration-standard hover:text-foreground"
            >
              <input
                id={inputId}
                type="checkbox"
                checked={isSelected}
                onChange={() => onToggle(option.value)}
                className="sr-only"
              />
              <span
                className={cn(
                  "flex size-7 items-center justify-center border border-transparent transition-colors duration-standard group-focus-within:ring-2 group-focus-within:ring-ring group-focus-within:ring-offset-2 group-focus-within:ring-offset-background",
                  isSelected && "border-foreground",
                )}
                aria-hidden="true"
              >
                <span
                  className={cn(
                    "size-4 border border-border-strong",
                    option.swatchClassName,
                  )}
                />
              </span>
              {isSelected ? <span>{option.label}</span> : null}
              <span className="sr-only">{option.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function PriceRangeFilter({
  filters,
  options,
}: Pick<FilterControlsProps, "filters" | "options">) {
  const [minPrice, setMinPrice] = useState(
    filters.minPrice?.toString() ?? "",
  );
  const [maxPrice, setMaxPrice] = useState(
    filters.maxPrice?.toString() ?? "",
  );
  const { isPending, updateShopQuery } = useShopQuery();
  const { priceBounds } = options;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateShopQuery(
      {
        min_price: minPrice || null,
        max_price: maxPrice || null,
      },
      { method: "push" },
    );
  }

  return (
    <fieldset className={filterFieldsetClassName}>
      <legend className="sr-only">Price</legend>
      <div className={filterHeadingClassName} aria-hidden="true">
        Price
      </div>
      <form className="grid gap-3" onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-3">
          <label className="grid gap-2 text-xs text-muted-foreground">
            <span>Minimum</span>
            <input
              type="number"
              inputMode="decimal"
              min={priceBounds.min}
              max={priceBounds.max}
              step="1"
              value={minPrice}
              placeholder={formatProductPrice(
                priceBounds.min,
                priceBounds.currencyCode,
              )}
              onChange={(event) => setMinPrice(event.target.value)}
              className="h-10 min-w-0 rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            />
          </label>
          <label className="grid gap-2 text-xs text-muted-foreground">
            <span>Maximum</span>
            <input
              type="number"
              inputMode="decimal"
              min={priceBounds.min}
              max={priceBounds.max}
              step="1"
              value={maxPrice}
              placeholder={formatProductPrice(
                priceBounds.max,
                priceBounds.currencyCode,
              )}
              onChange={(event) => setMaxPrice(event.target.value)}
              className="h-10 min-w-0 rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            />
          </label>
        </div>
        <Button
          type="submit"
          variant="outline"
          size="sm"
          disabled={isPending}
        >
          Apply price
        </Button>
      </form>
    </fieldset>
  );
}

export function FilterControls({
  filters,
  options,
  className,
  showClearButton = true,
}: FilterControlsProps) {
  const { clearShopQuery, updateShopQuery } = useShopQuery();
  const activeFilterCount = countActiveShopFilters(filters);

  function updateFilter(key: FilterKey, nextValues: readonly string[]) {
    updateShopQuery(
      { [key]: nextValues } as ShopQueryUpdates,
      { method: "push" },
    );
  }

  return (
    <div className={cn("grid gap-6", className)}>
      {showClearButton ? (
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold leading-none text-foreground">
            Filters
          </h2>
          <Button
            variant="ghost"
            size="sm"
            className="h-auto px-0 text-xs text-muted-foreground hover:bg-transparent hover:text-foreground"
            disabled={activeFilterCount === 0}
            onClick={() => clearShopQuery({ method: "push" })}
          >
            Clear
          </Button>
        </div>
      ) : null}

      <div>
        <FilterGroup<CommerceProductCategory>
          id="shop-category"
          legend="Category"
          options={options.categories}
          selectedValues={filters.category}
          onToggle={(value) =>
            updateFilter("category", toggleValue(filters.category, value))
          }
        />
        <FilterGroup<string>
          id="shop-collection"
          legend="Collection"
          options={options.collections}
          selectedValues={filters.collection}
          onToggle={(value) =>
            updateFilter("collection", toggleValue(filters.collection, value))
          }
        />
        <PriceRangeFilter
          key={`${filters.minPrice ?? ""}-${filters.maxPrice ?? ""}`}
          filters={filters}
          options={options}
        />
        <SizeFilterGroup
          options={options.sizes}
          selectedValues={filters.sizes}
          onToggle={(value) =>
            updateFilter("size", toggleValue(filters.sizes, value))
          }
        />
        <ColorFilterGroup
          options={options.colors}
          selectedValues={filters.colors}
          onToggle={(value) =>
            updateFilter("color", toggleValue(filters.colors, value))
          }
        />
        <fieldset className={filterFieldsetClassName}>
          <legend className="sr-only">Availability</legend>
          <div className={filterHeadingClassName} aria-hidden="true">
            Availability
          </div>
          <label
            htmlFor="shop-availability-in-stock"
            className="flex min-h-6 cursor-pointer items-center gap-3 text-sm leading-6 text-muted-foreground transition-colors duration-standard hover:text-foreground"
          >
            <input
              id="shop-availability-in-stock"
              type="checkbox"
              checked={filters.inStock}
              onChange={(event) =>
                updateShopQuery(
                  {
                    availability: event.target.checked
                      ? "in-stock"
                      : null,
                  },
                  { method: "push" },
                )
              }
              className="size-4 rounded-sm border-border bg-background accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            />
            <span>In Stock</span>
          </label>
        </fieldset>
      </div>
    </div>
  );
}
