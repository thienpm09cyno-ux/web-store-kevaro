"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ShoppingBag } from "lucide-react";

import { buttonClassNames } from "@/components/ui";
import { cn } from "@/lib/utils";

type CartEmptyStateProps = {
  compact?: boolean;
  onNavigate?: () => void;
};

export function CartEmptyState({
  compact = false,
  onNavigate,
}: CartEmptyStateProps) {
  const shouldReduceMotion = useReducedMotion();
  const HeadingElement = compact ? "h2" : "h1";

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-1 flex-col items-center justify-center px-page py-16 text-center"
    >
      <span className="inline-flex size-12 items-center justify-center rounded-md border border-border bg-surface-muted text-foreground">
        <ShoppingBag className="size-5" aria-hidden="true" />
      </span>
      <HeadingElement
        className={cn(
          "mt-5 font-medium text-foreground",
          compact ? "text-lg" : "text-xl sm:text-2xl",
        )}
      >
        Your cart is empty
      </HeadingElement>
      <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
        Build your rotation with considered KEVARO essentials and graphic tees.
      </p>
      <Link
        href="/shop"
        onClick={onNavigate}
        className={buttonClassNames({
          size: compact ? "sm" : "md",
          className: "mt-6",
        })}
      >
        Continue Shopping
      </Link>
    </motion.div>
  );
}
