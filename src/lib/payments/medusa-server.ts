import "server-only";

import { createHash } from "node:crypto";

import type { NextRequest } from "next/server";
import { z } from "zod";

import { getCustomerToken } from "@/lib/account/session";
import {
  medusaStoreCartResponseSchema,
  medusaStoreCompleteCartResponseSchema,
  medusaStorePaymentCollectionResponseSchema,
} from "@/lib/commerce/medusa-types";
import { MedusaStoreError } from "@/lib/commerce/medusa-client";
import { mapOrder } from "@/lib/commerce/orders";

export const PAYPAL_PROVIDER_ID = "pp_paypal_paypal";
export const MANUAL_PROVIDER_ID = "pp_system_default";
export const CART_COOKIE_NAME = "kevaro_cart_id";

const PAYPAL_CONFIG_SCHEMA = z
  .object({
    enabled: z.boolean(),
    client_id: z.string().nullish(),
    environment: z.enum(["sandbox", "live"]),
    provider_id: z.string(),
  })
  .passthrough();

type MedusaServerRequestOptions<Payload> = {
  method?: "GET" | "POST";
  query?: URLSearchParams;
  body?: unknown;
  schema: z.ZodType<Payload>;
  responseName: string;
  idempotencyKey?: string;
};

type MedusaErrorBody = {
  message?: unknown;
  type?: unknown;
  error?: unknown;
};

function getMedusaServerConfig() {
  const baseUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL;
  const publishableKey =
    process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY;

  if (!baseUrl || !publishableKey) {
    throw new MedusaStoreError(
      "Medusa storefront server config is missing.",
    );
  }

  return { baseUrl, publishableKey };
}

function getErrorMessage(body: unknown, fallback: string) {
  if (!body || typeof body !== "object") {
    return fallback;
  }

  const errorBody = body as MedusaErrorBody;

  return typeof errorBody.message === "string"
    ? errorBody.message
    : typeof errorBody.error === "string"
      ? errorBody.error
      : fallback;
}

export function getCartIdFromRequest(request: NextRequest) {
  return request.cookies.get(CART_COOKIE_NAME)?.value ?? null;
}

export function createPaymentIdempotencyKey(
  action: string,
  cartId: string,
  orderId?: string,
) {
  return createHash("sha256")
    .update(["kevaro", action, cartId, orderId ?? ""].join(":"))
    .digest("hex");
}

export async function medusaServerRequest<Payload>(
  path: string,
  options: MedusaServerRequestOptions<Payload>,
): Promise<Payload> {
  const { baseUrl, publishableKey } = getMedusaServerConfig();
  const url = new URL(path, baseUrl);
  const customerToken = await getCustomerToken();

  if (options.query) {
    url.search = options.query.toString();
  }

  let response: globalThis.Response;

  try {
    response = await fetch(url, {
      method: options.method ?? "GET",
      headers: {
        accept: "application/json",
        "x-publishable-api-key": publishableKey,
        ...(customerToken
          ? { authorization: `Bearer ${customerToken}` }
          : {}),
        ...(options.body === undefined
          ? {}
          : { "content-type": "application/json" }),
        ...(options.idempotencyKey
          ? { "idempotency-key": options.idempotencyKey }
          : {}),
      },
      body:
        options.body === undefined
          ? undefined
          : JSON.stringify(options.body),
      cache: "no-store",
    });
  } catch (error) {
    throw new MedusaStoreError(
      "Unable to reach the Medusa Store API.",
      { cause: error },
    );
  }

  let body: unknown = null;

  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    throw new MedusaStoreError(
      getErrorMessage(
        body,
        `Medusa Store API request failed with status ${response.status}.`,
      ),
      { status: response.status },
    );
  }

  const parsed = options.schema.safeParse(body);

  if (!parsed.success) {
    throw new MedusaStoreError(
      `Medusa returned an unexpected ${options.responseName} response.`,
      { status: response.status, cause: parsed.error },
    );
  }

  return parsed.data;
}

export async function getPaypalConfig() {
  return medusaServerRequest("/store/paypal/config", {
    schema: PAYPAL_CONFIG_SCHEMA,
    responseName: "PayPal config",
  });
}

export async function createPaypalOrder(cartId: string) {
  const cartResponse = await medusaServerRequest(
    `/store/carts/${cartId}`,
    {
      query: getPaymentCartQuery(),
      schema: medusaStoreCartResponseSchema,
      responseName: "cart",
    },
  );
  const cart = cartResponse.cart;

  if (cart.items.length === 0) {
    throw new MedusaStoreError("Cart is empty.", { status: 400 });
  }

  if (cart.shipping_methods.length === 0) {
    throw new MedusaStoreError("Shipping method is required.", {
      status: 400,
    });
  }

  let paymentCollectionId = cart.payment_collection?.id ?? null;

  if (!paymentCollectionId) {
    const collectionResponse = await medusaServerRequest(
      "/store/payment-collections",
      {
        method: "POST",
        body: { cart_id: cartId },
        schema: medusaStorePaymentCollectionResponseSchema,
        responseName: "payment collection",
        idempotencyKey: createPaymentIdempotencyKey(
          "payment-collection",
          cartId,
        ),
      },
    );

    paymentCollectionId = collectionResponse.payment_collection.id;
  }

  const paymentResponse = await medusaServerRequest(
    `/store/payment-collections/${paymentCollectionId}/payment-sessions`,
    {
      method: "POST",
      body: { provider_id: PAYPAL_PROVIDER_ID },
      schema: medusaStorePaymentCollectionResponseSchema,
      responseName: "PayPal payment session",
      idempotencyKey: createPaymentIdempotencyKey(
        "paypal-create-order",
        cartId,
      ),
    },
  );
  const paypalSession =
    paymentResponse.payment_collection.payment_sessions.find(
      (session) => session.provider_id === PAYPAL_PROVIDER_ID,
    );
  const paypalOrderId = getPaypalOrderId(paypalSession?.data);

  if (!paypalSession || !paypalOrderId) {
    throw new MedusaStoreError(
      "Medusa did not return a PayPal order for this cart.",
      { status: 502 },
    );
  }

  return {
    order_id: paypalOrderId,
    payment_session_id: paypalSession.id,
  };
}

export async function completePaypalOrder(
  cartId: string,
  paypalOrderId: string,
) {
  const cartResponse = await medusaServerRequest(
    `/store/carts/${cartId}`,
    {
      query: getPaymentCartQuery(),
      schema: medusaStoreCartResponseSchema,
      responseName: "cart",
    },
  );
  const paypalSession =
    cartResponse.cart.payment_collection?.payment_sessions.find(
      (session) => session.provider_id === PAYPAL_PROVIDER_ID,
    );
  const expectedPaypalOrderId = getPaypalOrderId(paypalSession?.data);

  if (!expectedPaypalOrderId || expectedPaypalOrderId !== paypalOrderId) {
    throw new MedusaStoreError(
      "PayPal order does not match the active cart payment session.",
      { status: 409 },
    );
  }

  const response = await medusaServerRequest(
    `/store/carts/${cartId}/complete`,
    {
      method: "POST",
      body: {},
      schema: medusaStoreCompleteCartResponseSchema,
      responseName: "completed PayPal cart",
      idempotencyKey: createPaymentIdempotencyKey(
        "paypal-capture-order",
        cartId,
        paypalOrderId,
      ),
    },
  );

  return mapOrder(response.order);
}

function getPaypalOrderId(data: Record<string, unknown> | undefined) {
  const id = data?.id;

  return typeof id === "string" ? id : null;
}

function getPaymentCartQuery() {
  return new URLSearchParams({
    fields: [
      "*items",
      "*shipping_methods",
      "*payment_collection.payment_sessions",
    ].join(","),
  });
}
