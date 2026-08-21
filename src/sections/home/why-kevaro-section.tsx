import { Gem, PenLine, Shirt } from "lucide-react";

import { Container, Section } from "@/components/layout";
import { Badge, Body, Heading, Title } from "@/components/ui";

const principles = [
  {
    title: "Premium Materials",
    description:
      "Thoughtfully selected fabrics built for daily wear and lasting comfort.",
    icon: Gem,
  },
  {
    title: "Everyday Comfort",
    description:
      "Relaxed silhouettes designed to move through work, weekends, and everything between.",
    icon: Shirt,
  },
  {
    title: "Timeless Expression",
    description:
      "Graphic apparel with restraint, allowing every piece to become part of your own story.",
    icon: PenLine,
  },
] as const;

export function WhyKevaroSection() {
  return (
    <Section aria-labelledby="why-kevaro">
      <Container className="grid gap-12">
        <div className="max-w-3xl">
          <Badge variant="outline">Why KEVARO</Badge>
          <Heading id="why-kevaro" className="mt-5">
            Considered pieces for the way you actually live.
          </Heading>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {principles.map(({ title, description, icon: Icon }) => (
            <article
              key={title}
              className="rounded-lg border border-border bg-surface p-6"
            >
              <Icon className="size-5 text-foreground" aria-hidden="true" />
              <Title className="mt-6">{title}</Title>
              <Body className="mt-4 text-base leading-7">{description}</Body>
            </article>
          ))}
        </div>
      </Container>
    </Section>
  );
}
