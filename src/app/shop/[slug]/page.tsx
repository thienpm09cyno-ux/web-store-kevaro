import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductDetail } from "@/components/product";
import { Container, Section } from "@/components/layout";
import { CommerceErrorState } from "@/components/shared/commerce-error-state";
import { StructuredData } from "@/components/shared/structured-data";
import { commerce } from "@/lib/commerce/client";
import type { CommerceProduct } from "@/lib/commerce/types";
import { createProductStructuredData } from "@/lib/product-structured-data";
import { createPageMetadata } from "@/lib/seo";
import {
  ProductReviewsSection,
  RelatedProductsSection,
} from "@/sections/product";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

const unavailableDescription =
  "The product may have moved, sold out, or no longer be part of the current collection.";

export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const { products } = await commerce.products.list();

    return products.map((product) => ({ slug: product.handle }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  let product: CommerceProduct | null;

  try {
    product = await commerce.products.retrieve(slug);
  } catch {
    return {
      title: "Product temporarily unavailable",
      description: unavailableDescription,
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  if (!product) {
    return {
      title: "Product unavailable",
      description: unavailableDescription,
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const primaryImage = product.images[0];
  const description =
    product.metadata.short_description || product.description;
  const productMetadata = createPageMetadata({
    title: product.title,
    description,
    path: `/shop/${product.handle}`,
    image: {
      url: primaryImage.url,
      width: 1000,
      height: 1250,
      alt: primaryImage.alt,
    },
  });
  const availability = {
    "in-stock": "instock",
    "low-stock": "instock",
    "out-of-stock": "oos",
    preorder: "preorder",
  }[product.metadata.inventory_status];

  return {
    ...productMetadata,
    other: {
      "product:price:amount": product.price,
      "product:price:currency": product.currency_code,
      "product:availability": availability,
      "product:retailer_item_id": product.id,
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  let product: CommerceProduct | null;

  try {
    product = await commerce.products.retrieve(slug);
  } catch {
    return (
      <Section spacing="compact">
        <Container>
          <CommerceErrorState
            title="This product is temporarily unavailable."
            description="We could not load this piece from the KEVARO catalog. Please try again shortly."
          />
        </Container>
      </Section>
    );
  }

  if (!product) {
    notFound();
  }

  return (
    <>
      <StructuredData data={createProductStructuredData(product)} />
      <ProductDetail product={product} />
      <ProductReviewsSection product={product} />
      <RelatedProductsSection product={product} />
    </>
  );
}
