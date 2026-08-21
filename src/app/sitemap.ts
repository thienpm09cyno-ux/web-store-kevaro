import type { MetadataRoute } from "next";

import { collectionPageConfigs } from "@/lib/collection-pages";
import { commerce } from "@/lib/commerce/client";
import { getAbsoluteUrl } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

function getStaticStorefrontPaths() {
  const links = [
    ...siteConfig.navigation,
    ...siteConfig.customerServiceLinks,
    ...siteConfig.legalLinks,
    ...siteConfig.companyLinks,
  ];

  return Array.from(new Set(links.map((link) => link.href))).filter(
    (path) => !path.startsWith("/collections/"),
  );
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries: MetadataRoute.Sitemap = getStaticStorefrontPaths().map(
    (path) => ({
      url: getAbsoluteUrl(path),
      changeFrequency: path === "/" || path === "/shop" ? "weekly" : "monthly",
      priority: path === "/" ? 1 : path === "/shop" ? 0.9 : 0.6,
    }),
  );
  let productEntries: MetadataRoute.Sitemap = [];
  let collectionEntries: MetadataRoute.Sitemap = [];

  try {
    const [productResponse, collectionResponse] = await Promise.all([
      commerce.products.list(),
      commerce.collections.list(),
    ]);

    productEntries = productResponse.products.map((product) => ({
      url: getAbsoluteUrl(`/shop/${product.handle}`),
      lastModified: product.updated_at,
      changeFrequency: "weekly",
      priority: 0.8,
      images: product.images.map((image) => image.url),
    }));

    const collectionsByHandle = new Map(
      collectionResponse.collections.map((collection) => [
        collection.handle,
        collection,
      ]),
    );

    collectionEntries = Object.values(collectionPageConfigs).flatMap(
      (config) => {
        const collection = collectionsByHandle.get(config.sourceHandle);

        if (!collection) {
          return [];
        }

        return [
          {
            url: getAbsoluteUrl(config.path),
            changeFrequency: "weekly" as const,
            priority: 0.8,
            ...(collection.thumbnail
              ? { images: [collection.thumbnail] }
              : {}),
          },
        ];
      },
    );
  } catch {
    // Static storefront routes remain discoverable while Medusa is unavailable.
  }

  return [...staticEntries, ...collectionEntries, ...productEntries];
}
