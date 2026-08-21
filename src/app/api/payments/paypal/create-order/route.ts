import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { MedusaStoreError } from "@/lib/commerce/medusa-client";
import {
  createPaypalOrder,
  getCartIdFromRequest,
} from "@/lib/payments/medusa-server";
import {
  assertSameOrigin,
  paymentErrorResponse,
} from "@/lib/payments/route-helpers";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);

    const cartId = getCartIdFromRequest(request);

    if (!cartId) {
      throw new MedusaStoreError("No active cart found.", {
        status: 400,
      });
    }

    const order = await createPaypalOrder(cartId);

    return NextResponse.json(order, {
      headers: { "cache-control": "no-store" },
    });
  } catch (error) {
    return paymentErrorResponse(
      error,
      "Could not create PayPal order.",
    );
  }
}
