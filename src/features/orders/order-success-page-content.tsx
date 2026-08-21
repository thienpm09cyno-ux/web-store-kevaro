import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  Mail,
  PackageCheck,
  UserRound,
} from "lucide-react";

import {
  Badge,
  Body,
  Title,
  buttonClassNames,
} from "@/components/ui";
import { formatProductPrice } from "@/lib/commerce/mappers";
import type { CommerceOrder } from "@/lib/commerce/types";

function formatOrderDate(value: string | null) {
  if (!value) {
    return "Date unavailable";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

function formatOrderStatus(value: string | null) {
  return value ? value.replaceAll("_", " ") : "Pending";
}

export function OrderSuccessPageContent({
  order,
}: {
  order: CommerceOrder;
}) {
  const address = order.shipping_address;
  const shippingMethod = order.shipping_methods[0]?.name;
  const itemCount = order.line_items.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  return (
    <div
      role="status"
      className="mx-auto max-w-5xl border-y border-border py-10 sm:py-12"
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="success">Order Created</Badge>
            <span className="text-sm text-muted-foreground">
              {formatOrderDate(order.created_at)}
            </span>
          </div>

          <Title as="h1" className="mt-5">
            Thank you for your order.
          </Title>
          <Body className="mt-4 max-w-2xl text-base leading-7">
            Order #{order.display_id} has been confirmed. We are
            preparing your KEVARO pieces and will keep you updated as
            the order moves forward.
          </Body>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <div className="border-y border-border py-4">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Order
              </p>
              <p className="mt-2 text-sm font-medium text-foreground">
                #{order.display_id}
              </p>
            </div>
            <div className="border-y border-border py-4">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Status
              </p>
              <p className="mt-2 text-sm font-medium capitalize text-foreground">
                {formatOrderStatus(order.status)}
              </p>
            </div>
            <div className="border-y border-border py-4">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Total
              </p>
              <p className="mt-2 text-sm font-medium text-foreground">
                {formatProductPrice(order.total, order.currency_code)}
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 border-y border-border py-6 sm:grid-cols-2">
            <div className="flex gap-3">
              <Mail
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-foreground"
              />
              <div>
                <h2 className="text-sm font-medium text-foreground">
                  Email notice
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {order.email
                    ? `A confirmation has been sent to ${order.email}.`
                    : "Order confirmation email is unavailable for this order."}
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <PackageCheck
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-foreground"
              />
              <div>
                <h2 className="text-sm font-medium text-foreground">
                  Next step
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  We will review inventory, prepare shipment, and share
                  updates through your order contact details.
                </p>
              </div>
            </div>
          </div>

          <section
            aria-labelledby="order-items-title"
            className="mt-10"
          >
            <div className="flex items-center justify-between gap-4">
              <Title id="order-items-title" as="h2">
                Order Summary
              </Title>
              <span className="text-sm text-muted-foreground">
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </span>
            </div>
            <ul
              className="mt-6 grid gap-5 border-y border-border py-6"
              role="list"
            >
              {order.line_items.map((item) => (
                <li
                  key={item.id}
                  className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-4 sm:grid-cols-[4.5rem_minmax(0,1fr)_auto]"
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-md border border-border bg-surface-muted">
                    {item.thumbnail ? (
                      <Image
                        src={item.thumbnail}
                        alt={item.title}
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
                        className="text-sm font-medium text-foreground transition-colors duration-standard hover:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        {item.title}
                      </Link>
                    ) : (
                      <p className="text-sm font-medium text-foreground">
                        {item.title}
                      </p>
                    )}
                    {item.variant_title ? (
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">
                        {item.variant_title}
                      </p>
                    ) : null}
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      Qty {item.quantity}
                    </p>
                    <p className="mt-2 text-sm font-medium text-foreground sm:hidden">
                      {formatProductPrice(
                        item.total,
                        order.currency_code,
                      )}
                    </p>
                  </div>
                  <p className="hidden text-sm font-medium text-foreground sm:block">
                    {formatProductPrice(item.total, order.currency_code)}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/shop" className={buttonClassNames({ size: "lg" })}>
              Continue Shopping
            </Link>
            <Link
              href="/account/orders"
              className={buttonClassNames({
                variant: "outline",
                size: "lg",
              })}
            >
              View Account Orders
            </Link>
          </div>
        </div>

        <aside
          aria-labelledby="order-total-title"
          className="h-fit border-y border-border py-6 lg:sticky lg:top-32"
        >
          <div className="flex items-center gap-3">
            <CheckCircle2
              aria-hidden="true"
              className="size-5 text-success"
            />
            <Title id="order-total-title" as="h2">
              Summary
            </Title>
          </div>

          <dl className="mt-6 grid gap-3 text-sm leading-6">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="font-medium text-foreground">
                {formatProductPrice(
                  order.subtotal,
                  order.currency_code,
                )}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Shipping</dt>
              <dd className="font-medium text-foreground">
                {formatProductPrice(
                  order.shipping_total,
                  order.currency_code,
                )}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Tax</dt>
              <dd className="font-medium text-foreground">
                {formatProductPrice(
                  order.tax_total,
                  order.currency_code,
                )}
              </dd>
            </div>
            <div className="mt-2 flex justify-between gap-4 border-t border-border pt-4">
              <dt className="text-base font-semibold text-foreground">
                Total
              </dt>
              <dd className="text-base font-semibold text-foreground">
                {formatProductPrice(order.total, order.currency_code)}
              </dd>
            </div>
          </dl>

          <div className="mt-8 grid gap-6 border-t border-border pt-6">
            <div>
              <h3 className="text-sm font-medium text-foreground">
                Payment
              </h3>
              <p className="mt-2 text-sm capitalize leading-6 text-muted-foreground">
                {formatOrderStatus(order.payment_status)}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-foreground">
                Shipping
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {shippingMethod ?? "Shipping method unavailable"}
              </p>
            </div>
            {address ? (
              <div>
                <h3 className="text-sm font-medium text-foreground">
                  Delivery address
                </h3>
                <address className="mt-2 not-italic text-sm leading-6 text-muted-foreground">
                  {address.first_name} {address.last_name}
                  <br />
                  {address.address_1}
                  {address.address_2
                    ? `, ${address.address_2}`
                    : ""}
                  <br />
                  {address.city}, {address.province}{" "}
                  {address.postal_code}
                  <br />
                  {address.country_code.toUpperCase()}
                </address>
              </div>
            ) : null}
          </div>

          <Link
            href="/account"
            className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-foreground underline decoration-border underline-offset-4 transition-colors duration-standard hover:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <UserRound aria-hidden="true" className="size-4" />
            Manage account
          </Link>
        </aside>
      </div>
    </div>
  );
}
