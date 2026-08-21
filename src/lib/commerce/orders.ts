import {
  MedusaStoreError,
  medusaStoreRequest,
} from "@/lib/commerce/medusa-client";
import {
  medusaStoreOrderResponseSchema,
  medusaStoreOrdersResponseSchema,
  type MedusaStoreOrder,
} from "@/lib/commerce/medusa-types";
import type {
  CommerceOrder,
  CommerceOrdersService,
} from "@/lib/commerce/types";

export function mapOrder(order: MedusaStoreOrder): CommerceOrder {
  const currencyCode = order.currency_code.toUpperCase();

  if (currencyCode !== "USD") {
    throw new MedusaStoreError(
      `Order ${order.id} does not use the storefront USD currency.`,
    );
  }

  return {
    id: order.id,
    display_id: order.display_id,
    status: order.status,
    total: order.total,
    currency_code: "USD",
    subtotal: order.subtotal ?? order.total,
    shipping_total: order.shipping_total ?? 0,
    tax_total: order.tax_total ?? 0,
    email: order.email ?? null,
    created_at: order.created_at ?? null,
    line_items: order.items.map((item) => ({
      id: item.id,
      title: item.title,
      variant_title: item.variant_title ?? null,
      thumbnail: item.thumbnail ?? null,
      quantity: item.quantity,
      unit_price: item.unit_price,
      total: item.total ?? item.unit_price * item.quantity,
      product_handle: item.product?.handle ?? null,
    })),
    shipping_address: order.shipping_address
      ? {
          first_name: order.shipping_address.first_name ?? "",
          last_name: order.shipping_address.last_name ?? "",
          phone: order.shipping_address.phone ?? "",
          address_1: order.shipping_address.address_1 ?? "",
          address_2: order.shipping_address.address_2 ?? "",
          city: order.shipping_address.city ?? "",
          province: order.shipping_address.province ?? "",
          country_code: order.shipping_address.country_code ?? "",
          postal_code: order.shipping_address.postal_code ?? "",
        }
      : null,
    shipping_methods: order.shipping_methods.map((method) => ({
      id: method.id,
      shipping_option_id: method.shipping_option_id ?? null,
      name: method.name,
      amount: method.amount,
    })),
    payment_status: order.payment_collections[0]?.status ?? null,
  };
}

export const ordersService: CommerceOrdersService = {
  async retrieve(orderId) {
    try {
      const response = await medusaStoreRequest(
        `/store/orders/${encodeURIComponent(orderId)}`,
        {
          schema: medusaStoreOrderResponseSchema,
          responseName: "order",
        },
      );

      return mapOrder(response.order);
    } catch (error) {
      if (error instanceof MedusaStoreError && error.status === 404) {
        return null;
      }

      throw error;
    }
  },

  async listForCustomer(authToken) {
    const response = await medusaStoreRequest("/store/orders", {
      authToken,
      query: new URLSearchParams({
        limit: "100",
        order: "-created_at",
      }),
      schema: medusaStoreOrdersResponseSchema,
      responseName: "customer orders",
    });

    return {
      orders: response.orders.map(mapOrder),
      count: response.count,
      offset: response.offset,
      limit: response.limit,
    };
  },

  async retrieveForCustomer(authToken, orderId) {
    const ownershipResponse = await medusaStoreRequest(
      "/store/orders",
      {
        authToken,
        query: new URLSearchParams({
          id: orderId,
          limit: "1",
        }),
        schema: medusaStoreOrdersResponseSchema,
        responseName: "customer order ownership",
      },
    );

    if (ownershipResponse.orders.length === 0) {
      return null;
    }

    try {
      const response = await medusaStoreRequest(
        `/store/orders/${encodeURIComponent(orderId)}`,
        {
          authToken,
          schema: medusaStoreOrderResponseSchema,
          responseName: "customer order",
        },
      );

      return mapOrder(response.order);
    } catch (error) {
      if (error instanceof MedusaStoreError && error.status === 404) {
        return null;
      }

      throw error;
    }
  },
};
