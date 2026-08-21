import type { ReactNode } from "react";

import { ProductCard } from "@/components/product/product-card";
import { Body } from "@/components/ui";
import type { CommerceProduct } from "@/lib/commerce/types";
import { cn } from "@/lib/utils";

type ProductGridProps = {
  products: CommerceProduct[];
  className?: string;
  emptyState?: ReactNode;
  highlightQuery?: string;
};

export function ProductGrid({
  products,
  className,
  emptyState,
  highlightQuery,
}: ProductGridProps) {
  if (products.length === 0) {
    return emptyState ?? (
      <div className="border border-border bg-surface p-8 text-center">
        <Body>No products are ready to display yet.</Body>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4 lg:gap-x-6",
        className,
      )}
    >
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          highlightQuery={highlightQuery}
        />
      ))}
    </div>
  );
}
