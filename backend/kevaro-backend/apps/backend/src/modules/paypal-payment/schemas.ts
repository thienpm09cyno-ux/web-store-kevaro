import { z } from "@medusajs/framework/zod"

export const paypalLinkSchema = z
  .object({
    href: z.string(),
    rel: z.string(),
    method: z.string().optional(),
  })
  .passthrough()

export const paypalPurchaseUnitSchema = z
  .object({
    reference_id: z.string().optional(),
    custom_id: z.string().optional(),
    amount: z
      .object({
        currency_code: z.string(),
        value: z.string(),
      })
      .passthrough(),
    payments: z
      .object({
        captures: z
          .array(
            z
              .object({
                id: z.string(),
                status: z.string(),
                amount: z
                  .object({
                    currency_code: z.string(),
                    value: z.string(),
                  })
                  .passthrough(),
                final_capture: z.boolean().optional(),
              })
              .passthrough()
          )
          .optional(),
      })
      .passthrough()
      .optional(),
  })
  .passthrough()

export const paypalOrderSchema = z
  .object({
    id: z.string(),
    status: z.string(),
    intent: z.string().optional(),
    create_time: z.string().optional(),
    update_time: z.string().optional(),
    payer: z
      .object({
        payer_id: z.string().optional(),
      })
      .passthrough()
      .optional(),
    purchase_units: z.array(paypalPurchaseUnitSchema).min(1),
    links: z.array(paypalLinkSchema).optional(),
  })
  .passthrough()

export const paypalAccessTokenSchema = z
  .object({
    access_token: z.string(),
    token_type: z.string(),
    expires_in: z.number(),
  })
  .passthrough()

export const paypalRefundSchema = z
  .object({
    id: z.string(),
    status: z.string(),
    amount: z
      .object({
        currency_code: z.string(),
        value: z.string(),
      })
      .passthrough()
      .optional(),
  })
  .passthrough()

export const paypalWebhookVerificationSchema = z
  .object({
    verification_status: z.string(),
  })
  .passthrough()

export const paypalWebhookEventSchema = z
  .object({
    id: z.string(),
    event_type: z.string(),
    resource: z.record(z.string(), z.unknown()).optional(),
  })
  .passthrough()

export type PaypalOrderResponse = z.infer<typeof paypalOrderSchema>
export type PaypalRefundResponse = z.infer<typeof paypalRefundSchema>
export type PaypalWebhookEvent = z.infer<typeof paypalWebhookEventSchema>
