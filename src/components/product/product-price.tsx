import { formatProductPrice } from "@/lib/commerce/mappers";
import type { CommerceCurrencyCode } from "@/lib/commerce/types";
import { cn } from "@/lib/utils";

type ProductPriceProps = {
  price: number;
  compareAtPrice?: number;
  currency: CommerceCurrencyCode;
  className?: string;
};

export function ProductPrice({
  price,
  compareAtPrice,
  currency,
  className,
}: ProductPriceProps) {
  const formattedPrice = formatProductPrice(price, currency);
  const formattedCompareAtPrice = compareAtPrice
    ? formatProductPrice(compareAtPrice, currency)
    : null;
  const hasDiscount = Boolean(compareAtPrice && compareAtPrice > price);

  return (
    <p
      className={cn(
        "flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium leading-6 text-foreground",
        className,
      )}
      aria-label={
        hasDiscount && formattedCompareAtPrice
          ? `Sale price ${formattedPrice}, original price ${formattedCompareAtPrice}`
          : `Price ${formattedPrice}`
      }
    >
      <span>{formattedPrice}</span>
      {hasDiscount && formattedCompareAtPrice ? (
        <span
          className="text-muted-foreground line-through"
          aria-hidden="true"
        >
          {formattedCompareAtPrice}
        </span>
      ) : null}
    </p>
  );
}
