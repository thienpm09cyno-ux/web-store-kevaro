"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Container, Section } from "@/components/layout";
import { ProductGrid } from "@/components/product";
import { CatalogEmptyState } from "@/components/shared/catalog-empty-state";
import { Badge, PageTitle, buttonClassNames } from "@/components/ui";
import { commerce } from "@/lib/commerce/client";
import type { CommerceProduct } from "@/lib/commerce/types";
import { useWishlistStore } from "@/stores/wishlist-store";

type WishlistCatalogState = {
  requestKey: string;
  products: CommerceProduct[];
  catalogUnavailable: boolean;
};

export function WishlistPageContent() {
  const productIds = useWishlistStore((state) => state.product_ids);
  const isHydrated = useWishlistStore((state) => state.isHydrated);
  const reconcileProducts = useWishlistStore(
    (state) => state.reconcileProducts,
  );
  const requestKey = productIds.join(",");
  const [catalogState, setCatalogState] = useState<WishlistCatalogState>({
    requestKey: "",
    products: [],
    catalogUnavailable: false,
  });

  useEffect(() => {
    if (!isHydrated || productIds.length === 0) {
      return;
    }

    let isActive = true;

    commerce.products
      .list({ ids: productIds })
      .then((response) => {
        if (!isActive) {
          return;
        }

        const productsById = new Map(
          response.products.map((product) => [product.id, product]),
        );
        const resolvedProducts = productIds.flatMap((id) => {
          const product = productsById.get(id);

          return product ? [product] : [];
        });

        setCatalogState({
          requestKey,
          products: resolvedProducts,
          catalogUnavailable: false,
        });
        reconcileProducts(resolvedProducts.map((product) => product.id));
      })
      .catch(() => {
        if (isActive) {
          setCatalogState({
            requestKey,
            products: [],
            catalogUnavailable: true,
          });
        }
      });

    return () => {
      isActive = false;
    };
  }, [isHydrated, productIds, reconcileProducts, requestKey]);

  const hasSavedProducts = productIds.length > 0;
  const isLoading =
    !isHydrated ||
    (hasSavedProducts && catalogState.requestKey !== requestKey);
  const products = hasSavedProducts ? catalogState.products : [];
  const catalogUnavailable =
    hasSavedProducts && catalogState.catalogUnavailable;

  return (
    <>
      <Section spacing="compact" className="border-b border-border pt-12 sm:pt-16">
        <Container>
          <PageTitle
            eyebrow={<Badge variant="muted">Wishlist</Badge>}
            title="Saved for later."
            description="Your saved KEVARO pieces, refreshed from the current catalog."
          />
        </Container>
      </Section>

      <Section spacing="compact">
        <Container>
          {!isHydrated || isLoading ? (
            <CatalogEmptyState message="Loading your wishlist." />
          ) : catalogUnavailable ? (
            <CatalogEmptyState
              isError
              message="Your wishlist could not be loaded right now."
            />
          ) : products.length === 0 ? (
            <div className="grid min-h-64 place-items-center border border-border bg-surface p-8 text-center">
              <div>
                <p className="text-base leading-7 text-muted-foreground">
                  Save pieces from the shop to find them here.
                </p>
                <Link
                  href="/shop"
                  className={buttonClassNames({
                    variant: "outline",
                    className: "mt-6",
                  })}
                >
                  Browse Shop
                </Link>
              </div>
            </div>
          ) : (
            <ProductGrid products={products} />
          )}
        </Container>
      </Section>
    </>
  );
}
