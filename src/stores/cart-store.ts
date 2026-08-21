"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { z } from "zod";

import { commerce } from "@/lib/commerce/client";
import { MedusaStoreError } from "@/lib/commerce/medusa-client";
import type {
  CommerceAddCartItemInput,
  CommerceCart,
  CommerceCartLineItem,
  CommerceCartTotals,
} from "@/lib/commerce/types";
import {
  CART_MAX_QUANTITY,
  CART_MIN_QUANTITY,
  type CartToast,
} from "@/types/cart";

export const CART_STORAGE_KEY = "kevaro-cart";

const productColorValueSchema = z.string().min(1);

const productSizeSchema = z.string().min(1);

const cartLineSchema = z.object({
  id: z.string().min(1),
  variant_id: z.string().min(1),
  product_id: z.string().min(1),
  product_handle: z.string().min(1),
  title: z.string().min(1),
  thumbnail: z.string().min(1),
  alt: z.string().min(1),
  sku: z.string().min(1),
  size: productSizeSchema.nullable(),
  color: z
    .object({
      name: z.string().min(1),
      value: productColorValueSchema,
      image: z.string().optional(),
    })
    .nullable(),
  unit_price: z.number().nonnegative(),
  compare_at_unit_price: z.number().nonnegative().optional(),
  quantity: z
    .number()
    .int()
    .min(CART_MIN_QUANTITY)
    .max(CART_MAX_QUANTITY),
  currency_code: z.literal("USD"),
});

const cartTotalsSchema = z.object({
  subtotal: z.number().nonnegative(),
  shipping_total: z.number().nonnegative(),
  tax_total: z.number().nonnegative(),
  total: z.number().nonnegative(),
  total_quantity: z.number().int().nonnegative(),
  currency_code: z.literal("USD"),
});

const persistedCartSchema = z.object({
  cart_id: z.string().min(1).nullable(),
  line_items: z.array(cartLineSchema),
  totals: cartTotalsSchema,
});

type PersistedCartState = {
  cart_id: string | null;
  line_items: CommerceCartLineItem[];
  totals: CommerceCartTotals;
};

type CartLineItemError = {
  lineId: string;
  message: string;
};

type CartState = PersistedCartState & {
  isHydrated: boolean;
  isDrawerOpen: boolean;
  announcement: string;
  toast: CartToast | null;
  badgeRevision: number;
  removingLineItemIds: string[];
  updatingLineItemIds: string[];
  lineItemError: CartLineItemError | null;
  applyCart: (cart: CommerceCart) => void;
  resetAfterOrder: (orderDisplayId: number) => void;
  syncCart: () => Promise<void>;
  addItem: (item: CommerceAddCartItemInput) => Promise<void>;
  removeItem: (lineId: string) => Promise<void>;
  updateQuantity: (lineId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  increaseQuantity: (lineId: string) => Promise<void>;
  decreaseQuantity: (lineId: string) => Promise<void>;
  openCart: () => void;
  closeCart: () => void;
  dismissToast: () => void;
  setHydrated: (isHydrated: boolean) => void;
};

const emptyTotals: CommerceCartTotals = {
  subtotal: 0,
  shipping_total: 0,
  tax_total: 0,
  total: 0,
  total_quantity: 0,
  currency_code: "USD",
};

function toCommerceCart(state: PersistedCartState): CommerceCart | null {
  if (!state.cart_id) {
    return null;
  }

  return {
    cart_id: state.cart_id,
    line_items: state.line_items,
    totals: state.totals,
    email: null,
  shipping_address: null,
  shipping_methods: [],
  payment_collection_id: null,
  payment_session_provider_ids: [],
  payment_sessions: [],
};
}

function getCartFields(cart: CommerceCart): PersistedCartState {
  return {
    cart_id: cart.cart_id,
    line_items: cart.line_items,
    totals: cart.totals,
  };
}

function getCartOperationError(error: unknown, action: string) {
  if (error instanceof MedusaStoreError) {
    const status = error.status ? ` ${error.status}` : "";

    return `${action} Medusa${status}: ${error.message}`;
  }

  return `${action} Please try again.`;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cart_id: null,
      line_items: [],
      totals: emptyTotals,
      isHydrated: false,
      isDrawerOpen: false,
      announcement: "",
      toast: null,
      badgeRevision: 0,
      removingLineItemIds: [],
      updatingLineItemIds: [],
      lineItemError: null,

      applyCart: (cart) => set(getCartFields(cart)),
      resetAfterOrder: (orderDisplayId) =>
        set({
          cart_id: null,
          line_items: [],
          totals: emptyTotals,
          announcement: `Order ${orderDisplayId} placed successfully.`,
          isDrawerOpen: false,
          lineItemError: null,
        }),

      syncCart: async () => {
        const cartId = get().cart_id;

        if (!cartId) {
          return;
        }

        try {
          const cart = await commerce.cart.retrieve(cartId);

          set(
            cart
              ? getCartFields(cart)
              : {
                  cart_id: null,
                  line_items: [],
                  totals: emptyTotals,
                },
          );
        } catch {
          set({
            announcement:
              "The cart could not be refreshed. Showing the last saved state.",
          });
        }
      },

      addItem: async (input) => {
        const currentCart =
          toCommerceCart(get()) ?? (await commerce.cart.create());
        const nextCart = await commerce.cart.addItem(currentCart, input);
        const line = nextCart.line_items.find(
          (item) => item.variant_id === input.variant_id,
        );

        if (!line) {
          return;
        }

        const optionDescription = [
          line.color?.name,
          line.size ? `size ${line.size}` : null,
        ]
          .filter(Boolean)
          .join(", ");
        const message = `${line.title}${
          optionDescription ? `, ${optionDescription}` : ""
        } added to cart.`;
        const nextRevision = get().badgeRevision + 1;

        set({
          ...getCartFields(nextCart),
          announcement: `${message} Cart now has ${
            nextCart.totals.total_quantity
          } ${
            nextCart.totals.total_quantity === 1 ? "item" : "items"
          }.`,
          toast: { id: nextRevision, message },
          badgeRevision: nextRevision,
        });
      },

      removeItem: async (lineId) => {
        const currentCart = toCommerceCart(get());
        const line = currentCart?.line_items.find(
          (item) => item.id === lineId,
        );

        if (
          !currentCart ||
          !line ||
          get().removingLineItemIds.includes(lineId) ||
          get().updatingLineItemIds.includes(lineId)
        ) {
          return;
        }

        set((state) => ({
          removingLineItemIds: [...state.removingLineItemIds, lineId],
          lineItemError:
            state.lineItemError?.lineId === lineId
              ? null
              : state.lineItemError,
        }));

        try {
          const nextCart = await commerce.cart.removeItem(
            currentCart,
            lineId,
          );

          set({
            ...getCartFields(nextCart),
            announcement: `${line.title} removed from cart.`,
            lineItemError: null,
          });
        } catch (error) {
          const message = getCartOperationError(
            error,
            `Could not remove ${line.title}.`,
          );

          set({
            announcement: message,
            lineItemError: { lineId, message },
          });
        } finally {
          set((state) => ({
            removingLineItemIds: state.removingLineItemIds.filter(
              (id) => id !== lineId,
            ),
          }));
        }
      },

      updateQuantity: async (lineId, quantity) => {
        const currentCart = toCommerceCart(get());
        const line = currentCart?.line_items.find(
          (item) => item.id === lineId,
        );

        if (
          !currentCart ||
          !line ||
          get().removingLineItemIds.includes(lineId) ||
          get().updatingLineItemIds.includes(lineId)
        ) {
          return;
        }

        const nextQuantity = Math.min(
          CART_MAX_QUANTITY,
          Math.max(CART_MIN_QUANTITY, Math.round(quantity)),
        );
        set((state) => ({
          updatingLineItemIds: [...state.updatingLineItemIds, lineId],
          lineItemError:
            state.lineItemError?.lineId === lineId
              ? null
              : state.lineItemError,
        }));

        try {
          const nextCart = await commerce.cart.updateItem(
            currentCart,
            lineId,
            nextQuantity,
          );

          set({
            ...getCartFields(nextCart),
            announcement: `${line.title} quantity updated to ${nextQuantity}.`,
            lineItemError: null,
          });
        } catch (error) {
          const message = getCartOperationError(
            error,
            `Could not update ${line.title}.`,
          );

          set({
            announcement: message,
            lineItemError: { lineId, message },
          });
        } finally {
          set((state) => ({
            updatingLineItemIds: state.updatingLineItemIds.filter(
              (id) => id !== lineId,
            ),
          }));
        }
      },

      clearCart: async () => {
        const currentCart = toCommerceCart(get());

        if (!currentCart || currentCart.line_items.length === 0) {
          return;
        }

        const nextCart = await commerce.cart.clear(currentCart);

        set({
          ...getCartFields(nextCart),
          announcement: "Cart cleared.",
        });
      },

      increaseQuantity: async (lineId) => {
        const line = get().line_items.find((item) => item.id === lineId);

        if (line) {
          await get().updateQuantity(lineId, line.quantity + 1);
        }
      },

      decreaseQuantity: async (lineId) => {
        const line = get().line_items.find((item) => item.id === lineId);

        if (line) {
          await get().updateQuantity(lineId, line.quantity - 1);
        }
      },

      openCart: () => set({ isDrawerOpen: true }),
      closeCart: () => set({ isDrawerOpen: false }),
      dismissToast: () => set({ toast: null }),
      setHydrated: (isHydrated) => set({ isHydrated }),
    }),
    {
      name: CART_STORAGE_KEY,
      version: 2,
      storage: createJSONStorage<PersistedCartState>(
        () => window.localStorage,
      ),
      partialize: (state) => ({
        cart_id: state.cart_id,
        line_items: state.line_items,
        totals: state.totals,
      }),
      merge: (persistedState, currentState) => {
        const parsedState = persistedCartSchema.safeParse(persistedState);

        return parsedState.success
          ? { ...currentState, ...parsedState.data }
          : currentState;
      },
      skipHydration: true,
    },
  ),
);

export const selectCartTotalQuantity = (state: CartState) =>
  state.totals.total_quantity;

export const selectCartSubtotal = (state: CartState) =>
  state.totals.subtotal;
