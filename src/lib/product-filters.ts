import type {
  CommerceProduct,
  CommerceProductCategory,
  CommerceProductColorValue,
  CommerceProductSize,
} from "@/lib/commerce/types";
import {
  getProductColors,
  getProductSizes,
  sortProductSizes,
} from "@/lib/commerce/mappers";
import type {
  ShopFilters,
  ShopSearchParams,
  ShopSortOption,
} from "@/types/shop";

export const SHOP_PAGE_SIZE = 8;

export const DEFAULT_SHOP_SORT: ShopSortOption = "newest";

export type FilterOption<Value extends string> = {
  value: Value;
  label: string;
};

export type ColorFilterOption = FilterOption<CommerceProductColorValue> & {
  swatchClassName: string;
};

export type ShopPriceBounds = {
  min: number;
  max: number;
  currencyCode: string;
};

export type ShopFilterOptions = {
  categories: FilterOption<CommerceProductCategory>[];
  collections: FilterOption<string>[];
  sizes: FilterOption<CommerceProductSize>[];
  colors: ColorFilterOption[];
  priceBounds: ShopPriceBounds;
};

export const PRODUCT_COLOR_SWATCH_CLASSES: Readonly<Record<string, string>> = {
  black: "bg-black",
  white: "bg-white",
  charcoal: "bg-gray-800",
  gray: "bg-gray-400",
  grey: "bg-gray-400",
  cream: "bg-yellow-50",
  stone: "bg-gray-200",
  "heather-gray": "bg-gray-400",
  "washed-black": "bg-gray-950",
};

export const SHOP_SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "price-low-high", label: "Price: Low to High" },
  { value: "price-high-low", label: "Price: High to Low" },
  { value: "name-a-z", label: "Name: A-Z" },
  { value: "name-z-a", label: "Name: Z-A" },
] as const satisfies readonly FilterOption<ShopSortOption>[];

const collator = new Intl.Collator("en-US", {
  numeric: true,
  sensitivity: "base",
});

function splitParamValue(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function getParamValues(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value.flatMap(splitParamValue);
  }

  if (typeof value === "string") {
    return splitParamValue(value);
  }

  return [];
}

function getFirstParamValue(value: string | string[] | undefined) {
  return getParamValues(value)[0] ?? "";
}

function uniqueAllowedValues<Value extends string>(
  values: readonly string[],
  allowedValues: readonly Value[],
) {
  const allowed = new Set<string>(allowedValues);
  const seen = new Set<Value>();
  const result: Value[] = [];

  for (const value of values) {
    if (!allowed.has(value)) {
      continue;
    }

    const typedValue = value as Value;

    if (!seen.has(typedValue)) {
      seen.add(typedValue);
      result.push(typedValue);
    }
  }

  return result;
}

function parsePage(value: string) {
  const parsedPage = Number.parseInt(value, 10);

  if (!Number.isFinite(parsedPage) || parsedPage < 1) {
    return 1;
  }

  return parsedPage;
}

function parsePrice(value: string) {
  if (!value) {
    return null;
  }

  const parsedPrice = Number.parseFloat(value);

  return Number.isFinite(parsedPrice) && parsedPrice >= 0
    ? parsedPrice
    : null;
}

function parseSort(value: string): ShopSortOption {
  const match = SHOP_SORT_OPTIONS.find((option) => option.value === value);

  return match?.value ?? DEFAULT_SHOP_SORT;
}

export function slugifyFacetValue(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getShopFilterOptions(
  products: readonly CommerceProduct[],
): ShopFilterOptions {
  const collectionMap = new Map<string, string>();
  const categoryMap = new Map<CommerceProductCategory, string>();
  const colorMap = new Map<CommerceProductColorValue, string>();
  const sizeSet = new Set<CommerceProductSize>();
  const prices: number[] = [];

  for (const product of products) {
    if (product.collection) {
      collectionMap.set(product.collection.handle, product.collection.title);
    }

    for (const category of product.categories) {
      categoryMap.set(category.handle, category.name);
    }

    for (const color of getProductColors(product)) {
      colorMap.set(color.value, color.name);
    }

    for (const size of getProductSizes(product)) {
      sizeSet.add(size);
    }

    prices.push(product.price);
  }

  const minPrice = prices.length > 0 ? Math.floor(Math.min(...prices)) : 0;
  const maxPrice = prices.length > 0 ? Math.ceil(Math.max(...prices)) : 0;

  return {
    categories: Array.from(categoryMap, ([value, label]) => ({
      value,
      label,
    })).sort((a, b) => collator.compare(a.label, b.label)),
    collections: Array.from(collectionMap, ([value, label]) => ({
      value,
      label,
    })).sort((a, b) => collator.compare(a.label, b.label)),
    sizes: sortProductSizes(Array.from(sizeSet)).map((value) => ({
      value,
      label: value,
    })),
    colors: Array.from(colorMap, ([value, label]) => ({
      value,
      label,
      swatchClassName:
        PRODUCT_COLOR_SWATCH_CLASSES[value] ?? "bg-gray-400",
    })).sort((a, b) => collator.compare(a.label, b.label)),
    priceBounds: {
      min: minPrice,
      max: maxPrice,
      currencyCode: products[0]?.currency_code ?? "USD",
    },
  };
}

export function parseShopSearchParams(
  params: ShopSearchParams,
  options: ShopFilterOptions,
): ShopFilters {
  const minPrice = parsePrice(getFirstParamValue(params.min_price));
  const maxPrice = parsePrice(getFirstParamValue(params.max_price));

  return {
    q: getFirstParamValue(params.q).trim(),
    category: uniqueAllowedValues(
      getParamValues(params.category),
      options.categories.map((option) => option.value),
    ),
    collection: uniqueAllowedValues(
      getParamValues(params.collection),
      options.collections.map((option) => option.value),
    ),
    sizes: uniqueAllowedValues(
      getParamValues(params.size),
      options.sizes.map((option) => option.value),
    ),
    colors: uniqueAllowedValues(
      getParamValues(params.color),
      options.colors.map((option) => option.value),
    ),
    minPrice,
    maxPrice,
    inStock: getFirstParamValue(params.availability) === "in-stock",
    sort: parseSort(getFirstParamValue(params.sort)),
    page: parsePage(getFirstParamValue(params.page)),
  };
}

export function searchProducts(
  products: readonly CommerceProduct[],
  query: string,
) {
  const normalizedQuery = query.trim().toLocaleLowerCase("en-US");

  if (!normalizedQuery) {
    return [...products];
  }

  return products.filter((product) =>
    product.title.toLocaleLowerCase("en-US").includes(normalizedQuery),
  );
}

export function filterProductsByCategory(
  products: readonly CommerceProduct[],
  categories: readonly CommerceProductCategory[],
) {
  if (categories.length === 0) {
    return [...products];
  }

  const selectedCategories = new Set(categories);

  return products.filter((product) =>
    product.categories.some((category) =>
      selectedCategories.has(category.handle),
    ),
  );
}

export function filterProductsByCollection(
  products: readonly CommerceProduct[],
  collections: readonly string[],
) {
  if (collections.length === 0) {
    return [...products];
  }

  const selectedCollections = new Set(collections);

  return products.filter(
    (product) =>
      product.collection !== null &&
      selectedCollections.has(product.collection.handle),
  );
}

export function filterProductsByPrice(
  products: readonly CommerceProduct[],
  minPrice: number | null,
  maxPrice: number | null,
) {
  return products.filter(
    (product) =>
      (minPrice === null || product.price >= minPrice) &&
      (maxPrice === null || product.price <= maxPrice),
  );
}

export function filterProductsBySizes(
  products: readonly CommerceProduct[],
  sizes: readonly CommerceProductSize[],
) {
  if (sizes.length === 0) {
    return [...products];
  }

  const selectedSizes = new Set(sizes);

  return products.filter((product) =>
    getProductSizes(product).some((size) => selectedSizes.has(size)),
  );
}

export function filterProductsByColors(
  products: readonly CommerceProduct[],
  colors: readonly CommerceProductColorValue[],
) {
  if (colors.length === 0) {
    return [...products];
  }

  const selectedColors = new Set(colors);

  return products.filter((product) =>
    getProductColors(product).some((color) =>
      selectedColors.has(color.value),
    ),
  );
}

export function filterProductsByAvailability(
  products: readonly CommerceProduct[],
  inStock: boolean,
) {
  if (!inStock) {
    return [...products];
  }

  return products.filter((product) =>
    product.variants.some(
      (variant) => variant.inventory_quantity > 0,
    ),
  );
}

function compareNameAsc(a: CommerceProduct, b: CommerceProduct) {
  return collator.compare(a.title, b.title) || collator.compare(a.id, b.id);
}

function compareCreatedAtAsc(a: CommerceProduct, b: CommerceProduct) {
  return (
    Date.parse(a.created_at) - Date.parse(b.created_at) ||
    compareNameAsc(a, b)
  );
}

export function sortProducts(
  products: readonly CommerceProduct[],
  sort: ShopSortOption = DEFAULT_SHOP_SORT,
) {
  return [...products].sort((a, b) => {
    switch (sort) {
      case "newest":
        return compareCreatedAtAsc(b, a);
      case "oldest":
        return compareCreatedAtAsc(a, b);
      case "price-low-high":
        return a.price - b.price || compareNameAsc(a, b);
      case "price-high-low":
        return b.price - a.price || compareNameAsc(a, b);
      case "name-a-z":
        return compareNameAsc(a, b);
      case "name-z-a":
        return compareNameAsc(b, a);
    }
  });
}

export function applyProductFilters(
  products: readonly CommerceProduct[],
  filters: ShopFilters,
) {
  const searchedProducts = searchProducts(products, filters.q);
  const categoryProducts = filterProductsByCategory(
    searchedProducts,
    filters.category,
  );
  const collectionProducts = filterProductsByCollection(
    categoryProducts,
    filters.collection,
  );
  const pricedProducts = filterProductsByPrice(
    collectionProducts,
    filters.minPrice,
    filters.maxPrice,
  );
  const sizedProducts = filterProductsBySizes(
    pricedProducts,
    filters.sizes,
  );
  const coloredProducts = filterProductsByColors(
    sizedProducts,
    filters.colors,
  );
  const availableProducts = filterProductsByAvailability(
    coloredProducts,
    filters.inStock,
  );

  return sortProducts(availableProducts, filters.sort);
}

export type PaginationResult<Item> = {
  items: Item[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
};

export function paginateProducts<Item>(
  items: readonly Item[],
  page: number,
  pageSize = SHOP_PAGE_SIZE,
): PaginationResult<Item> {
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const currentPage = Math.min(Math.max(1, Math.floor(page)), totalPages);
  const start = (currentPage - 1) * safePageSize;

  return {
    items: items.slice(start, start + safePageSize),
    totalItems,
    totalPages,
    currentPage,
    pageSize: safePageSize,
  };
}

export function countActiveShopFilters(filters: ShopFilters) {
  return (
    (filters.q ? 1 : 0) +
    filters.category.length +
    filters.collection.length +
    filters.sizes.length +
    filters.colors.length +
    (filters.minPrice !== null ? 1 : 0) +
    (filters.maxPrice !== null ? 1 : 0) +
    (filters.inStock ? 1 : 0)
  );
}
