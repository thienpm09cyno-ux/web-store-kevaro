"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { LoaderCircle, Trash2 } from "lucide-react";

import { CartQuantityStepper } from "@/features/cart/cart-quantity-stepper";
import { formatProductPrice } from "@/lib/commerce/mappers";
import type { CommerceCartLineItem } from "@/lib/commerce/types";
import { useCartStore } from "@/stores/cart-store";
import { cn } from "@/lib/utils";

type CartLineItemProps = {
  item: CommerceCartLineItem;
  compact?: boolean;
  onNavigate?: () => void;
};

export function CartLineItem({
  item,
  compact = false,
  onNavigate,
}: CartLineItemProps) {
  const removeItem = useCartStore((state) => state.removeItem);
  const isRemoving = useCartStore((state) =>
    state.removingLineItemIds.includes(item.id),
  );
  const isUpdating = useCartStore((state) =>
    state.updatingLineItemIds.includes(item.id),
  );
  const errorMessage = useCartStore((state) =>
    state.lineItemError?.lineId === item.id
      ? state.lineItemError.message
      : null,
  );
  const shouldReduceMotion = useReducedMotion();
  const productHref = `/shop/${item.product_handle}`;
  const optionLabel = [item.color?.name, item.size]
    .filter(Boolean)
    .join(" / ");

  return (
    <motion.li
      layout={!shouldReduceMotion}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: 28 }}
      transition={{ duration: 0.18 }}
      className={cn(
        "grid min-w-0 grid-cols-[5rem_minmax(0,1fr)] gap-4 border-b border-border py-5",
        !compact && "sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-6 sm:py-6",
      )}
    >
      <Link
        href={productHref}
        onNavigate={onNavigate}
        className="relative aspect-[4/5] overflow-hidden rounded-md border border-border bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        aria-label={`View ${item.title}`}
      >
        <Image
          src={item.thumbnail}
          alt={item.alt}
          fill
          sizes={compact ? "88px" : "(max-width: 639px) 88px, 112px"}
          className="object-cover"
        />
      </Link>

      <div className="grid min-w-0 content-start gap-3">
        <div className="flex min-w-0 items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={productHref}
              onNavigate={onNavigate}
              className="line-clamp-2 text-sm font-medium leading-5 text-foreground transition-colors duration-standard hover:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:text-base sm:leading-6"
            >
              {item.title}
            </Link>
            {optionLabel ? (
              <p className="mt-1 text-xs leading-5 text-muted-foreground sm:text-sm">
                {optionLabel}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            aria-label={
              isRemoving
                ? `Removing ${item.title} from cart`
                : `Remove ${item.title} from cart`
            }
            aria-busy={isRemoving}
            title={isRemoving ? "Removing item" : "Remove item"}
            disabled={isRemoving || isUpdating}
            onClick={() => void removeItem(item.id)}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors duration-standard hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isRemoving ? (
              <LoaderCircle
                className="size-4 animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Trash2 className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <CartQuantityStepper
            lineId={item.id}
            productName={item.title}
            quantity={item.quantity}
            disabled={isRemoving || isUpdating}
          />
          <p
            className="text-sm font-medium leading-6 text-foreground"
            aria-label={`${item.title} line total ${formatProductPrice(
              item.unit_price * item.quantity,
              item.currency_code,
            )}`}
          >
            {formatProductPrice(
              item.unit_price * item.quantity,
              item.currency_code,
            )}
          </p>
        </div>
        {errorMessage ? (
          <p role="alert" className="text-xs leading-5 text-error">
            {errorMessage}
          </p>
        ) : null}
      </div>
    </motion.li>
  );
}
