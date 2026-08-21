import type { Metadata } from "next";

import { Container, Section } from "@/components/layout";
import { Pagination } from "@/components/navigation/pagination";
import { ProductGrid } from "@/components/product";
import { CommerceErrorState } from "@/components/shared/commerce-error-state";
import { StructuredData } from "@/components/shared/structured-data";
import { Badge, PageTitle } from "@/components/ui";
import { ActiveFilters } from "@/features/shop/active-filters";
import { FilterSidebar } from "@/features/shop/filter-sidebar";
import { ProductSearch } from "@/features/shop/product-search";
import { ShopEmptyState } from "@/features/shop/shop-empty-state";
import { ShopToolbar } from "@/features/shop/shop-toolbar";
import { commerce } from "@/lib/commerce/client";
import type { CommerceProduct } from "@/lib/commerce/types";
import {
  applyProductFilters,
  getShopFilterOptions,
  paginateProducts,
  parseShopSearchParams,
} from "@/lib/product-filters";
import {
  createBreadcrumbStructuredData,
  createCollectionStructuredData,
  createPageMetadata,
} from "@/lib/seo";
import type { ShopSearchParams } from "@/types/shop";

const shopDescription =
  "Explore KEVARO Apparel graphic T-shirts, everyday essentials, and modern streetwear designed for comfort and personal expression.";

type ShopPageProps = {
  searchParams: Promise<ShopSearchParams>;
};

export async function generateMetadata({
  searchParams,
}: ShopPageProps): Promise<Metadata> {
  const resolvedSearchParams = await searchParams;
  const hasDiscoveryQuery = Object.values(resolvedSearchParams).some(
    (value) =>
      typeof value === "string"
        ? value.trim().length > 0
        : Array.isArray(value) && value.length > 0,
  );

  return createPageMetadata({
    title: "Shop Graphic T-Shirts & Apparel",
    description: shopDescription,
    path: "/shop",
    robots: hasDiscoveryQuery
      ? {
          index: false,
          follow: true,
        }
      : undefined,
  });
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const resolvedSearchParams = await searchParams;
  let products: CommerceProduct[] = [];
  let catalogUnavailable = false;

  try {
    const productResponse = await commerce.products.list();
    products = productResponse.products;
  } catch {
    catalogUnavailable = true;
  }

  const filterOptions = getShopFilterOptions(products);
  const filters = parseShopSearchParams(
    resolvedSearchParams,
    filterOptions,
  );
  const filteredProducts = applyProductFilters(products, filters);
  const pagination = paginateProducts(filteredProducts, filters.page);
  const currentFilters = {
    ...filters,
    page: pagination.currentPage,
  };

  return (
    <>
      <StructuredData
        data={[
          createCollectionStructuredData({
            title: "Shop Graphic T-Shirts & Apparel",
            description: shopDescription,
            path: "/shop",
            products: pagination.items,
          }),
          createBreadcrumbStructuredData([
            { label: "Home", href: "/" },
            { label: "Shop", href: "/shop" },
          ]),
        ]}
      />
      <Section spacing="compact" className="border-b border-border pt-12 sm:pt-16">
        <Container>
          <PageTitle
            eyebrow={<Badge variant="muted">Shop</Badge>}
            title="Graphic apparel for everyday expression."
            description="Explore premium T-shirts and essentials designed to move through work, weekends, and everything between."
          />
        </Container>
      </Section>

      <Section spacing="compact">
        <Container className="grid gap-8">
          <ProductSearch key={filters.q} initialValue={filters.q} />

          <ShopToolbar
            filters={currentFilters}
            options={filterOptions}
            totalProducts={pagination.totalItems}
          />

          <ActiveFilters filters={currentFilters} options={filterOptions} />

          <div
            className="flex min-w-0 gap-8"
            aria-labelledby="shop-results-title"
          >
            <h2 id="shop-results-title" className="sr-only">
              Shop products
            </h2>
            <FilterSidebar filters={currentFilters} options={filterOptions} />

            <div className="grid min-w-0 flex-1 gap-10">
              <div id="shop-product-results" className="contents">
                {catalogUnavailable ? (
                  <CommerceErrorState
                    title="The shop is temporarily unavailable."
                    description="We could not load the KEVARO catalog. Please try again shortly."
                  />
                ) : pagination.totalItems === 0 ? (
                  <ShopEmptyState catalogEmpty={products.length === 0} />
                ) : (
                  <>
                    <ProductGrid
                      products={pagination.items}
                      highlightQuery={filters.q}
                      className="lg:grid-cols-3 xl:grid-cols-4"
                    />
                    <Pagination
                      currentPage={pagination.currentPage}
                      filters={currentFilters}
                      totalPages={pagination.totalPages}
                    />
                  </>
                )}
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
