import Link from "next/link";

import { Container, Section } from "@/components/layout";
import { ProductGrid } from "@/components/product";
import { CatalogEmptyState } from "@/components/shared/catalog-empty-state";
import { Badge, Body, Heading } from "@/components/ui";
import { commerce } from "@/lib/commerce/client";
import type { CommerceProduct } from "@/lib/commerce/types";

export async function FeaturedProductsSection() {
  let newArrivalProducts: CommerceProduct[] = [];
  let catalogUnavailable = false;

  try {
    const response = await commerce.products.list({
      new_arrival: true,
      limit: 4,
    });
    newArrivalProducts = response.products;
  } catch {
    catalogUnavailable = true;
  }

  return (
    <Section
      aria-labelledby="new-arrivals"
      className="border-y border-border bg-surface-muted"
    >
      <Container className="grid gap-12">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <Badge variant="muted">New Arrivals</Badge>
            <Heading id="new-arrivals" className="mt-5">
              New graphics, familiar ease.
            </Heading>
            <Body className="mt-5">
              Fresh silhouettes and quiet statements for the next rotation.
            </Body>
          </div>
          <Link
            href="/collections/new-arrivals"
            className="text-sm font-medium text-foreground underline decoration-border underline-offset-4 transition-colors duration-standard hover:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            View Collection
          </Link>
        </div>

        <ProductGrid
          products={newArrivalProducts}
          emptyState={
            <CatalogEmptyState
              isError={catalogUnavailable}
              message={
                catalogUnavailable
                  ? "New arrivals could not be loaded right now."
                  : "No published products are assigned to New Arrivals yet."
              }
            />
          }
        />
      </Container>
    </Section>
  );
}
