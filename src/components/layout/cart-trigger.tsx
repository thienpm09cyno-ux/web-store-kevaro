"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ShoppingBag } from "lucide-react";

import { CART_DRAWER_ID } from "@/features/cart/cart-drawer";
import {
  headerActionClassName,
  headerActionIconClassName,
} from "@/components/layout/header-action-styles";
import {
  selectCartTotalQuantity,
  useCartStore,
} from "@/stores/cart-store";
import { cn } from "@/lib/utils";

type CartTriggerProps = {
  className?: string;
};

export function CartTrigger({ className }: CartTriggerProps) {
  const count = useCartStore(selectCartTotalQuantity);
  const isHydrated = useCartStore((state) => state.isHydrated);
  const isOpen = useCartStore((state) => state.isDrawerOpen);
  const badgeRevision = useCartStore((state) => state.badgeRevision);
  const openCart = useCartStore((state) => state.openCart);
  const shouldReduceMotion = useReducedMotion();
  const visibleCount = count > 99 ? "99+" : count;

  return (
    <button
      type="button"
      data-cart-trigger
      aria-label={
        isHydrated
          ? `Open cart, ${count} ${count === 1 ? "item" : "items"}`
          : "Open cart"
      }
      aria-controls={CART_DRAWER_ID}
      aria-expanded={isOpen}
      onClick={openCart}
      className={cn("relative", headerActionClassName, className)}
    >
      <ShoppingBag className={headerActionIconClassName} aria-hidden="true" />
      {isHydrated && count > 0 ? (
        <motion.span
          key={`${badgeRevision}-${count}`}
          aria-hidden="true"
          initial={
            shouldReduceMotion ? false : { opacity: 0.5, scale: 0.65 }
          }
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="absolute right-0.5 top-0.5 flex min-h-4 min-w-4 items-center justify-center rounded-sm border border-background bg-foreground px-1 text-[10px] font-medium leading-none text-background"
        >
          {visibleCount}
        </motion.span>
      ) : null}
    </button>
  );
}
