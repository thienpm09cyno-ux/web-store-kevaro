import type {
  CommerceInventoryStatus,
  CommerceProduct,
} from "@/lib/commerce/types";
import { getAbsoluteUrl } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export function getSchemaAvailability(status: CommerceInventoryStatus) {
  switch (status) {
    case "in-stock":
      return "https://schema.org/InStock";
    case "low-stock":
      return "https://schema.org/LimitedAvailability";
    case "out-of-stock":
      return "https://schema.org/OutOfStock";
    case "preorder":
      return "https://schema.org/PreOrder";
  }
}

export function createProductStructuredData(product: CommerceProduct) {
  const productUrl = getAbsoluteUrl(`/shop/${product.handle}`);
  const reviewSummary = product.metadata.review_summary;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    url: productUrl,
    image: product.images.map((image) => image.url),
    sku: product.metadata.display_sku,
    brand: {
      "@type": "Brand",
      name: siteConfig.name,
    },
    offers: {
      "@type": "Offer",
      url: productUrl,
      price: product.price,
      priceCurrency: product.currency_code,
      availability: getSchemaAvailability(
        product.metadata.inventory_status,
      ),
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: siteConfig.name,
      },
    },
    ...(reviewSummary &&
    reviewSummary.average_rating > 0 &&
    reviewSummary.review_count > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: reviewSummary.average_rating,
            reviewCount: reviewSummary.review_count,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
  } satisfies Record<string, unknown>;
}
