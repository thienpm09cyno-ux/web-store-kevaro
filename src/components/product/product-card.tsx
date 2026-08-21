import Image from "next/image";
import Link from "next/link";

import { ProductBadge } from "@/components/product/product-badge";
import { ProductPrice } from "@/components/product/product-price";
import { WishlistButton } from "@/features/wishlist/wishlist-button";
import { getProductColors } from "@/lib/commerce/mappers";
import type { CommerceProduct } from "@/lib/commerce/types";
import { PRODUCT_COLOR_SWATCH_CLASSES } from "@/lib/product-filters";
import { cn } from "@/lib/utils";

type ProductCardProps = {
  product: CommerceProduct;
  className?: string;
  highlightQuery?: string;
};

function HighlightedTitle({
  title,
  query,
}: {
  title: string;
  query?: string;
}) {
  const normalizedQuery = query?.trim();

  if (!normalizedQuery) {
    return title;
  }

  const matchIndex = title
    .toLocaleLowerCase("en-US")
    .indexOf(normalizedQuery.toLocaleLowerCase("en-US"));

  if (matchIndex < 0) {
    return title;
  }

  const matchEnd = matchIndex + normalizedQuery.length;

  return (
    <>
      {title.slice(0, matchIndex)}
      <mark className="bg-warning/25 text-inherit">
        {title.slice(matchIndex, matchEnd)}
      </mark>
      {title.slice(matchEnd)}
    </>
  );
}

export function ProductCard({
  product,
  className,
  highlightQuery,
}: ProductCardProps) {
  const productHref = `/shop/${product.handle}`;
  const colors = getProductColors(product);

  return (
    <article className={cn("group relative min-w-0", className)}>
      <div className="relative overflow-hidden rounded-lg border border-border bg-surface-muted">
        <Link
          href={productHref}
          className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          aria-label={`View ${product.title}`}
        >
          <div className="relative aspect-[4/5] overflow-hidden">
            <Image
              src={product.thumbnail}
              alt={product.metadata.alt}
              fill
              loading="lazy"
              sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
              className="object-cover transition-transform duration-slow group-hover:scale-[1.025] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          </div>
        </Link>

        <div className="absolute left-3 top-3">
          <ProductBadge product={product} />
        </div>

        <WishlistButton
          productId={product.id}
          productTitle={product.title}
          className="absolute right-3 top-3"
        />
      </div>

      <div className="mt-3 grid gap-2 sm:mt-4">
        <Link
          href={productHref}
          className="line-clamp-2 break-words text-sm font-medium leading-5 text-foreground transition-colors duration-standard hover:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:text-base sm:leading-6"
        >
          <HighlightedTitle title={product.title} query={highlightQuery} />
        </Link>
        <p className="line-clamp-2 text-xs leading-5 text-muted-foreground sm:text-sm">
          {product.metadata.short_description}
        </p>
        <ProductPrice
          price={product.price}
          compareAtPrice={product.compare_at_price}
          currency={product.currency_code}
        />
        <div
          className="flex min-w-0 flex-wrap items-center gap-1.5"
          aria-label={`${colors.length} colors available`}
        >
          {colors.slice(0, 4).map((color) => (
            <span
              key={`${product.handle}-${color.value}`}
              className={cn(
                "size-3 rounded-full border border-border-strong",
                PRODUCT_COLOR_SWATCH_CLASSES[color.value] ??
                  "bg-gray-400",
              )}
              title={color.name}
            />
          ))}
          <span className="ml-1 text-xs leading-none text-muted-foreground">
            {colors.length} color{colors.length === 1 ? "" : "s"}
          </span>
        </div>
      </div>
    </article>
  );
}
