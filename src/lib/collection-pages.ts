import type { Metadata } from "next";

import { commerce } from "@/lib/commerce/client";
import type { CommerceProductsListParams } from "@/lib/commerce/types";
import { createPageMetadata } from "@/lib/seo";

export type CollectionPageConfig = {
  sourceHandle: string;
  path: string;
  title: string;
  description: string;
  filter: keyof Pick<
    CommerceProductsListParams,
    "best_seller" | "new_arrival"
  >;
  emptyMessage: string;
};

export const collectionPageConfigs = {
  newArrivals: {
    sourceHandle: "new-arrival",
    path: "/collections/new-arrivals",
    title: "New Arrivals",
    description:
      "Fresh KEVARO pieces, selected directly from our latest live catalog.",
    filter: "new_arrival",
    emptyMessage: "No new arrivals are available right now.",
  },
  bestSellers: {
    sourceHandle: "best-sellers",
    path: "/collections/best-sellers",
    title: "Best Sellers",
    description:
      "The most-wanted KEVARO styles, selected directly from our live catalog.",
    filter: "best_seller",
    emptyMessage: "No best sellers are available right now.",
  },
} as const satisfies Record<string, CollectionPageConfig>;

export async function createCollectionPageMetadata(
  config: CollectionPageConfig,
): Promise<Metadata> {
  try {
    const collection = await commerce.collections.retrieve(
      config.sourceHandle,
    );

    if (!collection) {
      return createPageMetadata({
        title: config.title,
        description: config.description,
        path: config.path,
        robots: {
          index: false,
          follow: true,
        },
      });
    }

    return createPageMetadata({
      title: collection.title,
      description: collection.description,
      path: config.path,
      image: collection.thumbnail
        ? {
            url: collection.thumbnail,
            alt: collection.metadata.alt,
          }
        : undefined,
    });
  } catch {
    return createPageMetadata({
      title: config.title,
      description: config.description,
      path: config.path,
      robots: {
        index: false,
        follow: true,
      },
    });
  }
}
