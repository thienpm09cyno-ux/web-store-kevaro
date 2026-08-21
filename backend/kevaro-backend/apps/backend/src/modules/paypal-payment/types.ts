import type { BigNumberInput } from "@medusajs/framework/types"

export type PaypalEnvironment = "sandbox" | "live"

export type PaypalProviderOptions = {
  clientId: string
  clientSecret: string
  environment?: PaypalEnvironment
  webhookId?: string
}

export type PaypalAmount = {
  currency_code: string
  value: string
}

export type PaypalOrderData = {
  id: string
  status: string
  amount: PaypalAmount
  expected_amount: string
  expected_currency: string
  session_id?: string
  capture_id?: string
  capture_status?: string
  payer_id?: string
  update_time?: string
  create_time?: string
}

export type PaypalStoredData = Partial<PaypalOrderData> & {
  id?: string
}

export type PaypalCreateOrderInput = {
  amount: BigNumberInput
  currencyCode: string
  idempotencyKey?: string
  sessionId?: string
}

export type PaypalRefundInput = {
  captureId: string
  amount: BigNumberInput
  currencyCode: string
  idempotencyKey?: string
}
