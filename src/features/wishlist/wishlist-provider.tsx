"use client";

import { useEffect, type ReactNode } from "react";

import {
  WISHLIST_STORAGE_KEY,
  useWishlistStore,
} from "@/stores/wishlist-store";

type WishlistProviderProps = {
  children: ReactNode;
};

export function WishlistProvider({ children }: WishlistProviderProps) {
  const announcement = useWishlistStore((state) => state.announcement);
  const setHydrated = useWishlistStore((state) => state.setHydrated);

  useEffect(() => {
    const finishHydration = () => setHydrated(true);
    const unsubscribeHydration =
      useWishlistStore.persist.onFinishHydration(finishHydration);

    Promise.resolve(useWishlistStore.persist.rehydrate()).catch(
      finishHydration,
    );

    function handleStorage(event: StorageEvent) {
      if (event.key === WISHLIST_STORAGE_KEY) {
        void useWishlistStore.persist.rehydrate();
      }
    }

    window.addEventListener("storage", handleStorage);

    return () => {
      unsubscribeHydration();
      window.removeEventListener("storage", handleStorage);
    };
  }, [setHydrated]);

  return (
    <>
      {children}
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
