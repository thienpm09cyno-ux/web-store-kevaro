import Link from "next/link";

import { Container, Section } from "@/components/layout";
import { ProductGrid } from "@/components/product";
import { CatalogEmptyState } from "@/components/shared/catalog-empty-state";
import { Badge, Body, Heading } from "@/components/ui";
import { commerce } from "@/lib/commerce/client";
import type { CommerceProduct } from "@/lib/commerce/types";

export async function BestSellersSection() {
  let bestSellerProducts: CommerceProduct[] = [];
  let catalogUnavailable = false;

  try {
    const response = await commerce.products.list({
      best_seller: true,
      limit: 4,
    });
    bestSellerProducts = response.products;
  } catch {
    catalogUnavailable = true;
  }

  return (
    <Section aria-labelledby="best-sellers">
      <Container className="grid gap-12">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <Badge variant="muted">Best Sellers</Badge>
            <Heading id="best-sellers" className="mt-5">
              The staples already defining the uniform.
            </Heading>
            <Body className="mt-5">
              Premium graphic tees and clean essentials made to anchor the week.
            </Body>
          </div>
          <Link
            href="/collections/best-sellers"
            className="text-sm font-medium text-foreground underline decoration-border underline-offset-4 transition-colors duration-standard hover:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            View All
          </Link>
        </div>

        <ProductGrid
          products={bestSellerProducts}
          emptyState={
            <CatalogEmptyState
              isError={catalogUnavailable}
              message={
                catalogUnavailable
                  ? "Best sellers could not be loaded right now."
                  : "No published products are assigned to Best Sellers yet."
              }
            />
          }
        />
      </Container>
    </Section>
  );
}
