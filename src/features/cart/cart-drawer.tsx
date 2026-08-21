"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  type KeyboardEvent,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";

import { buttonClassNames } from "@/components/ui";
import { CartEmptyState } from "@/features/cart/cart-empty-state";
import { CartLineItem } from "@/features/cart/cart-line-item";
import { formatProductPrice } from "@/lib/commerce/mappers";
import { getFocusableElements } from "@/lib/focus";
import {
  selectCartSubtotal,
  selectCartTotalQuantity,
  useCartStore,
} from "@/stores/cart-store";

export const CART_DRAWER_ID = "kevaro-cart-drawer";

export function CartDrawer() {
  const isOpen = useCartStore((state) => state.isDrawerOpen);
  const isHydrated = useCartStore((state) => state.isHydrated);
  const items = useCartStore((state) => state.line_items);
  const totalQuantity = useCartStore(selectCartTotalQuantity);
  const subtotal = useCartStore(selectCartSubtotal);
  const closeCart = useCartStore((state) => state.closeCart);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const shouldReduceMotion = useReducedMotion();

  const closeDrawer = useCallback(() => {
    closeCart();
    window.requestAnimationFrame(() => {
      document.querySelector<HTMLButtonElement>("[data-cart-trigger]")?.focus();
    });
  }, [closeCart]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const frame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      window.cancelAnimationFrame(frame);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleEscape(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        closeDrawer();
      }
    }

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [closeDrawer, isOpen]);

  function handlePanelKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab") {
      return;
    }

    const focusableElements = getFocusableElements(panelRef.current);

    if (focusableElements.length === 0) {
      event.preventDefault();
      return;
    }

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    }

    if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  }

  const panelMotion = shouldReduceMotion
    ? {
        initial: { opacity: 1 },
        animate: { opacity: 1 },
        exit: { opacity: 1 },
      }
    : {
        initial: { x: "100%" },
        animate: { x: 0 },
        exit: { x: "100%" },
      };

  return (
    <AnimatePresence>
      {isOpen ? (
        <div className="fixed inset-0 z-[70]">
          <motion.button
            type="button"
            aria-label="Close cart"
            className="absolute inset-0 bg-foreground/40"
            onClick={closeDrawer}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.18 }}
          />

          <motion.div
            id={CART_DRAWER_ID}
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="absolute inset-y-0 right-0 flex h-dvh w-full flex-col overflow-hidden border-l border-border bg-background text-foreground shadow-xl sm:max-w-md"
            onKeyDown={handlePanelKeyDown}
            {...panelMotion}
            transition={{ duration: 0.24, ease: "easeOut" }}
          >
            <div className="flex min-h-16 items-center justify-between border-b border-border px-page">
              <div className="flex min-w-0 items-baseline gap-2">
                <h2
                  id={titleId}
                  className="text-lg font-semibold leading-none text-foreground"
                >
                  Cart
                </h2>
                {isHydrated ? (
                  <p className="text-sm leading-none text-muted-foreground">
                    {totalQuantity} {totalQuantity === 1 ? "item" : "items"}
                  </p>
                ) : null}
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                aria-label="Close cart"
                onClick={closeDrawer}
                className="inline-flex size-10 items-center justify-center rounded-md text-foreground transition-colors duration-standard hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            {!isHydrated ? (
              <CartDrawerLoading />
            ) : items.length === 0 ? (
              <CartEmptyState compact onNavigate={closeCart} />
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-page">
                  <AnimatePresence initial={false}>
                    <motion.ul layout={!shouldReduceMotion} role="list">
                      {items.map((item) => (
                        <CartLineItem
                          key={item.id}
                          item={item}
                          compact
                          onNavigate={closeCart}
                        />
                      ))}
                    </motion.ul>
                  </AnimatePresence>
                </div>

                <div className="border-t border-border bg-background px-page py-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm font-medium text-foreground">
                      Subtotal
                    </p>
                    <motion.p
                      key={subtotal}
                      initial={
                        shouldReduceMotion ? false : { opacity: 0.45, y: 2 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      className="text-base font-semibold text-foreground"
                    >
                      {formatProductPrice(subtotal)}
                    </motion.p>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    Shipping and tax are calculated at checkout.
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <Link
                      href="/cart"
                      onNavigate={closeCart}
                      className={buttonClassNames({
                        variant: "outline",
                        className: "w-full px-3",
                      })}
                    >
                      View Cart
                    </Link>
                    <Link
                      href="/checkout"
                      onNavigate={closeCart}
                      className={buttonClassNames({
                        className: "w-full px-3",
                      })}
                    >
                      Checkout
                    </Link>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}

function CartDrawerLoading() {
  return (
    <div
      className="grid flex-1 content-start gap-5 px-page py-5"
      aria-label="Loading cart"
      aria-busy="true"
    >
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 border-b border-border pb-5"
        >
          <div className="aspect-[4/5] rounded-md bg-surface-muted" />
          <div className="grid content-start gap-3">
            <div className="h-5 w-3/4 rounded-sm bg-surface-muted" />
            <div className="h-4 w-1/2 rounded-sm bg-surface-muted" />
            <div className="mt-2 h-9 w-[7.25rem] rounded-md bg-surface-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}
