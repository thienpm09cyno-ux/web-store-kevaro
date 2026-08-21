"use client";

import type { KeyboardEvent } from "react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";

import { Button } from "@/components/ui";
import { FilterControls } from "@/features/shop/filter-controls";
import { useShopQuery } from "@/features/shop/use-shop-query";
import {
  countActiveShopFilters,
  type ShopFilterOptions,
} from "@/lib/product-filters";
import { getFocusableElements } from "@/lib/focus";
import type { ShopFilters } from "@/types/shop";

type MobileFilterDrawerProps = {
  filters: ShopFilters;
  options: ShopFilterOptions;
};

export function MobileFilterDrawer({
  filters,
  options,
}: MobileFilterDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const dialogId = useId();
  const titleId = useId();
  const shouldReduceMotion = useReducedMotion();
  const { clearShopQuery } = useShopQuery();
  const activeFilterCount = countActiveShopFilters(filters);

  const closeDrawer = useCallback(() => {
    setIsOpen(false);
    window.requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  }, []);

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
    <>
      <Button
        ref={triggerRef}
        variant="outline"
        size="sm"
        aria-expanded={isOpen}
        aria-controls={dialogId}
        className="w-full justify-center lg:hidden"
        leftIcon={<SlidersHorizontal className="size-4" aria-hidden="true" />}
        onClick={() => setIsOpen(true)}
      >
        Filters
        {activeFilterCount > 0 ? (
          <span className="ml-1 inline-flex min-w-5 items-center justify-center rounded-sm bg-primary px-1.5 py-0.5 text-xs leading-none text-primary-foreground">
            {activeFilterCount}
          </span>
        ) : null}
      </Button>

      <AnimatePresence>
        {isOpen ? (
          <div className="fixed inset-0 z-[60] lg:hidden">
            <motion.button
              type="button"
              aria-label="Close filters"
              className="absolute inset-0 bg-foreground/35"
              onClick={closeDrawer}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.18 }}
            />
            <motion.div
              id={dialogId}
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="absolute inset-y-0 right-0 flex h-dvh w-full max-w-sm flex-col overflow-hidden border-l border-border bg-background text-foreground shadow-xl"
              onKeyDown={handlePanelKeyDown}
              {...panelMotion}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              <div className="flex min-h-16 items-center justify-between border-b border-border px-page">
                <h2 id={titleId} className="text-lg font-semibold leading-none">
                  Filters
                </h2>
                <button
                  ref={closeButtonRef}
                  type="button"
                  aria-label="Close filters"
                  onClick={closeDrawer}
                  className="inline-flex size-10 items-center justify-center rounded-md text-foreground transition-colors duration-standard hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-page py-6">
                <FilterControls
                  filters={filters}
                  options={options}
                  showClearButton={false}
                />
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-border bg-background px-page py-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
                <Button
                  variant="outline"
                  disabled={activeFilterCount === 0}
                  onClick={() => clearShopQuery({ method: "push" })}
                >
                  Clear filters
                </Button>
                <Button onClick={closeDrawer}>Apply</Button>
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
