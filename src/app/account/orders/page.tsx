import type { Metadata } from "next";

import { Title } from "@/components/ui";
import { OrderList } from "@/features/account/order-list";
import { requireCustomerSession } from "@/lib/account/dal";
import { ordersService } from "@/lib/commerce/orders";

export const metadata: Metadata = {
  title: "Orders",
};

export default async function OrdersPage() {
  const { token } = await requireCustomerSession();
  const { orders } = await ordersService.listForCustomer(token);

  return (
    <section>
      <Title as="h2">Order History</Title>
      <div className="mt-6">
        <OrderList orders={orders} />
      </div>
    </section>
  );
}
