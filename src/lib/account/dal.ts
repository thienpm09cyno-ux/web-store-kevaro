import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";

import { accountService } from "@/lib/account/service";
import { getCustomerToken } from "@/lib/account/session";
import { MedusaStoreError } from "@/lib/commerce/medusa-client";

export const getCustomerSession = cache(async () => {
  const token = await getCustomerToken();

  if (!token) {
    return null;
  }

  try {
    const customer = await accountService.retrieve(token);

    return { token, customer };
  } catch (error) {
    if (
      error instanceof MedusaStoreError &&
      [401, 403, 404].includes(error.status ?? 0)
    ) {
      return null;
    }

    throw error;
  }
});

export async function requireCustomerSession() {
  const session = await getCustomerSession();

  if (!session) {
    redirect("/login?next=/account");
  }

  return session;
}
