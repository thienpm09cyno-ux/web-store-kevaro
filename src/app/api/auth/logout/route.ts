import {
  accountApiError,
  assertSameOrigin,
} from "@/lib/account/api-error";
import { clearCustomerToken } from "@/lib/account/session";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await clearCustomerToken();

    return Response.json({ success: true });
  } catch (error) {
    return accountApiError(error);
  }
}
