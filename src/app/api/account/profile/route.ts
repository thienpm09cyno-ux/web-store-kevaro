import {
  accountApiError,
  assertSameOrigin,
} from "@/lib/account/api-error";
import { profileSchema } from "@/lib/account/schemas";
import { accountService } from "@/lib/account/service";
import { requireCustomerToken } from "@/lib/account/session";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const token = await requireCustomerToken();
    const input = profileSchema.parse(await request.json());
    const customer = await accountService.updateProfile(token, input);

    return Response.json({ customer });
  } catch (error) {
    return accountApiError(error);
  }
}
