import {
  accountApiError,
  assertSameOrigin,
} from "@/lib/account/api-error";
import { loginSchema } from "@/lib/account/schemas";
import { accountService } from "@/lib/account/service";
import { setCustomerToken } from "@/lib/account/session";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const input = loginSchema.parse(await request.json());
    const { token, customer } = await accountService.login(
      input.email,
      input.password,
    );

    await setCustomerToken(token);

    return Response.json({ customer });
  } catch (error) {
    return accountApiError(error);
  }
}
