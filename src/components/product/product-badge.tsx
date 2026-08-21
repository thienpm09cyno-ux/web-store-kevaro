import { Badge } from "@/components/ui";
import type { CommerceProduct } from "@/lib/commerce/types";

export function ProductBadge({ product }: { product: CommerceProduct }) {
  if (product.metadata.new_arrival) {
    return <Badge>New</Badge>;
  }

  if (product.metadata.best_seller) {
    return <Badge variant="muted">Best Seller</Badge>;
  }

  if (product.categories.some((category) => category.handle === "limited")) {
    return <Badge variant="outline">Limited</Badge>;
  }

  return null;
}
