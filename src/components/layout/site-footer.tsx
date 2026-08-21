import Link from "next/link";

import { BrandLogo } from "@/components/layout/brand-logo";
import { Container } from "@/components/layout/container";
import { Body, Caption } from "@/components/ui/typography";
import { siteConfig, type SiteLink } from "@/lib/site-config";

const footerLinkClassName =
  "text-sm leading-6 text-muted-foreground transition-colors duration-standard hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function LinkList({
  title,
  links,
}: {
  title: string;
  links: SiteLink[];
}) {
  return (
    <nav aria-label={title}>
      <Caption as="h2" className="text-foreground">
        {title}
      </Caption>
      <ul className="mt-5 grid gap-3">
        {links.map((link) => (
          <li key={`${title}-${link.href}-${link.label}`}>
            <Link href={link.href} className={footerLinkClassName}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-background text-foreground">
      <Container className="py-16 sm:py-20 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[1.35fr_repeat(3,1fr)]">
          <div className="max-w-sm">
            <Link
              href="/"
              aria-label="KEVARO Streetwear home"
              className="inline-flex w-[132px] md:w-[155px] lg:w-[180px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <BrandLogo />
            </Link>
            <p className="mt-3 text-sm font-medium text-foreground">
              {siteConfig.tagline}
            </p>
            <Body className="mt-5 text-base leading-7">
              {siteConfig.description}
            </Body>
          </div>

          <LinkList title="Shop" links={siteConfig.footerShopLinks} />
          <LinkList title="Help" links={siteConfig.customerServiceLinks} />
          <LinkList title="Company" links={siteConfig.companyLinks} />
        </div>

        <div className="mt-14 flex flex-col gap-6 border-t border-border pt-8 text-sm text-muted-foreground lg:flex-row lg:items-center lg:justify-between">
          <p>&copy; {currentYear} {siteConfig.name}</p>
          <div className="flex flex-wrap gap-x-5 gap-y-3">
            {siteConfig.legalLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={footerLinkClassName}
              >
                {link.label}
              </Link>
            ))}
          </div>
          <p>United States / USD</p>
        </div>
      </Container>
    </footer>
  );
}
