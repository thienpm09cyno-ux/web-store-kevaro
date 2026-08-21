import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { OrderDetail } from "@/features/account/order-detail";
import { requireCustomerSession } from "@/lib/account/dal";
import { ordersService } from "@/lib/commerce/orders";

export const metadata: Metadata = {
  title: "Order Details",
};

export default async function OrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { token } = await requireCustomerSession();
  const order = await ordersService.retrieveForCustomer(token, id);

  if (!order) {
    notFound();
  }

  return <OrderDetail order={order} />;
}
