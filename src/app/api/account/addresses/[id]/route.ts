import {
  accountApiError,
  assertSameOrigin,
} from "@/lib/account/api-error";
import { addressSchema } from "@/lib/account/schemas";
import { accountService } from "@/lib/account/service";
import { requireCustomerToken } from "@/lib/account/session";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(
  request: Request,
  context: RouteContext,
) {
  try {
    assertSameOrigin(request);
    const token = await requireCustomerToken();
    const input = addressSchema.parse(await request.json());
    const { id } = await context.params;
    const customer = await accountService.updateAddress(
      token,
      id,
      input,
    );

    return Response.json({ customer });
  } catch (error) {
    return accountApiError(error);
  }
}

export async function DELETE(
  request: Request,
  context: RouteContext,
) {
  try {
    assertSameOrigin(request);
    const token = await requireCustomerToken();
    const { id } = await context.params;
    const customer = await accountService.deleteAddress(token, id);

    return Response.json({ customer });
  } catch (error) {
    return accountApiError(error);
  }
}
