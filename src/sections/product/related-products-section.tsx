import { Container, Section } from "@/components/layout";
import { ProductGrid } from "@/components/product";
import { Heading } from "@/components/ui";
import { commerce } from "@/lib/commerce/client";
import type { CommerceProduct } from "@/lib/commerce/types";

type RelatedProductsSectionProps = {
  product: CommerceProduct;
};

export async function RelatedProductsSection({
  product,
}: RelatedProductsSectionProps) {
  let products: CommerceProduct[];

  try {
    ({ products } = await commerce.products.list());
  } catch {
    return null;
  }

  const relatedProducts: CommerceProduct[] = [];
  const seenHandles = new Set([product.handle]);

  function addRelatedProduct(relatedProduct: CommerceProduct | undefined) {
    if (!relatedProduct || seenHandles.has(relatedProduct.handle)) {
      return;
    }

    seenHandles.add(relatedProduct.handle);
    relatedProducts.push(relatedProduct);
  }

  for (const handle of product.metadata.related_handles) {
    addRelatedProduct(
      products.find((candidate) => candidate.handle === handle),
    );

    if (relatedProducts.length >= 4) {
      break;
    }
  }

  if (relatedProducts.length < 4) {
    for (const candidate of products) {
      const sharesCollection =
        candidate.collection?.id === product.collection?.id;
      const sharesCategory = candidate.categories.some((category) =>
        product.categories.some(
          (productCategory) => productCategory.id === category.id,
        ),
      );

      if (sharesCollection || sharesCategory) {
        addRelatedProduct(candidate);
      }

      if (relatedProducts.length >= 4) {
        break;
      }
    }
  }

  if (relatedProducts.length === 0) {
    return null;
  }

  return (
    <Section spacing="compact" className="border-t border-border">
      <Container className="grid gap-8">
        <Heading>You May Also Like</Heading>
        <ProductGrid
          products={relatedProducts}
          className="lg:grid-cols-4"
        />
      </Container>
    </Section>
  );
}
