import { cache } from "react";

import { mapMedusaCollection } from "@/lib/commerce/mappers";
import { medusaStoreRequest } from "@/lib/commerce/medusa-client";
import {
  medusaStoreCollectionsResponseSchema,
  type MedusaStoreCollection,
} from "@/lib/commerce/medusa-types";
import { productsService } from "@/lib/commerce/products";
import type {
  CommerceCollection,
  CommerceCollectionsService,
} from "@/lib/commerce/types";

const MEDUSA_PAGE_SIZE = 100;

function createCollectionsQuery(offset: number) {
  return new URLSearchParams({
    fields: "+metadata",
    limit: String(MEDUSA_PAGE_SIZE),
    offset: String(offset),
  });
}

async function requestMedusaCollections() {
  const collections: MedusaStoreCollection[] = [];
  let offset = 0;
  let count = 0;

  do {
    const response = await medusaStoreRequest("/store/collections", {
      query: createCollectionsQuery(offset),
      schema: medusaStoreCollectionsResponseSchema,
      responseName: "collections",
    });

    collections.push(...response.collections);
    count = response.count;
    offset += response.collections.length;
  } while (offset < count && collections.length > 0);

  return collections;
}

const getCachedMedusaCollections = cache(requestMedusaCollections);

function fetchMedusaCollections() {
  return typeof window === "undefined"
    ? getCachedMedusaCollections()
    : requestMedusaCollections();
}

async function requestCollectionsList(): Promise<CommerceCollection[]> {
  const [collections, productResponse] = await Promise.all([
    fetchMedusaCollections(),
    productsService.list(),
  ]);

  return collections.map((collection) =>
    mapMedusaCollection(collection, productResponse.products),
  );
}

const getCachedCollectionsList = cache(requestCollectionsList);

function listCollections() {
  return typeof window === "undefined"
    ? getCachedCollectionsList()
    : requestCollectionsList();
}

export const collectionsService: CommerceCollectionsService = {
  async list() {
    const collections = await listCollections();

    return {
      collections,
      count: collections.length,
    };
  },

  async retrieve(handle: string) {
    const collections = await listCollections();

    return (
      collections.find((collection) => collection.handle === handle) ??
      null
    );
  },
};
