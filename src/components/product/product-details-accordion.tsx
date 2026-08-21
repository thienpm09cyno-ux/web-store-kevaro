import Link from "next/link";
import type { ReactNode } from "react";

import { Body } from "@/components/ui";
import type { CommerceProduct } from "@/lib/commerce/types";

type ProductDetailsAccordionProps = {
  product: CommerceProduct;
};

function DetailBlock({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details
      open={defaultOpen}
      className="group border-t border-border py-5 last:border-b"
    >
      <summary className="cursor-pointer list-none text-sm font-medium leading-6 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background [&::-webkit-details-marker]:hidden">
        <span className="flex items-center justify-between gap-4">
          {title}
          <span
            className="text-lg leading-none text-muted-foreground transition-transform duration-standard group-open:rotate-45"
            aria-hidden="true"
          >
            +
          </span>
        </span>
      </summary>
      <div className="grid gap-4 pt-4">{children}</div>
    </details>
  );
}

function DetailList({
  items,
  fallback,
}: {
  items: string[];
  fallback: string;
}) {
  if (items.length === 0) {
    return (
      <p className="text-sm leading-6 text-muted-foreground">
        {fallback}
      </p>
    );
  }

  return (
    <ul className="grid gap-2 text-sm leading-6 text-muted-foreground">
      {items.map((item) => (
        <li key={item} className="flex gap-2">
          <span aria-hidden="true">-</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function ProductDetailsAccordion({
  product,
}: ProductDetailsAccordionProps) {
  return (
    <div aria-label="Product details">
      <DetailBlock title="Product Details" defaultOpen>
        <Body className="text-base leading-7">{product.description}</Body>
        <DetailList
          items={product.metadata.highlights}
          fallback="Additional product notes are being updated in the catalog."
        />
        {product.metadata.detail_sections.map((section) => (
          <div key={section.title} className="grid gap-2">
            <h3 className="text-sm font-medium leading-6 text-foreground">
              {section.title}
            </h3>
            <p className="text-sm leading-6 text-muted-foreground">
              {section.content}
            </p>
          </div>
        ))}
      </DetailBlock>

      <DetailBlock title="Fit & Sizing">
        <p className="text-sm leading-6 text-muted-foreground">
          {product.metadata.fit_summary}
        </p>
        <Link
          href="/size-guide"
          className="w-fit text-sm font-medium leading-6 text-foreground underline-offset-4 transition-colors duration-standard hover:text-muted-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Open Size Guide
        </Link>
      </DetailBlock>

      <DetailBlock title="Materials & Care">
        <div className="grid gap-2">
          <h3 className="text-sm font-medium leading-6 text-foreground">
            Materials
          </h3>
          <DetailList
            items={product.metadata.materials}
            fallback="Material details are being updated in the catalog."
          />
        </div>
        <div className="grid gap-2">
          <h3 className="text-sm font-medium leading-6 text-foreground">
            Care
          </h3>
          <DetailList
            items={product.metadata.care_instructions}
            fallback="Follow the care label inside the garment."
          />
        </div>
      </DetailBlock>

      <DetailBlock title="Shipping & Returns">
        <p className="text-sm leading-6 text-muted-foreground">
          {product.metadata.shipping_summary}
        </p>
        <Link
          href="/shipping-returns"
          className="w-fit text-sm font-medium leading-6 text-foreground underline-offset-4 transition-colors duration-standard hover:text-muted-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          View Shipping & Returns
        </Link>
      </DetailBlock>
    </div>
  );
}
