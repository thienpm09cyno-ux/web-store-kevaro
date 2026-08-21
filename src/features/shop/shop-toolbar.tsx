import { MobileFilterDrawer } from "@/features/shop/mobile-filter-drawer";
import { ProductSort } from "@/features/shop/product-sort";
import type { ShopFilterOptions } from "@/lib/product-filters";
import type { ShopFilters } from "@/types/shop";

type ShopToolbarProps = {
  filters: ShopFilters;
  options: ShopFilterOptions;
  totalProducts: number;
};

export function ShopToolbar({
  filters,
  options,
  totalProducts,
}: ShopToolbarProps) {
  const resultLabel =
    totalProducts === 1 ? "1 product" : `${totalProducts} products`;

  return (
    <div className="flex flex-col gap-4 border-y border-border py-4 sm:flex-row sm:items-end sm:justify-between">
      <p
        role="status"
        aria-live="polite"
        className="text-sm font-medium leading-6 text-foreground"
      >
        {resultLabel}
      </p>
      <div className="grid grid-cols-2 items-end gap-3 sm:flex sm:flex-wrap">
        <MobileFilterDrawer filters={filters} options={options} />
        <ProductSort
          value={filters.sort}
          className="min-w-0 sm:min-w-44 sm:flex-none"
        />
      </div>
    </div>
  );
}
