import Image from "next/image";
import Link from "next/link";

import { Container, Section } from "@/components/layout";
import { Badge, Body, buttonClassNames, Heading } from "@/components/ui";

export function BrandStorySection() {
  return (
    <Section
      aria-labelledby="brand-story"
      className="border-y border-border bg-foreground text-background"
    >
      <Container className="grid items-center gap-12 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
        <div className="relative aspect-[4/5] overflow-hidden rounded-lg border border-background/20 bg-background/10">
          <Image
            src="/images/campaign/brand-story.svg"
            alt="Editorial KEVARO studio image with folded apparel and minimal fabric forms."
            fill
            sizes="(max-width: 1023px) 100vw, 48vw"
            className="object-cover"
            unoptimized
          />
        </div>

        <div className="max-w-xl">
          <Badge
            variant="outline"
            className="border-background/30 text-background"
          >
            Our Point of View
          </Badge>
          <Heading id="brand-story" className="mt-6 text-background">
            Clothing should say something without shouting.
          </Heading>
          <Body className="mt-6 text-background/75">
            KEVARO creates considered graphic apparel for people who value
            comfort, clarity, and personal expression. Each piece is designed to
            become part of the way you live, move, and tell your story.
          </Body>
          <Link
            href="/about"
            className={buttonClassNames({
              variant: "secondary",
              size: "lg",
              className: "mt-8",
            })}
          >
            Discover Our Story
          </Link>
        </div>
      </Container>
    </Section>
  );
}
