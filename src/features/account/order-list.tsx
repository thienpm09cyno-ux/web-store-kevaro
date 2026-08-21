import Link from "next/link";

import { Badge, Body, Title } from "@/components/ui";
import { formatProductPrice } from "@/lib/commerce/mappers";
import type { CommerceOrder } from "@/lib/commerce/types";

function formatOrderDate(value: string | null) {
  if (!value) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

function formatStatus(status: string) {
  return status.replaceAll("_", " ");
}

export function OrderList({ orders }: { orders: CommerceOrder[] }) {
  if (orders.length === 0) {
    return (
      <div className="border-y border-border py-10">
        <Title as="h2">No orders yet.</Title>
        <Body className="mt-3 text-base">
          Orders placed while signed in will appear here.
        </Body>
        <Link
          href="/shop"
          className="mt-5 inline-flex text-sm font-medium underline decoration-border underline-offset-4"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <ul className="grid gap-4" role="list">
      {orders.map((order) => (
        <li key={order.id}>
          <Link
            href={`/account/orders/${encodeURIComponent(order.id)}`}
            className="grid gap-4 rounded-md border border-border p-5 transition-colors duration-standard hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:grid-cols-[1fr_auto] sm:items-center"
          >
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-medium text-foreground">
                  Order #{order.display_id}
                </h2>
                <Badge variant="muted">{formatStatus(order.status)}</Badge>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {formatOrderDate(order.created_at)}
              </p>
            </div>
            <p className="text-sm font-medium text-foreground">
              {formatProductPrice(order.total, order.currency_code)}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
