import Link from "next/link";

import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { AccountTrigger } from "@/components/layout/account-trigger";
import { BrandLogo } from "@/components/layout/brand-logo";
import { CartTrigger } from "@/components/layout/cart-trigger";
import { Container } from "@/components/layout/container";
import { MobileNavigation } from "@/components/layout/mobile-navigation";
import { SearchTrigger } from "@/components/layout/search-trigger";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { WishlistTrigger } from "@/components/layout/wishlist-trigger";
import { siteConfig } from "@/lib/site-config";

const desktopNavigation = siteConfig.navigation.filter((item) => item.href !== "/");

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background text-foreground">
      <AnnouncementBar />
      <div className="bg-background">
        <Container className="grid h-16 grid-cols-[auto_1fr_auto] items-center gap-3 lg:h-[4.5rem] lg:grid-cols-[1fr_auto_1fr]">
          <div className="flex min-w-0 items-center gap-2">
            <MobileNavigation />
            <Link
              href="/"
              aria-label="KEVARO Streetwear home"
              className="inline-flex w-[132px] min-w-0 shrink object-contain md:w-[155px] lg:w-[180px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <BrandLogo preload />
            </Link>
          </div>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 lg:flex"
          >
            {desktopNavigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium leading-6 text-muted-foreground transition-colors duration-standard hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center justify-end gap-1">
            <SearchTrigger />
            <AccountTrigger />
            <WishlistTrigger />
            <CartTrigger />
            <ThemeToggle />
          </div>
        </Container>
      </div>
    </header>
  );
}
