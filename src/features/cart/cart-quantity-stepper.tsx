"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Minus, Plus } from "lucide-react";

import { useCartStore } from "@/stores/cart-store";
import {
  CART_MAX_QUANTITY,
  CART_MIN_QUANTITY,
} from "@/types/cart";

type CartQuantityStepperProps = {
  lineId: string;
  productName: string;
  quantity: number;
  disabled?: boolean;
};

export function CartQuantityStepper({
  lineId,
  productName,
  quantity,
  disabled = false,
}: CartQuantityStepperProps) {
  const increaseQuantity = useCartStore((state) => state.increaseQuantity);
  const decreaseQuantity = useCartStore((state) => state.decreaseQuantity);
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      className="inline-flex h-9 w-[7.25rem] items-center rounded-md border border-border bg-background"
      aria-label={`Quantity controls for ${productName}`}
      aria-busy={disabled}
    >
      <button
        type="button"
        aria-label={`Decrease ${productName} quantity`}
        disabled={disabled || quantity <= CART_MIN_QUANTITY}
        onClick={() => void decreaseQuantity(lineId)}
        className="inline-flex size-9 shrink-0 items-center justify-center text-foreground transition-colors duration-standard hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Minus className="size-3.5" aria-hidden="true" />
      </button>
      <output
        aria-label={`${productName} quantity ${quantity}`}
        className="flex min-w-0 flex-1 items-center justify-center overflow-hidden text-sm font-medium leading-none"
      >
        <motion.span
          key={quantity}
          initial={
            shouldReduceMotion ? false : { opacity: 0.4, scale: 0.85 }
          }
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.16 }}
        >
          {quantity}
        </motion.span>
      </output>
      <button
        type="button"
        aria-label={`Increase ${productName} quantity`}
        disabled={disabled || quantity >= CART_MAX_QUANTITY}
        onClick={() => void increaseQuantity(lineId)}
        className="inline-flex size-9 shrink-0 items-center justify-center text-foreground transition-colors duration-standard hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Plus className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
