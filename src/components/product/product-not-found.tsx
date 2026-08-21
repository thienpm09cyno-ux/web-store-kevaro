import Link from "next/link";

import { Container, Section } from "@/components/layout";
import { Badge, PageTitle, buttonClassNames } from "@/components/ui";

export function ProductNotFound() {
  return (
    <Section spacing="spacious" className="min-h-[56vh]">
      <Container className="grid gap-8">
        <PageTitle
          eyebrow={<Badge variant="muted">Product unavailable</Badge>}
          title="We could not find that piece."
          description="The product may have moved, sold out, or no longer be part of the current collection."
        />
        <div className="flex flex-wrap gap-3">
          <Link href="/shop" className={buttonClassNames()}>
            Return to Shop
          </Link>
          <Link
            href="/collections/new-arrivals"
            className={buttonClassNames({ variant: "outline" })}
          >
            View New Arrivals
          </Link>
        </div>
      </Container>
    </Section>
  );
}
