import type {
  CommerceProductCategory,
  CommerceProductColorValue,
  CommerceProductSize,
} from "@/lib/commerce/types";

export type ShopSortOption =
  | "newest"
  | "oldest"
  | "price-low-high"
  | "price-high-low"
  | "name-a-z"
  | "name-z-a";

export type ShopFilters = {
  q: string;
  category: CommerceProductCategory[];
  collection: string[];
  sizes: CommerceProductSize[];
  colors: CommerceProductColorValue[];
  minPrice: number | null;
  maxPrice: number | null;
  inStock: boolean;
  sort: ShopSortOption;
  page: number;
};

export type ShopSearchParamKey =
  | "q"
  | "category"
  | "collection"
  | "min_price"
  | "max_price"
  | "size"
  | "color"
  | "availability"
  | "sort"
  | "page";

export type ShopSearchParams = Partial<
  Record<ShopSearchParamKey, string | string[] | undefined>
> &
  Record<string, string | string[] | undefined>;
