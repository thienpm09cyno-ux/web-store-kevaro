import Image from "next/image";
import Link from "next/link";

import { Container, Section } from "@/components/layout";
import { Badge, Body, buttonClassNames, Display } from "@/components/ui";
import { siteConfig } from "@/lib/site-config";

export function HeroSection() {
  return (
    <Section spacing="spacious" className="pt-12 sm:pt-16 lg:pt-20">
      <Container className="grid items-center gap-12 lg:grid-cols-[0.86fr_1.14fr] lg:gap-16">
        <div className="max-w-2xl">
          <Badge>{siteConfig.name}</Badge>
          <Display className="mt-7">{siteConfig.tagline}</Display>
          <Body className="mt-7 max-w-xl">{siteConfig.description}</Body>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/shop" className={buttonClassNames({ size: "lg" })}>
              Shop Collection
            </Link>
            <Link
              href="/collections/new-arrivals"
              className={buttonClassNames({ variant: "outline", size: "lg" })}
            >
              Explore New Arrivals
            </Link>
          </div>
        </div>

        <div className="relative min-h-[460px] overflow-hidden rounded-lg border border-border bg-surface-muted shadow-sm sm:min-h-[620px] lg:min-h-[720px]">
          <Image
            src="/images/campaign/hero-campaign.webp"
            alt="KEVARO black and white campaign image showing abstract apparel silhouettes."
            fill
            sizes="(max-width: 1023px) 100vw, 58vw"
            className="object-cover"
            preload
          />
        </div>
      </Container>
    </Section>
  );
}
