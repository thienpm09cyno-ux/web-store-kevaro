"use client";

import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";

import { useCartStore } from "@/stores/cart-store";

export function CartToast() {
  const toast = useCartStore((state) => state.toast);
  const dismissToast = useCartStore((state) => state.dismissToast);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timeout = window.setTimeout(dismissToast, 3200);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [dismissToast, toast]);

  return (
    <AnimatePresence>
      {toast ? (
        <motion.div
          key={toast.id}
          aria-hidden="true"
          initial={
            shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }
          }
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          transition={{ duration: 0.18 }}
          className="fixed bottom-20 left-page right-page z-[80] mx-auto flex max-w-sm items-start gap-3 rounded-md border border-border bg-foreground px-4 py-3 text-background shadow-lg sm:bottom-6 sm:left-auto sm:right-6 sm:mx-0"
        >
          <Check className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p className="text-sm font-medium leading-5">{toast.message}</p>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
