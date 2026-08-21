import { z } from "zod";

import { MedusaStoreError } from "@/lib/commerce/medusa-client";

export function accountApiError(error: unknown) {
  if (error instanceof z.ZodError) {
    return Response.json(
      {
        message:
          error.issues[0]?.message ?? "Check the submitted information.",
      },
      { status: 400 },
    );
  }

  if (error instanceof MedusaStoreError) {
    return Response.json(
      { message: error.message, type: error.type },
      { status: error.status ?? 500 },
    );
  }

  return Response.json(
    { message: "The request could not be completed." },
    { status: 500 },
  );
}

export function assertSameOrigin(request: Request) {
  const origin = request.headers.get("origin");

  if (origin && origin !== new URL(request.url).origin) {
    throw new MedusaStoreError("Invalid request origin.", {
      status: 403,
      type: "forbidden",
    });
  }
}
