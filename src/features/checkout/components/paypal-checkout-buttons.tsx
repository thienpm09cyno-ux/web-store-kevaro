"use client";

import { useEffect, useRef, useState } from "react";
import { z } from "zod";

import { Body } from "@/components/ui";
import type { CommerceOrder } from "@/lib/commerce/types";

type PaypalCheckoutButtonsProps = {
  disabled: boolean;
  onStart: () => void;
  onSuccess: (order: CommerceOrder) => void;
  onError: (message: string) => void;
};

type PaypalCreateOrderActions = {
  reject: () => Promise<never>;
};

type PaypalApproveData = {
  orderID?: string;
};

type PaypalButtonsOptions = {
  style?: {
    layout?: "vertical" | "horizontal";
    color?: "gold" | "blue" | "silver" | "white" | "black";
    shape?: "rect" | "pill";
    label?: "paypal" | "checkout" | "buynow" | "pay";
  };
  createOrder: (
    data: Record<string, never>,
    actions: PaypalCreateOrderActions,
  ) => Promise<string>;
  onApprove: (data: PaypalApproveData) => Promise<void>;
  onCancel: () => void;
  onError: (error: unknown) => void;
};

type PaypalButtonsInstance = {
  render: (selector: HTMLElement) => Promise<void>;
  close?: () => Promise<void>;
};

type PaypalNamespace = {
  Buttons: (options: PaypalButtonsOptions) => PaypalButtonsInstance;
};

declare global {
  interface Window {
    paypal?: PaypalNamespace;
  }
}

const paypalConfigSchema = z.object({
  enabled: z.boolean(),
  clientId: z.string().nullish(),
  environment: z.enum(["sandbox", "live"]),
  providerId: z.string(),
});

const paypalCreateOrderSchema = z.object({
  order_id: z.string(),
  payment_session_id: z.string(),
});

const paypalCaptureOrderSchema = z.object({
  order: z.object({
    id: z.string(),
    display_id: z.number(),
    status: z.string(),
    total: z.number(),
    currency_code: z.literal("USD"),
    subtotal: z.number(),
    shipping_total: z.number(),
    tax_total: z.number(),
    email: z.string().nullable(),
    created_at: z.string().nullable(),
    line_items: z.array(
      z.object({
        id: z.string(),
        title: z.string(),
        variant_title: z.string().nullable(),
        thumbnail: z.string().nullable(),
        quantity: z.number(),
        unit_price: z.number(),
        total: z.number(),
        product_handle: z.string().nullable(),
      }),
    ),
    shipping_address: z
      .object({
        first_name: z.string(),
        last_name: z.string(),
        phone: z.string(),
        address_1: z.string(),
        address_2: z.string(),
        city: z.string(),
        province: z.string(),
        country_code: z.string(),
        postal_code: z.string(),
      })
      .nullable(),
    shipping_methods: z.array(
      z.object({
        id: z.string(),
        shipping_option_id: z.string().nullable(),
        name: z.string(),
        amount: z.number(),
      }),
    ),
    payment_status: z.string().nullable(),
  }),
});

let paypalScriptPromise: Promise<void> | null = null;

function loadPaypalSdk(clientId: string) {
  if (window.paypal) {
    return Promise.resolve();
  }

  if (paypalScriptPromise) {
    return paypalScriptPromise;
  }

  paypalScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const params = new URLSearchParams({
      "client-id": clientId,
      currency: "USD",
      intent: "capture",
      components: "buttons",
    });

    script.src = `https://www.paypal.com/sdk/js?${params.toString()}`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      paypalScriptPromise = null;
      reject(new Error("Could not load PayPal Checkout."));
    };
    document.head.appendChild(script);
  });

  return paypalScriptPromise;
}

async function parseJsonResponse<Response>(
  response: globalThis.Response,
  schema: z.ZodType<Response>,
  fallback: string,
) {
  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      body && typeof body === "object" && "message" in body
        ? String(body.message)
        : fallback;

    throw new Error(message);
  }

  return schema.parse(body);
}

export function PaypalCheckoutButtons({
  disabled,
  onStart,
  onSuccess,
  onError,
}: PaypalCheckoutButtonsProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const buttonsRef = useRef<PaypalButtonsInstance | null>(null);
  const [clientId, setClientId] = useState<string | null>(null);
  const [status, setStatus] = useState<
    "loading" | "ready" | "disabled" | "error"
  >("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let isActive = true;

    fetch("/api/payments/paypal/config", {
      cache: "no-store",
    })
      .then((response) =>
        parseJsonResponse(
          response,
          paypalConfigSchema,
          "Could not load PayPal config.",
        ),
      )
      .then((config) => {
        if (!isActive) {
          return;
        }

        if (!config.enabled || !config.clientId) {
          setStatus("disabled");
          setMessage("PayPal is not configured for this storefront.");
          return;
        }

        setClientId(config.clientId);
      })
      .catch((error: unknown) => {
        if (isActive) {
          setStatus("error");
          setMessage(getErrorMessage(error, "PayPal is unavailable."));
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    if (!clientId || !containerRef.current) {
      return;
    }

    let isActive = true;
    const container = containerRef.current;

    setStatus("loading");
    loadPaypalSdk(clientId)
      .then(() => {
        if (!isActive || !window.paypal) {
          return;
        }

        container.innerHTML = "";
        buttonsRef.current = window.paypal.Buttons({
          style: {
            layout: "vertical",
            color: "black",
            shape: "rect",
            label: "paypal",
          },
          createOrder: async (_data, actions) => {
            if (disabled) {
              return actions.reject();
            }

            onStart();

            const response = await fetch(
              "/api/payments/paypal/create-order",
              {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: "{}",
              },
            );
            const paypalOrder = await parseJsonResponse(
              response,
              paypalCreateOrderSchema,
              "Could not create PayPal order.",
            );

            return paypalOrder.order_id;
          },
          onApprove: async (data) => {
            if (!data.orderID) {
              throw new Error("PayPal did not return an order ID.");
            }

            const response = await fetch(
              "/api/payments/paypal/capture-order",
              {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ order_id: data.orderID }),
              },
            );
            const completed = await parseJsonResponse(
              response,
              paypalCaptureOrderSchema,
              "Could not capture PayPal order.",
            );

            onSuccess(completed.order);
          },
          onCancel: () => {
            onError("PayPal checkout was cancelled.");
          },
          onError: (error) => {
            onError(
              getErrorMessage(error, "PayPal checkout failed."),
            );
          },
        });

        void buttonsRef.current.render(container).then(() => {
          if (isActive) {
            setStatus("ready");
            setMessage("");
          }
        });
      })
      .catch((error: unknown) => {
        if (isActive) {
          setStatus("error");
          setMessage(getErrorMessage(error, "PayPal is unavailable."));
        }
      });

    return () => {
      isActive = false;
      void buttonsRef.current?.close?.();
      buttonsRef.current = null;
    };
  }, [clientId, disabled, onError, onStart, onSuccess]);

  return (
    <div className="grid gap-3">
      <div
        ref={containerRef}
        aria-disabled={disabled || status !== "ready"}
        className="min-h-12"
      />
      {status === "loading" ? (
        <Body className="text-sm" aria-live="polite">
          Loading PayPal.
        </Body>
      ) : message ? (
        <Body
          className={status === "disabled" ? "text-sm" : "text-sm text-error"}
          role={status === "error" ? "alert" : "status"}
        >
          {message}
        </Body>
      ) : null}
    </div>
  );
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}
