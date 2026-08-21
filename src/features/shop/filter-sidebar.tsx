import { FilterControls } from "@/features/shop/filter-controls";
import type { ShopFilterOptions } from "@/lib/product-filters";
import type { ShopFilters } from "@/types/shop";

type FilterSidebarProps = {
  filters: ShopFilters;
  options: ShopFilterOptions;
};

export function FilterSidebar({ filters, options }: FilterSidebarProps) {
  return (
    <aside
      className="hidden w-64 shrink-0 lg:block xl:w-72"
      aria-label="Product filters"
    >
      <div className="sticky top-28">
        <FilterControls filters={filters} options={options} />
      </div>
    </aside>
  );
}
