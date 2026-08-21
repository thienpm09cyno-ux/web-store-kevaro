import Link from "next/link";

import { ProductBadge } from "@/components/product/product-badge";
import { ProductPrice } from "@/components/product/product-price";
import { Caption, Display } from "@/components/ui";
import { ProductPurchaseForm } from "@/features/product/product-purchase-form";
import { getInventoryStatusLabel } from "@/lib/commerce/mappers";
import type { CommerceProduct } from "@/lib/commerce/types";

type ProductInfoProps = {
  product: CommerceProduct;
};

export function ProductInfo({ product }: ProductInfoProps) {
  const reviewSummary = product.metadata.review_summary;
  const materialSummary =
    product.metadata.materials.slice(0, 2).join(", ") ||
    "Material details unavailable";
  const careSummary =
    product.metadata.care_instructions[0] ??
    "Follow the care label inside the garment.";
  const quickFacts = [
    { label: "SKU", value: product.metadata.display_sku },
    { label: "Fit", value: product.metadata.fit_summary },
    { label: "Material", value: materialSummary },
    { label: "Care", value: careSummary },
    {
      label: "Availability",
      value: getInventoryStatusLabel(product.metadata.inventory_status),
    },
    { label: "Shipping", value: product.metadata.shipping_summary },
  ];

  return (
    <section className="grid gap-6 sm:gap-8">
      <div className="grid gap-5">
        <div className="flex flex-wrap items-center gap-3">
          <ProductBadge product={product} />
          <Caption className="uppercase tracking-normal">
            {product.collection?.title}
          </Caption>
        </div>

        <div className="grid gap-4">
          <Display>{product.title}</Display>
          <p className="max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            {product.metadata.short_description}
          </p>
          <ProductPrice
            price={product.price}
            compareAtPrice={product.compare_at_price}
            currency={product.currency_code}
            className="text-lg"
          />
          <dl className="grid gap-2 text-sm leading-6 text-muted-foreground sm:grid-cols-2">
            <div className="flex min-w-0 gap-2">
              <dt className="shrink-0 font-medium text-foreground">
                SKU
              </dt>
              <dd className="truncate">{product.metadata.display_sku}</dd>
            </div>
            <div className="flex min-w-0 gap-2">
              <dt className="shrink-0 font-medium text-foreground">
                Fit
              </dt>
              <dd className="min-w-0">{product.metadata.fit_summary}</dd>
            </div>
          </dl>
        </div>

        {reviewSummary ? (
          <p className="text-sm leading-6 text-muted-foreground">
            <span className="font-medium text-foreground">
              Sample rating {reviewSummary.average_rating.toFixed(1)} / 5
            </span>{" "}
            from {reviewSummary.review_count} customer notes.
          </p>
        ) : null}
      </div>

      <ProductPurchaseForm product={product} />

      <section
        aria-labelledby="product-quick-facts-title"
        className="border-y border-border py-5"
      >
        <h2
          id="product-quick-facts-title"
          className="text-sm font-semibold leading-6 text-foreground"
        >
          Product Notes
        </h2>
        <dl className="mt-4 grid divide-y divide-border text-sm leading-6 sm:grid-cols-2 sm:gap-x-6 sm:divide-y-0">
          {quickFacts.map((fact) => (
            <div
              key={fact.label}
              className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 py-3 first:pt-0 sm:block sm:border-t sm:border-border sm:py-4 sm:first:border-t"
            >
              <dt className="font-medium text-foreground">
                {fact.label}
              </dt>
              <dd className="min-w-0 text-muted-foreground">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm leading-6">
          <Link
            href="/size-guide"
            className="font-medium text-foreground underline-offset-4 transition-colors duration-standard hover:text-muted-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Size Guide
          </Link>
          <Link
            href="/shipping-returns"
            className="font-medium text-foreground underline-offset-4 transition-colors duration-standard hover:text-muted-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Shipping & Returns
          </Link>
        </div>
      </section>
    </section>
  );
}
