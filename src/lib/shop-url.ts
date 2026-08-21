import { DEFAULT_SHOP_SORT } from "@/lib/product-filters";
import type { ShopSearchParamKey, ShopSortOption } from "@/types/shop";

export type ShopQueryValue =
  | string
  | number
  | readonly string[]
  | null
  | undefined;

export type ShopQueryUpdates = Partial<Record<ShopSearchParamKey, ShopQueryValue>>;

export const SHOP_QUERY_PARAM_KEYS = [
  "q",
  "category",
  "collection",
  "min_price",
  "max_price",
  "size",
  "color",
  "availability",
  "sort",
  "page",
] as const satisfies readonly ShopSearchParamKey[];

function splitQueryValue(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function getExistingParamValue(
  params: URLSearchParams,
  key: ShopSearchParamKey,
) {
  const values = Array.from(new Set(params.getAll(key).flatMap(splitQueryValue)));

  return values.length > 0 ? values.join(",") : "";
}

function shouldRemoveParam(key: ShopSearchParamKey, value: string) {
  if (!value) {
    return true;
  }

  if (key === "sort") {
    return value === DEFAULT_SHOP_SORT;
  }

  if (key === "page") {
    return value === "1";
  }

  return false;
}

function normalizeUpdateValue(key: ShopSearchParamKey, value: ShopQueryValue) {
  if (value === null || value === undefined) {
    return "";
  }

  if (Array.isArray(value)) {
    return Array.from(new Set(value.map((item) => item.trim()).filter(Boolean))).join(
      ",",
    );
  }

  if (key === "page") {
    const page =
      typeof value === "number" ? value : Number.parseInt(String(value), 10);

    if (!Number.isFinite(page) || page < 2) {
      return "";
    }

    return String(Math.floor(page));
  }

  return String(value).trim();
}

export function createShopSearchParams(
  currentSearchParams: URLSearchParams | string,
  updates: ShopQueryUpdates = {},
  options: { resetPage?: boolean } = {},
) {
  const sourceParams =
    typeof currentSearchParams === "string"
      ? new URLSearchParams(currentSearchParams)
      : currentSearchParams;
  const nextParams = new URLSearchParams();

  for (const key of SHOP_QUERY_PARAM_KEYS) {
    const value = getExistingParamValue(sourceParams, key);

    if (!shouldRemoveParam(key, value)) {
      nextParams.set(key, value);
    }
  }

  const updatedKeys = Object.keys(updates) as ShopSearchParamKey[];

  for (const key of updatedKeys) {
    const value = normalizeUpdateValue(key, updates[key]);

    if (shouldRemoveParam(key, value)) {
      nextParams.delete(key);
    } else {
      nextParams.set(key, value);
    }
  }

  const shouldResetPage =
    options.resetPage !== false &&
    updatedKeys.some((key) => key !== "page");

  if (shouldResetPage) {
    nextParams.delete("page");
  }

  return nextParams;
}

export function createShopHref(
  pathname: string,
  currentSearchParams: URLSearchParams | string,
  updates: ShopQueryUpdates = {},
  options: { resetPage?: boolean } = {},
) {
  const nextParams = createShopSearchParams(
    currentSearchParams,
    updates,
    options,
  );
  const queryString = nextParams.toString();

  return queryString ? `${pathname}?${queryString}` : pathname;
}

export function createShopHrefFromFilters(
  pathname: string,
  filters: {
    q: string;
    category: readonly string[];
    collection: readonly string[];
    sizes: readonly string[];
    colors: readonly string[];
    minPrice: number | null;
    maxPrice: number | null;
    inStock: boolean;
    sort: ShopSortOption;
    page: number;
  },
  updates: ShopQueryUpdates = {},
  options: { resetPage?: boolean } = {},
) {
  const params = new URLSearchParams();

  params.set("q", filters.q);
  params.set("category", filters.category.join(","));
  params.set("collection", filters.collection.join(","));
  params.set("min_price", filters.minPrice?.toString() ?? "");
  params.set("max_price", filters.maxPrice?.toString() ?? "");
  params.set("size", filters.sizes.join(","));
  params.set("color", filters.colors.join(","));
  params.set("availability", filters.inStock ? "in-stock" : "");
  params.set("sort", filters.sort);
  params.set("page", String(filters.page));

  return createShopHref(pathname, params, updates, options);
}
