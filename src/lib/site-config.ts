export type SiteLink = {
  label: string;
  href: string;
};

export type SocialLink = SiteLink & {
  external: boolean;
};

export type SiteConfig = {
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  navigation: SiteLink[];
  socialLinks: SocialLink[];
  customerServiceLinks: SiteLink[];
  legalLinks: SiteLink[];
  footerShopLinks: SiteLink[];
  companyLinks: SiteLink[];
};

export const siteConfig: SiteConfig = {
  name: "KEVARO Apparel",
  shortName: "KEVARO",
  tagline: "Wear Your Story.",
  description:
    "Premium apparel designed for comfort, confidence, and everyday expression.",
  navigation: [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
    { label: "New Arrivals", href: "/collections/new-arrivals" },
    { label: "Best Sellers", href: "/collections/best-sellers" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  socialLinks: [],
  customerServiceLinks: [
    { label: "Shipping & Returns", href: "/shipping-returns" },
    { label: "Size Guide", href: "/size-guide" },
    { label: "Contact", href: "/contact" },
    { label: "FAQ", href: "/faq" },
  ],
  legalLinks: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Accessibility", href: "/accessibility" },
  ],
  footerShopLinks: [
    { label: "Shop All", href: "/shop" },
    { label: "New Arrivals", href: "/collections/new-arrivals" },
    { label: "Best Sellers", href: "/collections/best-sellers" },
    { label: "Graphic T-Shirts", href: "/shop" },
  ],
  companyLinks: [
    { label: "About", href: "/about" },
    { label: "Journal", href: "/journal" },
    { label: "Sustainability", href: "/sustainability" },
    { label: "Careers", href: "/careers" },
  ],
};
