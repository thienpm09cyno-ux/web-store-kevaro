import type {
  AuthorizePaymentInput,
  AuthorizePaymentOutput,
  CancelPaymentInput,
  CancelPaymentOutput,
  CapturePaymentInput,
  CapturePaymentOutput,
  DeletePaymentInput,
  DeletePaymentOutput,
  GetPaymentStatusInput,
  GetPaymentStatusOutput,
  InitiatePaymentInput,
  InitiatePaymentOutput,
  RefundPaymentInput,
  RefundPaymentOutput,
  RetrievePaymentInput,
  RetrievePaymentOutput,
  UpdatePaymentInput,
  UpdatePaymentOutput,
  WebhookActionResult,
} from "@medusajs/framework/types"
import {
  AbstractPaymentProvider,
  BigNumber,
  MedusaError,
  PaymentActions,
  PaymentSessionStatus,
} from "@medusajs/framework/utils"

import {
  formatPaypalAmount,
  getPaypalCapture,
  getWebhookSessionId,
  PaypalClient,
} from "./paypal-client"
import type {
  PaypalOrderData,
  PaypalProviderOptions,
  PaypalStoredData,
} from "./types"

class PaypalPaymentProviderService extends AbstractPaymentProvider<PaypalProviderOptions> {
  static identifier = "paypal"

  protected readonly client: PaypalClient

  static validateOptions(options: Record<string, unknown>) {
    if (typeof options.clientId !== "string" || !options.clientId) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "PayPal client ID is required."
      )
    }

    if (typeof options.clientSecret !== "string" || !options.clientSecret) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "PayPal client secret is required."
      )
    }
  }

  constructor(container: Record<string, unknown>, options: PaypalProviderOptions) {
    super(container, options)

    this.client = new PaypalClient(options)
  }

  async initiatePayment(
    input: InitiatePaymentInput
  ): Promise<InitiatePaymentOutput> {
    const sessionId = getString(input.data, "session_id")
    const order = await this.client.createOrder({
      amount: input.amount,
      currencyCode: input.currency_code,
      idempotencyKey: input.context?.idempotency_key,
      sessionId,
    })
    const orderData = this.toOrderData(order, input.amount, input.currency_code)

    return {
      id: order.id,
      status: PaymentSessionStatus.PENDING,
      data: orderData,
    }
  }

  async updatePayment(input: UpdatePaymentInput): Promise<UpdatePaymentOutput> {
    const data = this.getStoredData(input.data)
    const expectedAmount = formatPaypalAmount(input.amount, input.currency_code)
    const expectedCurrency = input.currency_code.toUpperCase()

    if (
      data.expected_amount === expectedAmount &&
      data.expected_currency?.toUpperCase() === expectedCurrency
    ) {
      return {
        status: this.mapOrderStatus(data.status),
        data,
      }
    }

    if (data.capture_id) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Cannot update a PayPal payment after it has been captured."
      )
    }

    const order = await this.client.createOrder({
      amount: input.amount,
      currencyCode: input.currency_code,
      idempotencyKey: input.context?.idempotency_key,
      sessionId: getString(input.data, "session_id"),
    })

    return {
      status: PaymentSessionStatus.PENDING,
      data: this.toOrderData(order, input.amount, input.currency_code),
    }
  }

  async deletePayment(input: DeletePaymentInput): Promise<DeletePaymentOutput> {
    return {
      data: {
        ...this.getStoredData(input.data),
        status: "CANCELED",
      },
    }
  }

  async authorizePayment(
    input: AuthorizePaymentInput
  ): Promise<AuthorizePaymentOutput> {
    const data = this.getStoredData(input.data)
    const orderId = this.getOrderId(data)
    const retrieved = await this.client.retrieveOrder(orderId)
    const expectedAmount = this.getExpectedAmount(data)
    const expectedCurrency = this.getExpectedCurrency(data)

    this.client.assertOrderAmount(retrieved, expectedAmount, expectedCurrency)

    const completed =
      retrieved.status === "COMPLETED" && getPaypalCapture(retrieved)
        ? retrieved
        : await this.client.captureOrder(
            orderId,
            input.context?.idempotency_key
          )

    this.client.assertOrderAmount(completed, expectedAmount, expectedCurrency)

    const capture = getPaypalCapture(completed)

    if (!capture || capture.status !== "COMPLETED") {
      throw new MedusaError(
        MedusaError.Types.PAYMENT_AUTHORIZATION_ERROR,
        "PayPal capture did not complete."
      )
    }

    return {
      status: PaymentSessionStatus.CAPTURED,
      data: {
        ...data,
        ...this.toOrderData(completed, expectedAmount, expectedCurrency),
        capture_id: capture.id,
        capture_status: capture.status,
      },
    }
  }

  async capturePayment(input: CapturePaymentInput): Promise<CapturePaymentOutput> {
    const data = this.getStoredData(input.data)

    if (data.capture_id) {
      return { data }
    }

    const orderId = this.getOrderId(data)
    const completed = await this.client.captureOrder(
      orderId,
      input.context?.idempotency_key
    )
    const capture = getPaypalCapture(completed)

    if (!capture || capture.status !== "COMPLETED") {
      throw new MedusaError(
        MedusaError.Types.PAYMENT_AUTHORIZATION_ERROR,
        "PayPal capture did not complete."
      )
    }

    return {
      data: {
        ...data,
        ...this.toOrderData(
          completed,
          this.getExpectedAmount(data),
          this.getExpectedCurrency(data)
        ),
        capture_id: capture.id,
        capture_status: capture.status,
      },
    }
  }

  async refundPayment(input: RefundPaymentInput): Promise<RefundPaymentOutput> {
    const data = this.getStoredData(input.data)

    if (!data.capture_id) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Cannot refund PayPal payment without a capture ID."
      )
    }

    const refund = await this.client.refundCapture({
      captureId: data.capture_id,
      amount: input.amount,
      currencyCode: this.getExpectedCurrency(data),
      idempotencyKey: input.context?.idempotency_key,
    })

    return {
      data: {
        ...data,
        last_refund_id: refund.id,
        last_refund_status: refund.status,
      },
    }
  }

  async retrievePayment(
    input: RetrievePaymentInput
  ): Promise<RetrievePaymentOutput> {
    const data = this.getStoredData(input.data)
    const order = await this.client.retrieveOrder(this.getOrderId(data))

    return {
      data: {
        ...data,
        ...this.toOrderData(
          order,
          this.getExpectedAmount(data),
          this.getExpectedCurrency(data)
        ),
      },
    }
  }

  async cancelPayment(input: CancelPaymentInput): Promise<CancelPaymentOutput> {
    const data = this.getStoredData(input.data)

    if (data.capture_id) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        "Captured PayPal payments must be refunded instead of canceled."
      )
    }

    return {
      data: {
        ...data,
        status: "CANCELED",
      },
    }
  }

  async getPaymentStatus(
    input: GetPaymentStatusInput
  ): Promise<GetPaymentStatusOutput> {
    const data = this.getStoredData(input.data)
    const order = await this.client.retrieveOrder(this.getOrderId(data))

    return {
      status: this.mapOrderStatus(order.status),
      data: {
        ...data,
        ...this.toOrderData(
          order,
          this.getExpectedAmount(data),
          this.getExpectedCurrency(data)
        ),
      },
    }
  }

  async getWebhookActionAndData(
    payload: Parameters<
      AbstractPaymentProvider["getWebhookActionAndData"]
    >[0]
  ): Promise<WebhookActionResult> {
    const event = await this.client.verifyWebhook({
      body: payload.data,
      rawBody:
        typeof payload.rawData === "string" || Buffer.isBuffer(payload.rawData)
          ? payload.rawData
          : JSON.stringify(payload.rawData),
      headers: normalizeWebhookHeaders(payload.headers),
    })
    const sessionId = getWebhookSessionId(event)

    if (!sessionId) {
      return { action: PaymentActions.NOT_SUPPORTED }
    }

    const amount = getWebhookAmount(event.resource)

    switch (event.event_type) {
      case "CHECKOUT.ORDER.APPROVED":
        return {
          action: PaymentActions.AUTHORIZED,
          data: {
            session_id: sessionId,
            amount: new BigNumber(amount ?? 0),
          },
        }
      case "PAYMENT.CAPTURE.COMPLETED":
        return {
          action: PaymentActions.SUCCESSFUL,
          data: {
            session_id: sessionId,
            amount: new BigNumber(amount ?? 0),
          },
        }
      case "PAYMENT.CAPTURE.DENIED":
      case "PAYMENT.CAPTURE.DECLINED":
      case "PAYMENT.CAPTURE.REFUNDED":
        return {
          action: PaymentActions.FAILED,
          data: {
            session_id: sessionId,
            amount: new BigNumber(amount ?? 0),
          },
        }
      default:
        return { action: PaymentActions.NOT_SUPPORTED }
    }
  }

  private toOrderData(
    order: {
      id: string
      status: string
      create_time?: string
      update_time?: string
      payer?: { payer_id?: string }
      purchase_units: {
        custom_id?: string
        amount: { currency_code: string; value: string }
        payments?: { captures?: { id: string; status: string }[] }
      }[]
    },
    expectedAmount: Parameters<typeof formatPaypalAmount>[0] | string,
    expectedCurrency: string
  ): PaypalOrderData {
    const amount =
      typeof expectedAmount === "string"
        ? expectedAmount
        : formatPaypalAmount(expectedAmount, expectedCurrency)
    const unit = order.purchase_units[0]
    const capture = unit.payments?.captures?.[0]

    return {
      id: order.id,
      status: order.status,
      amount: unit.amount,
      expected_amount: amount,
      expected_currency: expectedCurrency.toUpperCase(),
      session_id: unit.custom_id,
      capture_id: capture?.id,
      capture_status: capture?.status,
      payer_id: order.payer?.payer_id,
      create_time: order.create_time,
      update_time: order.update_time,
    }
  }

  private getStoredData(data: Record<string, unknown> | undefined) {
    return (data ?? {}) as PaypalStoredData
  }

  private getOrderId(data: PaypalStoredData) {
    const orderId = data.id

    if (!orderId) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "PayPal order ID is missing from payment session data."
      )
    }

    return orderId
  }

  private getExpectedAmount(data: PaypalStoredData) {
    if (!data.expected_amount) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "PayPal expected amount is missing from payment session data."
      )
    }

    return data.expected_amount
  }

  private getExpectedCurrency(data: PaypalStoredData) {
    if (!data.expected_currency) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "PayPal expected currency is missing from payment session data."
      )
    }

    return data.expected_currency
  }

  private mapOrderStatus(status?: string) {
    switch (status) {
      case "APPROVED":
        return PaymentSessionStatus.AUTHORIZED
      case "COMPLETED":
        return PaymentSessionStatus.CAPTURED
      case "VOIDED":
      case "CANCELED":
        return PaymentSessionStatus.CANCELED
      default:
        return PaymentSessionStatus.PENDING
    }
  }
}

function getString(data: Record<string, unknown> | undefined, key: string) {
  const value = data?.[key]

  return typeof value === "string" ? value : undefined
}

function getWebhookAmount(resource: Record<string, unknown> | undefined) {
  const amount = resource?.amount

  if (
    amount &&
    typeof amount === "object" &&
    "value" in amount &&
    typeof amount.value === "string"
  ) {
    return Number.parseFloat(amount.value)
  }

  return null
}

function normalizeWebhookHeaders(headers: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(headers).flatMap(([key, value]) => {
      if (typeof value === "string" || Array.isArray(value)) {
        return [[key.toLowerCase(), value]]
      }

      return []
    })
  ) as Record<string, string | string[] | undefined>
}

export default PaypalPaymentProviderService
