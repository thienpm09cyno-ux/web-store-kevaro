import { StructuredData } from "@/components/shared/structured-data";
import {
  createOrganizationStructuredData,
  createPageMetadata,
  createWebsiteStructuredData,
} from "@/lib/seo";
import {
  BestSellersSection,
  BrandStorySection,
  FeaturedCollectionsSection,
  FeaturedProductsSection,
  GallerySection,
  HeroSection,
  NewsletterSection,
  ReviewsSection,
  WhyKevaroSection,
} from "@/sections/home";

const homepageDescription =
  "Shop premium graphic T-shirts and everyday apparel designed for comfort, confidence, and personal expression.";

export const metadata = createPageMetadata({
  title: "KEVARO Apparel | Wear Your Story.",
  description: homepageDescription,
  path: "/",
  absoluteTitle: true,
});

const structuredData = [
  createOrganizationStructuredData(),
  createWebsiteStructuredData(),
];

export default function Home() {
  return (
    <>
      <StructuredData data={structuredData} />
      <HeroSection />
      <FeaturedCollectionsSection />
      <BestSellersSection />
      <BrandStorySection />
      <FeaturedProductsSection />
      <WhyKevaroSection />
      <ReviewsSection />
      <GallerySection />
      <NewsletterSection />
    </>
  );
}
