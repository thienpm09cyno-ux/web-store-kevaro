"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Trash2 } from "lucide-react";

import { Container, Section } from "@/components/layout";
import { Button, buttonClassNames, Heading } from "@/components/ui";
import { CartEmptyState } from "@/features/cart/cart-empty-state";
import { CartLineItem } from "@/features/cart/cart-line-item";
import { formatProductPrice } from "@/lib/commerce/mappers";
import {
  selectCartSubtotal,
  selectCartTotalQuantity,
  useCartStore,
} from "@/stores/cart-store";

export function CartPageContent() {
  const items = useCartStore((state) => state.line_items);
  const isHydrated = useCartStore((state) => state.isHydrated);
  const clearCart = useCartStore((state) => state.clearCart);
  const totalQuantity = useCartStore(selectCartTotalQuantity);
  const subtotal = useCartStore(selectCartSubtotal);
  const shouldReduceMotion = useReducedMotion();

  if (!isHydrated) {
    return <CartPageLoading />;
  }

  if (items.length === 0) {
    return (
      <Section spacing="compact">
        <Container>
          <CartEmptyState />
        </Container>
      </Section>
    );
  }

  return (
    <Section spacing="compact" className="pb-32 lg:pb-16">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
          <div>
            <p className="text-sm font-medium uppercase leading-6 text-muted-foreground">
              Shopping Cart
            </p>
            <Heading as="h1" className="mt-2">
              Your Cart
            </Heading>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {totalQuantity} {totalQuantity === 1 ? "item" : "items"}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => void clearCart()}
            leftIcon={<Trash2 className="size-4" aria-hidden="true" />}
          >
            Clear Cart
          </Button>
        </div>

        <div className="grid gap-10 py-2 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16 xl:gap-20">
          <div className="min-w-0">
            <AnimatePresence initial={false}>
              <motion.ul layout={!shouldReduceMotion} role="list">
                {items.map((item) => (
                  <CartLineItem key={item.id} item={item} />
                ))}
              </motion.ul>
            </AnimatePresence>
            <Link
              href="/shop"
              className={buttonClassNames({
                variant: "outline",
                className: "mt-6 w-full sm:w-auto",
              })}
            >
              Continue Shopping
            </Link>
          </div>

          <aside
            aria-labelledby="order-summary-title"
            className="h-fit border-y border-border py-6 lg:sticky lg:top-32"
          >
            <h2
              id="order-summary-title"
              className="text-lg font-semibold leading-6 text-foreground"
            >
              Order Summary
            </h2>
            <dl className="mt-6 grid gap-4 text-sm leading-6">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Subtotal</dt>
                <motion.dd
                  key={subtotal}
                  initial={
                    shouldReduceMotion ? false : { opacity: 0.45, y: 2 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  className="font-medium text-foreground"
                >
                  {formatProductPrice(subtotal)}
                </motion.dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Estimated Shipping</dt>
                <dd className="text-right font-medium text-foreground">
                  Calculated at checkout
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Estimated Tax</dt>
                <dd className="text-right font-medium text-foreground">
                  Calculated at checkout
                </dd>
              </div>
              <div className="mt-2 flex items-center justify-between gap-4 border-t border-border pt-5">
                <dt className="text-base font-semibold text-foreground">
                  Grand Total
                </dt>
                <dd className="text-lg font-semibold text-foreground">
                  {formatProductPrice(subtotal)}
                </dd>
              </div>
            </dl>
            <Link
              href="/checkout"
              className={buttonClassNames({
                size: "lg",
                className: "mt-6 w-full",
              })}
            >
              Checkout
            </Link>
          </aside>
        </div>
      </Container>
      <div
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background px-page py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-lg lg:hidden"
        aria-label="Mobile cart checkout"
      >
        <div className="mx-auto flex max-w-kevaro items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs leading-5 text-muted-foreground">
              Subtotal
            </p>
            <p className="truncate text-base font-semibold leading-6 text-foreground">
              {formatProductPrice(subtotal)}
            </p>
          </div>
          <Link
            href="/checkout"
            className={buttonClassNames({
              size: "lg",
              className: "min-w-36",
            })}
          >
            Checkout
          </Link>
        </div>
      </div>
    </Section>
  );
}

function CartPageLoading() {
  return (
    <Section spacing="compact">
      <Container aria-label="Loading cart" aria-busy="true">
        <div className="border-b border-border pb-6">
          <div className="h-5 w-28 rounded-sm bg-surface-muted" />
          <div className="mt-3 h-12 w-52 max-w-full rounded-sm bg-surface-muted" />
          <div className="mt-3 h-5 w-16 rounded-sm bg-surface-muted" />
        </div>
        <div className="grid gap-10 py-2 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16 xl:gap-20">
          <div>
            {[0, 1].map((item) => (
              <div
                key={item}
                className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 border-b border-border py-5 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-6 sm:py-6"
              >
                <div className="aspect-[4/5] rounded-md bg-surface-muted" />
                <div className="grid content-start gap-3">
                  <div className="h-5 w-2/3 rounded-sm bg-surface-muted" />
                  <div className="h-4 w-1/3 rounded-sm bg-surface-muted" />
                  <div className="mt-2 h-9 w-[7.25rem] rounded-md bg-surface-muted" />
                </div>
              </div>
            ))}
          </div>
          <div className="h-64 border-y border-border py-6">
            <div className="h-6 w-36 rounded-sm bg-surface-muted" />
            <div className="mt-6 grid gap-4">
              <div className="h-5 w-full rounded-sm bg-surface-muted" />
              <div className="h-5 w-full rounded-sm bg-surface-muted" />
              <div className="h-12 w-full rounded-md bg-surface-muted" />
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
