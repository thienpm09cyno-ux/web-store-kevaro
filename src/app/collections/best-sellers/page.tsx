import type { Metadata } from "next";

import { CollectionProductPage } from "@/features/collections/collection-product-page";
import {
  collectionPageConfigs,
  createCollectionPageMetadata,
} from "@/lib/collection-pages";

const config = collectionPageConfigs.bestSellers;

export function generateMetadata(): Promise<Metadata> {
  return createCollectionPageMetadata(config);
}

export default function BestSellersPage() {
  return <CollectionProductPage {...config} />;
}
