import {
  MedusaStoreError,
  medusaStoreRequest,
} from "@/lib/commerce/medusa-client";
import {
  medusaStoreCartResponseSchema,
  medusaStoreCompleteCartResponseSchema,
  medusaStoreDeleteLineItemResponseSchema,
  medusaStorePaymentCollectionResponseSchema,
  medusaStoreShippingOptionsResponseSchema,
  type MedusaStoreCart,
  type MedusaStoreCartLineItem,
} from "@/lib/commerce/medusa-types";
import { getUsdRegionId } from "@/lib/commerce/products";
import { mapOrder } from "@/lib/commerce/orders";
import type {
  CommerceCart,
  CommerceCartLineItem,
  CommerceCartService,
  CommerceProductColor,
  CommerceShippingAddress,
} from "@/lib/commerce/types";
import {
  COMMERCE_CART_MAX_QUANTITY,
  COMMERCE_CART_MIN_QUANTITY,
} from "@/lib/commerce/types";

const CART_FIELDS = [
  "*items.product",
  "*items.variant",
  "*items.variant.options",
  "*items.product.options",
  "*items.product.options.values",
  "*items.product.images",
  "+items.product.metadata",
  "*shipping_methods",
  "*payment_collection.payment_sessions",
].join(",");

function getCartQuery() {
  return new URLSearchParams({ fields: CART_FIELDS });
}

function clampQuantity(quantity: number) {
  return Math.min(
    COMMERCE_CART_MAX_QUANTITY,
    Math.max(COMMERCE_CART_MIN_QUANTITY, Math.round(quantity)),
  );
}

function normalizeColor(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getLineItemOption(
  item: MedusaStoreCartLineItem,
  title: "Color" | "Size",
) {
  const option = item.product?.options.find(
    (candidate) => candidate.title.trim().toLowerCase() === title.toLowerCase(),
  );

  return option
    ? (item.variant?.options.find(
        (candidate) => candidate.option_id === option.id,
      )?.value ?? null)
    : null;
}

function getMetadataString(
  metadata: Record<string, unknown> | undefined,
  key: string,
) {
  const value = metadata?.[key];

  return typeof value === "string" ? value : undefined;
}

function mapLineItem(item: MedusaStoreCartLineItem): CommerceCartLineItem {
  const productHandle = item.product_handle ?? item.product?.handle;
  const productTitle =
    item.product_title ?? item.product?.title ?? item.title;
  const thumbnail =
    item.thumbnail ??
    item.product?.thumbnail ??
    item.product?.images[0]?.url;
  const rawColor = getLineItemOption(item, "Color");
  const color: CommerceProductColor | null = rawColor
    ? {
        name: rawColor,
        value: normalizeColor(rawColor),
      }
    : null;

  if (!productHandle || !thumbnail) {
    throw new MedusaStoreError(
      `Cart line item ${item.id} is missing product display data.`,
    );
  }

  return {
    id: item.id,
    variant_id: item.variant_id,
    product_id: item.product_id,
    product_handle: productHandle,
    title: productTitle,
    thumbnail,
    alt:
      getMetadataString(item.product?.metadata, "alt") ??
      `${productTitle} product image.`,
    sku: item.variant_sku ?? item.variant?.sku ?? item.variant_id,
    size: getLineItemOption(item, "Size"),
    color,
    unit_price: item.unit_price,
    compare_at_unit_price: item.compare_at_unit_price ?? undefined,
    quantity: item.quantity,
    currency_code: "USD",
  };
}

function mapCart(cart: MedusaStoreCart): CommerceCart {
  if (cart.currency_code.toUpperCase() !== "USD") {
    throw new MedusaStoreError(
      `Cart ${cart.id} does not use the storefront USD currency.`,
    );
  }

  const lineItems = cart.items.map(mapLineItem);

  return {
    cart_id: cart.id,
    line_items: lineItems,
    totals: {
      subtotal: cart.subtotal ?? 0,
      shipping_total: cart.shipping_total ?? 0,
      tax_total: cart.tax_total ?? 0,
      total: cart.total ?? cart.subtotal ?? 0,
      total_quantity: lineItems.reduce(
        (total, item) => total + item.quantity,
        0,
      ),
      currency_code: "USD",
    },
    email: cart.email ?? null,
    shipping_address: cart.shipping_address
      ? mapShippingAddress(cart.shipping_address)
      : null,
    shipping_methods: cart.shipping_methods.map((method) => ({
      id: method.id,
      shipping_option_id: method.shipping_option_id ?? null,
      name: method.name,
      amount: method.amount,
    })),
    payment_collection_id: cart.payment_collection?.id ?? null,
    payment_session_provider_ids:
      cart.payment_collection?.payment_sessions.map(
        (session) => session.provider_id,
      ) ?? [],
    payment_sessions:
      cart.payment_collection?.payment_sessions.map((session) => ({
        id: session.id,
        provider_id: session.provider_id,
        status: session.status,
        data: session.data,
      })) ?? [],
  };
}

function mapShippingAddress(
  address: NonNullable<MedusaStoreCart["shipping_address"]>,
): CommerceShippingAddress {
  return {
    first_name: address.first_name ?? "",
    last_name: address.last_name ?? "",
    phone: address.phone ?? "",
    address_1: address.address_1 ?? "",
    address_2: address.address_2 ?? "",
    city: address.city ?? "",
    province: address.province ?? "",
    country_code: address.country_code ?? "",
    postal_code: address.postal_code ?? "",
  };
}

async function requestCart(
  path: string,
  options: {
    method?: "GET" | "POST" | "DELETE";
    body?: unknown;
  } = {},
) {
  const response = await medusaStoreRequest(path, {
    ...options,
    query: getCartQuery(),
    schema: medusaStoreCartResponseSchema,
    responseName: "cart",
  });

  return mapCart(response.cart);
}

async function deleteCartLineItem(path: string) {
  const response = await medusaStoreRequest(path, {
    method: "DELETE",
    query: getCartQuery(),
    schema: medusaStoreDeleteLineItemResponseSchema,
    responseName: "deleted cart line item",
  });

  return mapCart(response.parent);
}

export const cartService: CommerceCartService = {
  async create() {
    return requestCart("/store/carts", {
      method: "POST",
      body: { region_id: await getUsdRegionId() },
    });
  },

  async retrieve(cartId) {
    try {
      return await requestCart(`/store/carts/${cartId}`);
    } catch (error) {
      if (error instanceof MedusaStoreError && error.status === 404) {
        return null;
      }

      throw error;
    }
  },

  async addItem(cart, input) {
    const existingItem = cart.line_items.find(
      (item) => item.variant_id === input.variant_id,
    );

    if (existingItem) {
      return requestCart(
        `/store/carts/${cart.cart_id}/line-items/${existingItem.id}`,
        {
          method: "POST",
          body: {
            quantity: clampQuantity(
              existingItem.quantity + input.quantity,
            ),
          },
        },
      );
    }

    return requestCart(`/store/carts/${cart.cart_id}/line-items`, {
      method: "POST",
      body: {
        variant_id: input.variant_id,
        quantity: clampQuantity(input.quantity),
      },
    });
  },

  async removeItem(cart, lineItemId) {
    return deleteCartLineItem(
      `/store/carts/${cart.cart_id}/line-items/${lineItemId}`,
    );
  },

  async updateItem(cart, lineItemId, quantity) {
    return requestCart(
      `/store/carts/${cart.cart_id}/line-items/${lineItemId}`,
      {
        method: "POST",
        body: { quantity: clampQuantity(quantity) },
      },
    );
  },

  async clear(cart) {
    let nextCart = cart;

    for (const item of cart.line_items) {
      nextCart = await cartService.removeItem(nextCart, item.id);
    }

    return nextCart;
  },

  async updateDetails(cartId, input) {
    return requestCart(`/store/carts/${cartId}`, {
      method: "POST",
      body: input,
    });
  },

  async listShippingOptions(cartId) {
    const response = await medusaStoreRequest(
      "/store/shipping-options",
      {
        query: new URLSearchParams({ cart_id: cartId }),
        schema: medusaStoreShippingOptionsResponseSchema,
        responseName: "shipping options",
      },
    );

    return response.shipping_options.map((option) => ({
      id: option.id,
      name: option.name,
      price_type: option.price_type,
      amount: option.amount ?? null,
    }));
  },

  async addShippingMethod(cartId, optionId) {
    return requestCart(`/store/carts/${cartId}/shipping-methods`, {
      method: "POST",
      body: { option_id: optionId },
    });
  },

  async placeOrder(cart) {
    let paymentCollectionId = cart.payment_collection_id;

    if (!paymentCollectionId) {
      const response = await medusaStoreRequest(
        "/store/payment-collections",
        {
          method: "POST",
          body: { cart_id: cart.cart_id },
          schema: medusaStorePaymentCollectionResponseSchema,
          responseName: "payment collection",
        },
      );

      paymentCollectionId = response.payment_collection.id;
    }

    if (
      !cart.payment_session_provider_ids.includes("pp_system_default")
    ) {
      await medusaStoreRequest(
        `/store/payment-collections/${paymentCollectionId}/payment-sessions`,
        {
          method: "POST",
          body: { provider_id: "pp_system_default" },
          schema: medusaStorePaymentCollectionResponseSchema,
          responseName: "manual payment session",
        },
      );
    }

    const response = await medusaStoreRequest(
      `/store/carts/${cart.cart_id}/complete`,
      {
        method: "POST",
        body: {},
        schema: medusaStoreCompleteCartResponseSchema,
        responseName: "completed cart",
      },
    );
    return mapOrder(response.order);
  },
};
