import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { MedusaStoreError } from "@/lib/commerce/medusa-client";

export function assertSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");

  if (!origin) {
    return;
  }

  if (origin !== request.nextUrl.origin) {
    throw new MedusaStoreError("Invalid payment request origin.", {
      status: 403,
    });
  }
}

export function paymentErrorResponse(error: unknown, fallback: string) {
  if (error instanceof MedusaStoreError) {
    return NextResponse.json(
      {
        message: error.message,
        status: error.status,
      },
      { status: error.status ?? 500 },
    );
  }

  return NextResponse.json({ message: fallback }, { status: 500 });
}
