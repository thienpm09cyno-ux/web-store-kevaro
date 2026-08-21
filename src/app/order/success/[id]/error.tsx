"use client";

import Link from "next/link";

import { Container, Section } from "@/components/layout";
import {
  Badge,
  Body,
  Button,
  Title,
  buttonClassNames,
} from "@/components/ui";

export default function OrderSuccessError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Section spacing="compact" className="pt-12 sm:pt-16">
      <Container>
        <div
          role="alert"
          className="mx-auto max-w-2xl border-y border-border py-12 text-center"
        >
          <Badge variant="muted">Order unavailable</Badge>
          <Title as="h1" className="mt-5">
            We could not load your confirmation.
          </Title>
          <Body className="mt-4 text-base leading-7">
            Your order may still have been created. Retry before placing
            another order.
          </Body>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button type="button" onClick={reset}>
              Retry
            </Button>
            <Link
              href="/shop"
              className={buttonClassNames({ variant: "outline" })}
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </Container>
    </Section>
  );
}
