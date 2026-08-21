"use client";

import { Heart } from "lucide-react";

import { useWishlistStore } from "@/stores/wishlist-store";
import { cn } from "@/lib/utils";

type WishlistButtonProps = {
  productId: string;
  productTitle: string;
  className?: string;
};

export function WishlistButton({
  productId,
  productTitle,
  className,
}: WishlistButtonProps) {
  const isHydrated = useWishlistStore((state) => state.isHydrated);
  const isSaved = useWishlistStore((state) =>
    state.product_ids.includes(productId),
  );
  const toggleProduct = useWishlistStore(
    (state) => state.toggleProduct,
  );

  return (
    <button
      type="button"
      disabled={!isHydrated}
      aria-pressed={isSaved}
      aria-label={`${isSaved ? "Remove" : "Add"} ${productTitle} ${
        isSaved ? "from" : "to"
      } wishlist`}
      onClick={() => toggleProduct(productId, productTitle)}
      className={cn(
        "inline-flex size-10 items-center justify-center rounded-md border border-border bg-background/90 text-foreground transition-colors duration-standard hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-wait disabled:opacity-70",
        className,
      )}
    >
      <Heart
        className={cn("size-4", isSaved && "fill-current")}
        aria-hidden="true"
      />
    </button>
  );
}
