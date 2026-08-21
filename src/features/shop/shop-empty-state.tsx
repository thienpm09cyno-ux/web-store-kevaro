"use client";

import { SearchX } from "lucide-react";

import { Body, Button, Title } from "@/components/ui";
import { useShopQuery } from "@/features/shop/use-shop-query";

type ShopEmptyStateProps = {
  catalogEmpty?: boolean;
};

export function ShopEmptyState({
  catalogEmpty = false,
}: ShopEmptyStateProps) {
  const { clearShopQuery } = useShopQuery();

  return (
    <section
      aria-labelledby="shop-empty-title"
      className="grid min-h-80 place-items-center border border-border bg-surface px-6 py-16 text-center"
    >
      <div className="mx-auto grid max-w-md justify-items-center gap-5">
        <span
          className="inline-flex size-12 items-center justify-center rounded-md border border-border bg-surface-muted text-muted-foreground"
          aria-hidden="true"
        >
          <SearchX className="size-5" />
        </span>
        <div className="grid gap-3">
          <Title id="shop-empty-title" as="h2">
            {catalogEmpty
              ? "No pieces are available yet."
              : "No pieces match those filters."}
          </Title>
          <Body className="text-base leading-7">
            {catalogEmpty
              ? "No products are available in the KEVARO catalog right now."
              : "Try removing a filter or searching for something broader."}
          </Body>
        </div>
        {catalogEmpty ? null : (
          <Button
            variant="secondary"
            onClick={() => clearShopQuery({ method: "push" })}
          >
            Clear Filters
          </Button>
        )}
      </div>
    </section>
  );
}
