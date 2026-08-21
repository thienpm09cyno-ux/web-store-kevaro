import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const PAYPAL_WEBHOOK_HEADERS = [
  "paypal-auth-algo",
  "paypal-cert-url",
  "paypal-transmission-id",
  "paypal-transmission-sig",
  "paypal-transmission-time",
];

export async function POST(request: NextRequest) {
  const baseUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL;

  if (!baseUrl) {
    return NextResponse.json(
      { message: "Medusa backend URL is not configured." },
      { status: 500 },
    );
  }

  const body = await request.text();
  const headers = new Headers({
    "content-type": request.headers.get("content-type") ?? "application/json",
  });

  for (const name of PAYPAL_WEBHOOK_HEADERS) {
    const value = request.headers.get(name);

    if (value) {
      headers.set(name, value);
    }
  }

  const response = await fetch(
    new URL("/hooks/payment/paypal_paypal", baseUrl),
    {
      method: "POST",
      headers,
      body,
      cache: "no-store",
    },
  );

  return new NextResponse(await response.text(), {
    status: response.status,
    headers: {
      "cache-control": "no-store",
      "content-type":
        response.headers.get("content-type") ?? "text/plain",
    },
  });
}
