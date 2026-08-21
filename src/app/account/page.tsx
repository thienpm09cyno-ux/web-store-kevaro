import Link from "next/link";

import { Body, Title } from "@/components/ui";
import { requireCustomerSession } from "@/lib/account/dal";
import { ordersService } from "@/lib/commerce/orders";

export default async function AccountPage() {
  const { token, customer } = await requireCustomerSession();
  const { count: orderCount } =
    await ordersService.listForCustomer(token);

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <section className="border-y border-border py-6">
        <Title as="h2">Profile</Title>
        <Body className="mt-4 text-base">
          {customer.first_name} {customer.last_name}
          <br />
          {customer.email}
        </Body>
        <Link
          href="/account/profile"
          className="mt-5 inline-flex text-sm font-medium underline decoration-border underline-offset-4"
        >
          Edit Profile
        </Link>
      </section>
      <section className="border-y border-border py-6">
        <Title as="h2">Addresses</Title>
        <Body className="mt-4 text-base">
          {customer.addresses.length} saved{" "}
          {customer.addresses.length === 1 ? "address" : "addresses"}
        </Body>
        <Link
          href="/account/addresses"
          className="mt-5 inline-flex text-sm font-medium underline decoration-border underline-offset-4"
        >
          Manage Addresses
        </Link>
      </section>
      <section className="border-y border-border py-6 lg:col-span-2">
        <Title as="h2">Orders</Title>
        <Body className="mt-4 text-base">
          {orderCount} {orderCount === 1 ? "order" : "orders"}
        </Body>
        <Link
          href="/account/orders"
          className="mt-5 inline-flex text-sm font-medium underline decoration-border underline-offset-4"
        >
          View Orders
        </Link>
      </section>
    </div>
  );
}
