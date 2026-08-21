import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { getCustomerToken } from "@/lib/account/session";

type StoreMethod = "GET" | "POST" | "DELETE";

const CART_COOKIE_NAME = "kevaro_cart_id";
const CART_COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

const CATALOG_RESOURCES = new Set([
  "collections",
  "products",
  "regions",
  "shipping-options",
]);

function isAllowedStoreRequest(path: string[], method: StoreMethod) {
  if (path.length === 1 && CATALOG_RESOURCES.has(path[0])) {
    return method === "GET";
  }

  if (path[0] !== "carts") {
    return (
      path[0] === "payment-collections" &&
      ((path.length === 1 && method === "POST") ||
        (path.length === 3 &&
          path[2] === "payment-sessions" &&
          method === "POST"))
    );
  }

  if (path.length === 1) {
    return method === "POST";
  }

  if (path.length === 2) {
    return method === "GET" || method === "POST";
  }

  if (
    path.length === 3 &&
    (path[2] === "line-items" || path[2] === "shipping-methods")
  ) {
    return method === "POST";
  }

  if (path.length === 3 && path[2] === "complete") {
    return method === "POST";
  }

  return (
    path.length === 4 &&
    path[2] === "line-items" &&
    (method === "POST" || method === "DELETE")
  );
}

async function proxyStoreRequest(
  request: NextRequest,
  path: string[],
  method: StoreMethod,
) {
  if (!isAllowedStoreRequest(path, method)) {
    return Response.json(
      { message: "Store resource not found." },
      { status: 404 },
    );
  }

  const baseUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL;
  const publishableKey =
    process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY;

  if (!baseUrl || !publishableKey) {
    return Response.json(
      { message: "Storefront proxy is not configured." },
      { status: 500 },
    );
  }

  const url = new URL(`/store/${path.join("/")}`, baseUrl);
  url.search = request.nextUrl.search;
  const body =
    method === "POST" ? await request.text() : undefined;
  const customerToken = await getCustomerToken();

  let response: globalThis.Response;

  try {
    response = await fetch(url, {
      method,
      headers: {
        accept: "application/json",
        "x-publishable-api-key": publishableKey,
        ...(customerToken
          ? { authorization: `Bearer ${customerToken}` }
          : {}),
        ...(body ? { "content-type": "application/json" } : {}),
      },
      body,
      cache: "no-store",
    });
  } catch {
    return Response.json(
      { message: "Unable to reach the Medusa Store API." },
      { status: 502 },
    );
  }

  const responseText = await response.text();
  const proxyResponse = new NextResponse(responseText, {
    status: response.status,
    headers: {
      "cache-control": "no-store",
      "content-type":
        response.headers.get("content-type") ?? "application/json",
    },
  });

  if (response.ok && path[0] === "carts" && path[1]) {
    if (path[2] === "complete" && responseText.includes('"type":"order"')) {
      proxyResponse.cookies.delete(CART_COOKIE_NAME);
    } else {
      proxyResponse.cookies.set(CART_COOKIE_NAME, path[1], {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: CART_COOKIE_MAX_AGE,
      });
    }
  }

  return proxyResponse;
}

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;

  return proxyStoreRequest(request, path, "GET");
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;

  return proxyStoreRequest(request, path, "POST");
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;

  return proxyStoreRequest(request, path, "DELETE");
}
