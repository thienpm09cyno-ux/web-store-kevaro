import Link from "next/link";

import { Container, Section } from "@/components/layout";
import {
  Badge,
  Body,
  Title,
  buttonClassNames,
} from "@/components/ui";

export default function OrderSuccessNotFound() {
  return (
    <Section spacing="compact" className="pt-12 sm:pt-16">
      <Container>
        <div className="mx-auto max-w-2xl border-y border-border py-12 text-center">
          <Badge variant="muted">Order unavailable</Badge>
          <Title as="h1" className="mt-5">
            We could not find this order.
          </Title>
          <Body className="mt-4 text-base leading-7">
            Check the confirmation link or return to the shop.
          </Body>
          <Link
            href="/shop"
            className={buttonClassNames({ className: "mt-8" })}
          >
            Continue Shopping
          </Link>
        </div>
      </Container>
    </Section>
  );
}
