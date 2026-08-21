import Image from "next/image";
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
    month: "long",
    day: "numeric",
  }).format(new Date(value));
}

export function OrderDetail({ order }: { order: CommerceOrder }) {
  const address = order.shipping_address;

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <Title as="h2">Order #{order.display_id}</Title>
          <Badge variant="muted">
            {order.status.replaceAll("_", " ")}
          </Badge>
        </div>
        <Body className="mt-3 text-sm">
          Placed {formatOrderDate(order.created_at)}
        </Body>
        <ul className="mt-8 grid gap-5 border-y border-border py-6" role="list">
          {order.line_items.map((item) => (
            <li
              key={item.id}
              className="grid grid-cols-[4.5rem_minmax(0,1fr)_auto] gap-4"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-md border border-border bg-surface-muted">
                {item.thumbnail ? (
                  <Image
                    src={item.thumbnail}
                    alt=""
                    fill
                    sizes="72px"
                    className="object-cover"
                  />
                ) : null}
              </div>
              <div className="min-w-0">
                {item.product_handle ? (
                  <Link
                    href={`/shop/${item.product_handle}`}
                    className="text-sm font-medium text-foreground hover:underline"
                  >
                    {item.title}
                  </Link>
                ) : (
                  <p className="text-sm font-medium text-foreground">
                    {item.title}
                  </p>
                )}
                {item.variant_title ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.variant_title}
                  </p>
                ) : null}
                <p className="mt-1 text-xs text-muted-foreground">
                  Qty {item.quantity}
                </p>
              </div>
              <p className="text-sm font-medium text-foreground">
                {formatProductPrice(item.total, order.currency_code)}
              </p>
            </li>
          ))}
        </ul>
      </div>

      <aside className="h-fit border-y border-border py-6">
        <Title as="h2">Summary</Title>
        <dl className="mt-5 grid gap-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd>{formatProductPrice(order.subtotal, order.currency_code)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Shipping</dt>
            <dd>
              {formatProductPrice(order.shipping_total, order.currency_code)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Tax</dt>
            <dd>{formatProductPrice(order.tax_total, order.currency_code)}</dd>
          </div>
          <div className="mt-2 flex justify-between gap-4 border-t border-border pt-4 font-semibold">
            <dt>Total</dt>
            <dd>{formatProductPrice(order.total, order.currency_code)}</dd>
          </div>
        </dl>
        <div className="mt-8 border-t border-border pt-6">
          <h3 className="text-sm font-medium text-foreground">Payment</h3>
          <p className="mt-2 text-sm capitalize text-muted-foreground">
            {order.payment_status ?? "Pending"}
          </p>
        </div>
        <div className="mt-6 border-t border-border pt-6">
          <h3 className="text-sm font-medium text-foreground">Shipping</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {order.shipping_methods[0]?.name ?? "Shipping method unavailable"}
          </p>
        </div>
        {address ? (
          <div className="mt-6 border-t border-border pt-6">
            <h3 className="text-sm font-medium text-foreground">
              Delivery address
            </h3>
            <address className="mt-2 not-italic text-sm leading-6 text-muted-foreground">
              {address.first_name} {address.last_name}
              <br />
              {address.address_1}
              {address.address_2 ? `, ${address.address_2}` : ""}
              <br />
              {address.city}, {address.province} {address.postal_code}
              <br />
              {address.country_code.toUpperCase()}
            </address>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
