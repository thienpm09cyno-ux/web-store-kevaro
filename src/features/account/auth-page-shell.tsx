import type { ReactNode } from "react";

import { Container, Section } from "@/components/layout";
import { Badge, PageTitle } from "@/components/ui";

export function AuthPageShell({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <>
      <Section spacing="compact" className="border-b border-border pt-12 sm:pt-16">
        <Container>
          <PageTitle
            eyebrow={<Badge variant="muted">{eyebrow}</Badge>}
            title={title}
            description={description}
          />
        </Container>
      </Section>
      <Section spacing="compact">
        <Container>
          <div className="mx-auto max-w-xl border-y border-border py-8">
            {children}
          </div>
        </Container>
      </Section>
    </>
  );
}
