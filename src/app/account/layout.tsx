import type { Metadata } from "next";
import type { ReactNode } from "react";

import { Container, Section } from "@/components/layout";
import { Badge, PageTitle } from "@/components/ui";
import { AccountNavigation } from "@/features/account/account-navigation";
import { requireCustomerSession } from "@/lib/account/dal";

export const metadata: Metadata = {
  title: {
    default: "My Account",
    template: "%s | My Account",
  },
  description:
    "Manage your KEVARO customer profile, addresses, and order history.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AccountLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { customer } = await requireCustomerSession();
  const name = customer.first_name || "Your";

  return (
    <>
      <Section spacing="compact" className="border-b border-border pt-12 sm:pt-16">
        <Container>
          <PageTitle
            eyebrow={<Badge variant="muted">My Account</Badge>}
            title={`${name}'s account.`}
            description="Manage your KEVARO profile, addresses, and orders."
          />
        </Container>
      </Section>
      <Section spacing="compact">
        <Container>
          <AccountNavigation />
          <div className="pt-8">{children}</div>
        </Container>
      </Section>
    </>
  );
}
