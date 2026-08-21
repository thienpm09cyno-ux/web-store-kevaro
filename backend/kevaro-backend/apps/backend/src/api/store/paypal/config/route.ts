import type {
  MedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

export async function GET(_req: MedusaRequest, res: MedusaResponse) {
  const clientId = process.env.PAYPAL_CLIENT_ID
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET
  const environment =
    process.env.PAYPAL_ENVIRONMENT === "live" ? "live" : "sandbox"

  res.json({
    enabled: Boolean(clientId && clientSecret),
    client_id: clientId ?? null,
    environment,
    provider_id: "pp_paypal_paypal",
  })
}
