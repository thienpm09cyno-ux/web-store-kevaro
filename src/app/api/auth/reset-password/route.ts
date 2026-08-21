import {
  accountApiError,
  assertSameOrigin,
} from "@/lib/account/api-error";
import { resetPasswordSchema } from "@/lib/account/schemas";
import { accountService } from "@/lib/account/service";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const input = resetPasswordSchema.parse(await request.json());

    await accountService.resetPassword(input.token, input.password);

    return Response.json({ success: true });
  } catch (error) {
    return accountApiError(error);
  }
}
