import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { ProductDetailsAccordion } from "@/components/product/product-details-accordion";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductInfo } from "@/components/product/product-info";
import { Container, Section } from "@/components/layout";
import { MobilePurchaseBar } from "@/features/product/mobile-purchase-bar";
import { formatProductPrice } from "@/lib/commerce/mappers";
import type { CommerceProduct } from "@/lib/commerce/types";

type ProductDetailProps = {
  product: CommerceProduct;
};

export function ProductDetail({ product }: ProductDetailProps) {
  return (
    <Section spacing="compact" className="pb-32 lg:pb-16">
      <Container className="grid gap-6 sm:gap-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Shop", href: "/shop" },
            {
              label: product.title,
              href: `/shop/${product.handle}`,
            },
          ]}
        />

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(340px,0.72fr)] lg:gap-12 xl:gap-16">
          <ProductGallery images={product.images} productName={product.title} />
          <div className="grid gap-8 lg:gap-10">
            <ProductInfo product={product} />
            <ProductDetailsAccordion product={product} />
          </div>
        </div>
      </Container>
      <MobilePurchaseBar
        productName={product.title}
        formattedPrice={formatProductPrice(product.price, product.currency_code)}
      />
    </Section>
  );
}
