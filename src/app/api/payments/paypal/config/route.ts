import { NextResponse } from "next/server";

import { getPaypalConfig } from "@/lib/payments/medusa-server";

export const runtime = "nodejs";

export async function GET() {
  try {
    const config = await getPaypalConfig();

    return NextResponse.json(
      {
        enabled: config.enabled,
        clientId: config.client_id,
        environment: config.environment,
        providerId: config.provider_id,
      },
      { headers: { "cache-control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      {
        enabled: false,
        clientId: null,
        environment: "sandbox",
        providerId: "pp_paypal_paypal",
      },
      { headers: { "cache-control": "no-store" } },
    );
  }
}
