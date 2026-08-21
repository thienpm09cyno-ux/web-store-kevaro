import { Container, Section } from "@/components/layout";
import { ProductGrid } from "@/components/product";
import { CatalogEmptyState } from "@/components/shared/catalog-empty-state";
import { StructuredData } from "@/components/shared/structured-data";
import { Badge, PageTitle } from "@/components/ui";
import { commerce } from "@/lib/commerce/client";
import type {
  CommerceProduct,
  CommerceProductsListParams,
} from "@/lib/commerce/types";
import {
  createBreadcrumbStructuredData,
  createCollectionStructuredData,
} from "@/lib/seo";

type CollectionFilter = "best_seller" | "new_arrival";

type CollectionProductPageProps = {
  title: string;
  description: string;
  path: string;
  filter: CollectionFilter;
  emptyMessage: string;
};

export async function CollectionProductPage({
  title,
  description,
  path,
  filter,
  emptyMessage,
}: CollectionProductPageProps) {
  let products: CommerceProduct[] = [];
  let catalogUnavailable = false;

  try {
    const params: CommerceProductsListParams = { [filter]: true };
    const response = await commerce.products.list(params);
    products = response.products;
  } catch {
    catalogUnavailable = true;
  }

  return (
    <>
      <StructuredData
        data={[
          createCollectionStructuredData({
            title,
            description,
            path,
            products,
          }),
          createBreadcrumbStructuredData([
            { label: "Home", href: "/" },
            { label: title, href: path },
          ]),
        ]}
      />
      <Section spacing="compact" className="border-b border-border pt-12 sm:pt-16">
        <Container>
          <PageTitle
            eyebrow={<Badge variant="muted">Collections</Badge>}
            title={title}
            description={description}
          />
        </Container>
      </Section>

      <Section spacing="compact">
        <Container>
          <ProductGrid
            products={products}
            emptyState={
              <CatalogEmptyState
                isError={catalogUnavailable}
                message={
                  catalogUnavailable
                    ? "This collection is temporarily unavailable. Please try again shortly."
                    : emptyMessage
                }
              />
            }
          />
        </Container>
      </Section>
    </>
  );
}
