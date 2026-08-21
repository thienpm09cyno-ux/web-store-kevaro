"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Heart } from "lucide-react";

import {
  headerActionClassName,
  headerActionIconClassName,
} from "@/components/layout/header-action-styles";
import { cn } from "@/lib/utils";
import {
  selectWishlistCount,
  useWishlistStore,
} from "@/stores/wishlist-store";

type WishlistTriggerProps = {
  className?: string;
};

export function WishlistTrigger({ className }: WishlistTriggerProps) {
  const count = useWishlistStore(selectWishlistCount);
  const isHydrated = useWishlistStore((state) => state.isHydrated);
  const shouldReduceMotion = useReducedMotion();
  const visibleCount = count > 99 ? "99+" : count;

  return (
    <Link
      href="/wishlist"
      aria-label={
        isHydrated
          ? `Wishlist, ${count} ${count === 1 ? "item" : "items"}`
          : "Wishlist"
      }
      className={cn("relative", headerActionClassName, className)}
    >
      <Heart className={headerActionIconClassName} aria-hidden="true" />
      {isHydrated && count > 0 ? (
        <motion.span
          key={count}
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
    </Link>
  );
}
