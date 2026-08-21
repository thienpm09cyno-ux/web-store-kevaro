import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Container, Section } from "@/components/layout";
import { OrderSuccessPageContent } from "@/features/orders/order-success-page-content";
import { commerce } from "@/lib/commerce/client";

export const metadata: Metadata = {
  title: "Order Confirmed",
  description: "Your KEVARO order has been created.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await commerce.orders.retrieve(id);

  if (!order) {
    notFound();
  }

  return (
    <Section spacing="compact" className="pt-12 sm:pt-16">
      <Container>
        <OrderSuccessPageContent order={order} />
      </Container>
    </Section>
  );
}
