import { cache } from "react";

import { mapMedusaProduct } from "@/lib/commerce/mappers";
import {
  MedusaStoreError,
  medusaStoreRequest,
} from "@/lib/commerce/medusa-client";
import {
  medusaStoreProductsResponseSchema,
  medusaStoreRegionsResponseSchema,
  type MedusaStoreProduct,
} from "@/lib/commerce/medusa-types";
import type {
  CommerceProduct,
  CommerceProductsListParams,
  CommerceProductsService,
} from "@/lib/commerce/types";

const MEDUSA_PRODUCT_FIELDS = [
  "*variants.calculated_price",
  "+variants.inventory_quantity",
  "*variants.options",
  "*options",
  "*options.values",
  "*images",
  "*collection",
  "*categories",
  "*tags",
].join(",");

const MEDUSA_PAGE_SIZE = 100;

let usdRegionIdPromise: Promise<string> | null = null;

async function requestUsdRegionId() {
  const response = await medusaStoreRequest("/store/regions", {
    schema: medusaStoreRegionsResponseSchema,
    responseName: "regions",
  });
  const region = response.regions.find(
    (candidate) => candidate.currency_code.toLowerCase() === "usd",
  );

  if (!region) {
    throw new MedusaStoreError(
      "The storefront does not have an accessible USD region.",
    );
  }

  return region.id;
}

export function getUsdRegionId() {
  if (!usdRegionIdPromise) {
    usdRegionIdPromise = requestUsdRegionId().catch((error: unknown) => {
      usdRegionIdPromise = null;
      throw error;
    });
  }

  return usdRegionIdPromise;
}

function createProductsQuery(
  offset: number,
  regionId: string,
  handle?: string,
) {
  const query = new URLSearchParams({
    fields: MEDUSA_PRODUCT_FIELDS,
    region_id: regionId,
    limit: String(MEDUSA_PAGE_SIZE),
    offset: String(offset),
  });

  if (handle) {
    query.set("handle", handle);
  }

  return query;
}

async function requestMedusaProducts(handle?: string) {
  const regionId = await getUsdRegionId();
  const products: MedusaStoreProduct[] = [];
  let offset = 0;
  let count = 0;

  do {
    const response = await medusaStoreRequest("/store/products", {
      query: createProductsQuery(offset, regionId, handle),
      schema: medusaStoreProductsResponseSchema,
      responseName: "products",
    });

    products.push(...response.products);
    count = response.count;
    offset += response.products.length;
  } while (offset < count && products.length > 0);

  return products;
}

const getCachedMedusaProducts = cache(requestMedusaProducts);

function fetchMedusaProducts(handle?: string) {
  return typeof window === "undefined"
    ? getCachedMedusaProducts(handle)
    : requestMedusaProducts(handle);
}

function matchesProductQuery(product: CommerceProduct, query: string) {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return true;
  }

  return [
    product.title,
    product.metadata.short_description,
    product.description,
    product.collection?.title,
    ...product.categories.map((category) => category.name),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .includes(normalizedQuery);
}

function applyServiceFilters(
  products: CommerceProduct[],
  params: CommerceProductsListParams,
) {
  return products.filter((product) => {
    if (params.q && !matchesProductQuery(product, params.q)) {
      return false;
    }

    if (params.handles && !params.handles.includes(product.handle)) {
      return false;
    }

    if (params.ids && !params.ids.includes(product.id)) {
      return false;
    }

    if (
      params.featured !== undefined &&
      product.metadata.featured !== params.featured
    ) {
      return false;
    }

    if (
      params.best_seller !== undefined &&
      product.metadata.best_seller !== params.best_seller
    ) {
      return false;
    }

    if (
      params.new_arrival !== undefined &&
      product.metadata.new_arrival !== params.new_arrival
    ) {
      return false;
    }

    return true;
  });
}

export const productsService: CommerceProductsService = {
  async list(params: CommerceProductsListParams = {}) {
    const offset = Math.max(0, Math.floor(params.offset ?? 0));
    const mappedProducts = (await fetchMedusaProducts()).map(
      mapMedusaProduct,
    );
    const filteredProducts = applyServiceFilters(mappedProducts, params);
    const requestedLimit = Math.max(
      1,
      Math.floor(params.limit ?? (filteredProducts.length || 1)),
    );

    return {
      products: filteredProducts.slice(offset, offset + requestedLimit),
      count: filteredProducts.length,
      limit: requestedLimit,
      offset,
    };
  },

  async retrieve(handle: string) {
    const products = await fetchMedusaProducts(handle);
    const product = products.find(
      (candidate) => candidate.handle === handle,
    );

    return product ? mapMedusaProduct(product) : null;
  },
};
