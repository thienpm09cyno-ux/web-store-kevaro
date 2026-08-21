import {
  accountApiError,
  assertSameOrigin,
} from "@/lib/account/api-error";
import { forgotPasswordSchema } from "@/lib/account/schemas";
import { accountService } from "@/lib/account/service";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const input = forgotPasswordSchema.parse(await request.json());

    await accountService.requestPasswordReset(input.email);

    return Response.json({ success: true });
  } catch (error) {
    return accountApiError(error);
  }
}
