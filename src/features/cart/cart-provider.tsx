"use client";

import { useEffect, type ReactNode } from "react";

import { CartDrawer } from "@/features/cart/cart-drawer";
import { CartToast } from "@/features/cart/cart-toast";
import { CART_STORAGE_KEY, useCartStore } from "@/stores/cart-store";

type CartProviderProps = {
  children: ReactNode;
};

export function CartProvider({ children }: CartProviderProps) {
  const announcement = useCartStore((state) => state.announcement);
  const syncCart = useCartStore((state) => state.syncCart);
  const setHydrated = useCartStore((state) => state.setHydrated);

  useEffect(() => {
    let isActive = true;
    const finishHydration = async () => {
      await syncCart();

      if (isActive) {
        setHydrated(true);
      }
    };
    const unsubscribeHydration =
      useCartStore.persist.onFinishHydration(() => {
        void finishHydration();
      });

    Promise.resolve(useCartStore.persist.rehydrate()).catch(() => {
      if (isActive) {
        setHydrated(true);
      }
    });

    function handleStorage(event: StorageEvent) {
      if (event.key === CART_STORAGE_KEY) {
        void useCartStore.persist.rehydrate();
      }
    }

    window.addEventListener("storage", handleStorage);

    return () => {
      isActive = false;
      unsubscribeHydration();
      window.removeEventListener("storage", handleStorage);
    };
  }, [setHydrated, syncCart]);

  return (
    <>
      {children}
      <CartDrawer />
      <CartToast />
      <p
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {announcement}
      </p>
    </>
  );
}
