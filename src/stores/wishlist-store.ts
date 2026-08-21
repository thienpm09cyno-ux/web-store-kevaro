"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { z } from "zod";

export const WISHLIST_STORAGE_KEY = "kevaro-wishlist";

const persistedWishlistSchema = z.object({
  product_ids: z.array(z.string().min(1)),
});

type WishlistState = {
  product_ids: string[];
  isHydrated: boolean;
  announcement: string;
  reconcileProducts: (availableProductIds: string[]) => void;
  toggleProduct: (productId: string, productTitle: string) => void;
  removeProduct: (productId: string, productTitle: string) => void;
  setHydrated: (isHydrated: boolean) => void;
};

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      product_ids: [],
      isHydrated: false,
      announcement: "",

      reconcileProducts: (availableProductIds) => {
        const availableIds = new Set(availableProductIds);
        const productIds = get().product_ids.filter((id) =>
          availableIds.has(id),
        );

        if (productIds.length !== get().product_ids.length) {
          set({ product_ids: productIds });
        }
      },

      toggleProduct: (productId, productTitle) => {
        const isSaved = get().product_ids.includes(productId);

        set({
          product_ids: isSaved
            ? get().product_ids.filter((id) => id !== productId)
            : [...get().product_ids, productId],
          announcement: `${productTitle} ${
            isSaved ? "removed from" : "added to"
          } wishlist.`,
        });
      },

      removeProduct: (productId, productTitle) => {
        set({
          product_ids: get().product_ids.filter((id) => id !== productId),
          announcement: `${productTitle} removed from wishlist.`,
        });
      },

      setHydrated: (isHydrated) => set({ isHydrated }),
    }),
    {
      name: WISHLIST_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => window.localStorage),
      partialize: (state) => ({ product_ids: state.product_ids }),
      merge: (persistedState, currentState) => {
        const parsedState =
          persistedWishlistSchema.safeParse(persistedState);

        return parsedState.success
          ? { ...currentState, ...parsedState.data }
          : currentState;
      },
      skipHydration: true,
    },
  ),
);

export const selectWishlistCount = (state: WishlistState) =>
  state.product_ids.length;
