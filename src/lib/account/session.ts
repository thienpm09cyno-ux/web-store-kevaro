import "server-only";

import { cookies } from "next/headers";

import { MedusaStoreError } from "@/lib/commerce/medusa-client";

const CUSTOMER_TOKEN_COOKIE = "kevaro_customer_token";
const CUSTOMER_SESSION_MAX_AGE = 60 * 60 * 24 * 7;

export async function getCustomerToken() {
  return (await cookies()).get(CUSTOMER_TOKEN_COOKIE)?.value ?? null;
}

export async function requireCustomerToken() {
  const token = await getCustomerToken();

  if (!token) {
    throw new MedusaStoreError("Customer session is required.", {
      status: 401,
      type: "unauthorized",
    });
  }

  return token;
}

export async function setCustomerToken(token: string) {
  (await cookies()).set(CUSTOMER_TOKEN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: CUSTOMER_SESSION_MAX_AGE,
    priority: "high",
  });
}

export async function clearCustomerToken() {
  (await cookies()).delete(CUSTOMER_TOKEN_COOKIE);
}
