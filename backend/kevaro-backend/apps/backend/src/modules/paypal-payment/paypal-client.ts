import { BigNumber, MathBN, MedusaError } from "@medusajs/framework/utils"

import {
  paypalAccessTokenSchema,
  paypalOrderSchema,
  paypalRefundSchema,
  paypalWebhookEventSchema,
  paypalWebhookVerificationSchema,
  type PaypalOrderResponse,
  type PaypalRefundResponse,
  type PaypalWebhookEvent,
} from "./schemas"
import type {
  PaypalCreateOrderInput,
  PaypalProviderOptions,
  PaypalRefundInput,
} from "./types"

const DEFAULT_TIMEOUT_MS = 12000

type PaypalRequestOptions = {
  method: "GET" | "POST" | "PATCH"
  path: string
  body?: unknown
  idempotencyKey?: string
}

type CachedToken = {
  accessToken: string
  expiresAt: number
}

function getCurrencyPrecision(currencyCode: string) {
  try {
    const formatted = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currencyCode,
    }).format(0.11)

    return formatted.includes(".") ? formatted.split(".")[1].length : 0
  } catch {
    return 2
  }
}

export function formatPaypalAmount(
  amount: Parameters<typeof MathBN.convert>[0],
  currencyCode: string
) {
  const precision = getCurrencyPrecision(currencyCode)
  const numeric = new BigNumber(MathBN.convert(amount)).numeric

  return numeric.toFixed(precision)
}

function assertSuccessAmount(
  order: PaypalOrderResponse,
  expectedAmount: string,
  expectedCurrency: string
) {
  const unit = order.purchase_units[0]
  const amount = unit.amount

  if (amount.currency_code.toUpperCase() !== expectedCurrency.toUpperCase()) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `PayPal currency mismatch. Expected ${expectedCurrency}, received ${amount.currency_code}.`
    )
  }

  if (amount.value !== expectedAmount) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `PayPal amount mismatch. Expected ${expectedAmount}, received ${amount.value}.`
    )
  }
}

export function getPaypalCapture(order: PaypalOrderResponse) {
  return order.purchase_units[0].payments?.captures?.[0] ?? null
}

export class PaypalClient {
  private readonly baseUrl: string
  private token: CachedToken | null = null

  constructor(private readonly options: PaypalProviderOptions) {
    this.baseUrl =
      options.environment === "live"
        ? "https://api-m.paypal.com"
        : "https://api-m.sandbox.paypal.com"
  }

  async createOrder(input: PaypalCreateOrderInput) {
    const amount = formatPaypalAmount(input.amount, input.currencyCode)
    const order = await this.request({
      method: "POST",
      path: "/v2/checkout/orders",
      idempotencyKey: input.idempotencyKey,
      body: {
        intent: "CAPTURE",
        purchase_units: [
          {
            reference_id: "kevaro-cart",
            custom_id: input.sessionId,
            amount: {
              currency_code: input.currencyCode.toUpperCase(),
              value: amount,
            },
          },
        ],
        payment_source: {
          paypal: {
            experience_context: {
              brand_name: "KEVARO",
              shipping_preference: "NO_SHIPPING",
              user_action: "PAY_NOW",
            },
          },
        },
      },
    })

    const parsed = paypalOrderSchema.parse(order)
    assertSuccessAmount(parsed, amount, input.currencyCode)

    return parsed
  }

  async retrieveOrder(orderId: string) {
    const response = await this.request({
      method: "GET",
      path: `/v2/checkout/orders/${encodeURIComponent(orderId)}`,
    })

    return paypalOrderSchema.parse(response)
  }

  async captureOrder(orderId: string, idempotencyKey?: string) {
    const response = await this.request({
      method: "POST",
      path: `/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`,
      idempotencyKey,
      body: {},
    })

    return paypalOrderSchema.parse(response)
  }

  async refundCapture(input: PaypalRefundInput): Promise<PaypalRefundResponse> {
    const response = await this.request({
      method: "POST",
      path: `/v2/payments/captures/${encodeURIComponent(
        input.captureId
      )}/refund`,
      idempotencyKey: input.idempotencyKey,
      body: {
        amount: {
          currency_code: input.currencyCode.toUpperCase(),
          value: formatPaypalAmount(input.amount, input.currencyCode),
        },
      },
    })

    return paypalRefundSchema.parse(response)
  }

  async verifyWebhook(input: {
    body: unknown
    rawBody: string | Buffer
    headers: Record<string, string | string[] | undefined>
  }) {
    if (!this.options.webhookId) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "PayPal webhook ID is not configured."
      )
    }

    const event = paypalWebhookEventSchema.parse(input.body)
    const header = (name: string) => {
      const value = input.headers[name.toLowerCase()] ?? input.headers[name]
      return Array.isArray(value) ? value[0] : value
    }

    const response = await this.request({
      method: "POST",
      path: "/v1/notifications/verify-webhook-signature",
      body: {
        auth_algo: header("paypal-auth-algo"),
        cert_url: header("paypal-cert-url"),
        transmission_id: header("paypal-transmission-id"),
        transmission_sig: header("paypal-transmission-sig"),
        transmission_time: header("paypal-transmission-time"),
        webhook_id: this.options.webhookId,
        webhook_event: event,
      },
    })
    const verified = paypalWebhookVerificationSchema.parse(response)

    if (verified.verification_status !== "SUCCESS") {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "PayPal webhook signature verification failed."
      )
    }

    return event
  }

  assertOrderAmount(
    order: PaypalOrderResponse,
    expectedAmount: string,
    expectedCurrency: string
  ) {
    assertSuccessAmount(order, expectedAmount, expectedCurrency)
  }

  private async request(options: PaypalRequestOptions) {
    const accessToken = await this.getAccessToken()
    const response = await fetch(`${this.baseUrl}${options.path}`, {
      method: options.method,
      headers: {
        accept: "application/json",
        authorization: `Bearer ${accessToken}`,
        "content-type": "application/json",
        ...(options.idempotencyKey
          ? { "paypal-request-id": options.idempotencyKey }
          : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS),
    })

    const body = await this.parseJson(response)

    if (!response.ok) {
      const message =
        body && typeof body === "object" && "message" in body
          ? String(body.message)
          : `PayPal API request failed with status ${response.status}.`

      throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, message)
    }

    return body
  }

  private async getAccessToken() {
    if (this.token && this.token.expiresAt > Date.now()) {
      return this.token.accessToken
    }

    const credentials = Buffer.from(
      `${this.options.clientId}:${this.options.clientSecret}`
    ).toString("base64")
    const response = await fetch(`${this.baseUrl}/v1/oauth2/token`, {
      method: "POST",
      headers: {
        accept: "application/json",
        authorization: `Basic ${credentials}`,
        "content-type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ grant_type: "client_credentials" }),
      signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS),
    })
    const body = await this.parseJson(response)

    if (!response.ok) {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `PayPal OAuth failed with status ${response.status}.`
      )
    }

    const token = paypalAccessTokenSchema.parse(body)
    this.token = {
      accessToken: token.access_token,
      expiresAt: Date.now() + Math.max(token.expires_in - 60, 60) * 1000,
    }

    return this.token.accessToken
  }

  private async parseJson(response: Response) {
    try {
      return await response.json()
    } catch {
      return null
    }
  }
}

export function getWebhookSessionId(event: PaypalWebhookEvent) {
  const resource = event.resource
  const customId = resource?.custom_id
  const supplementaryData = resource?.supplementary_data

  if (typeof customId === "string") {
    return customId
  }

  if (
    supplementaryData &&
    typeof supplementaryData === "object" &&
    "related_ids" in supplementaryData
  ) {
    const relatedIds = supplementaryData.related_ids

    if (
      relatedIds &&
      typeof relatedIds === "object" &&
      "custom_id" in relatedIds &&
      typeof relatedIds.custom_id === "string"
    ) {
      return relatedIds.custom_id
    }
  }

  return null
}
