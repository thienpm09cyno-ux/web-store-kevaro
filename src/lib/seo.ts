import type { Metadata } from "next";

import type { CommerceProduct } from "@/lib/commerce/types";
import { siteConfig } from "@/lib/site-config";

const LOCAL_SITE_URL = "http://localhost:3000";

export const defaultSocialImage = {
  url: "/images/seo/kevaro-open-graph.png",
  width: 1200,
  height: 630,
  alt: `${siteConfig.name} campaign artwork.`,
};

export function getSiteUrl() {
  const deploymentHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
    process.env.VERCEL_URL?.trim();
  const configuredUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (deploymentHost ? `https://${deploymentHost}` : LOCAL_SITE_URL);

  try {
    return new URL(configuredUrl);
  } catch {
    return new URL(LOCAL_SITE_URL);
  }
}

export function getAbsoluteUrl(path: string) {
  return new URL(path, getSiteUrl()).toString();
}

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  image?: {
    url: string;
    width?: number;
    height?: number;
    alt?: string;
  };
  absoluteTitle?: boolean;
  robots?: Metadata["robots"];
};

export function createPageMetadata({
  title,
  description,
  path,
  image = defaultSocialImage,
  absoluteTitle = false,
  robots,
}: PageMetadataInput): Metadata {
  const canonicalUrl = getAbsoluteUrl(path);

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        "en-US": canonicalUrl,
        "x-default": canonicalUrl,
      },
    },
    robots,
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: siteConfig.name,
      locale: "en_US",
      type: "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image.url],
    },
  };
}

type BreadcrumbSchemaItem = {
  label: string;
  href?: string;
};

export function createBreadcrumbStructuredData(
  items: readonly BreadcrumbSchemaItem[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: getAbsoluteUrl(item.href ?? "/"),
    })),
  } satisfies Record<string, unknown>;
}

export function createOrganizationStructuredData() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${getAbsoluteUrl("/")}#organization`,
    name: siteConfig.name,
    url: getAbsoluteUrl("/"),
    description: siteConfig.description,
  } satisfies Record<string, unknown>;
}

export function createWebsiteStructuredData() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${getAbsoluteUrl("/")}#website`,
    name: siteConfig.name,
    url: getAbsoluteUrl("/"),
    description: siteConfig.description,
    publisher: {
      "@id": `${getAbsoluteUrl("/")}#organization`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${getAbsoluteUrl("/shop")}?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  } satisfies Record<string, unknown>;
}

type CollectionStructuredDataInput = {
  title: string;
  description: string;
  path: string;
  products: readonly CommerceProduct[];
};

export function createCollectionStructuredData({
  title,
  description,
  path,
  products,
}: CollectionStructuredDataInput) {
  const url = getAbsoluteUrl(path);

  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    name: title,
    description,
    url,
    isPartOf: {
      "@id": `${getAbsoluteUrl("/")}#website`,
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: products.map((product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: getAbsoluteUrl(`/shop/${product.handle}`),
        name: product.title,
        image: product.thumbnail,
      })),
    },
  } satisfies Record<string, unknown>;
}
