import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";

import { MedusaStoreError } from "@/lib/commerce/medusa-client";
import {
  CART_COOKIE_NAME,
  completePaypalOrder,
  getCartIdFromRequest,
} from "@/lib/payments/medusa-server";
import {
  assertSameOrigin,
  paymentErrorResponse,
} from "@/lib/payments/route-helpers";

const captureOrderSchema = z.object({
  order_id: z.string().min(1),
});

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

    const body = captureOrderSchema.parse(await request.json());
    const order = await completePaypalOrder(cartId, body.order_id);
    const response = NextResponse.json(
      {
        order,
      },
      { headers: { "cache-control": "no-store" } },
    );

    response.cookies.delete(CART_COOKIE_NAME);

    return response;
  } catch (error) {
    return paymentErrorResponse(
      error,
      "Could not capture PayPal order.",
    );
  }
}
