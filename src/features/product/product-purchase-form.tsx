"use client";

import { useState, type FormEvent } from "react";

import { ColorSelector } from "@/components/product/color-selector";
import { QuantitySelector } from "@/components/product/quantity-selector";
import { SizeSelector } from "@/components/product/size-selector";
import { Button } from "@/components/ui";
import {
  findProductVariant,
  getInventoryStatusLabel,
  getProductColors,
  getProductSizes,
} from "@/lib/commerce/mappers";
import type {
  CommerceProduct,
  CommerceProductColorValue,
  CommerceProductSize,
} from "@/lib/commerce/types";
import { useCartStore } from "@/stores/cart-store";

type ProductPurchaseFormProps = {
  product: CommerceProduct;
};

export function ProductPurchaseForm({ product }: ProductPurchaseFormProps) {
  const colors = getProductColors(product);
  const sizes = getProductSizes(product);
  const defaultColor = colors[0]?.value ?? null;
  const [selectedColor, setSelectedColor] =
    useState<CommerceProductColorValue | null>(defaultColor);
  const [selectedSize, setSelectedSize] =
    useState<CommerceProductSize | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const addItem = useCartStore((state) => state.addItem);
  const isOutOfStock =
    product.metadata.inventory_status === "out-of-stock";

  function handleSizeChange(size: CommerceProductSize) {
    setSelectedSize(size);
    setSizeError("");
    setFeedback("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isOutOfStock) {
      setFeedback(`${product.title} is currently unavailable.`);
      return;
    }

    if (sizes.length > 0 && !selectedSize) {
      setSizeError("Select a size before adding this piece.");
      setFeedback("");
      return;
    }

    setSizeError("");
    const variant = findProductVariant(product, selectedColor, selectedSize);

    if (
      !variant ||
      (variant.inventory_quantity <= 0 &&
        product.metadata.inventory_status !== "preorder")
    ) {
      setFeedback("This product configuration is currently unavailable.");
      return;
    }

    setIsAdding(true);

    try {
      await addItem({
        variant_id: variant.variant_id,
        quantity,
      });
      setFeedback(
        `${quantity} ${quantity === 1 ? "item" : "items"} added to your cart.`,
      );
    } catch {
      setFeedback(
        "We could not add this item right now. Please try again.",
      );
    } finally {
      setIsAdding(false);
    }
  }

  return (
    <form
      id="product-purchase-form"
      data-product-purchase-form
      className="grid gap-6"
      onSubmit={handleSubmit}
    >
      {selectedColor ? (
        <ColorSelector
          colors={colors}
          selectedColor={selectedColor}
          onChange={(color) => {
            setSelectedColor(color);
            setFeedback("");
          }}
        />
      ) : null}
      {sizes.length > 0 ? (
        <SizeSelector
          sizes={sizes}
          selectedSize={selectedSize}
          onChange={handleSizeChange}
          errorMessage={sizeError}
        />
      ) : null}
      <QuantitySelector value={quantity} onChange={setQuantity} />

      <Button
        type="submit"
        size="lg"
        disabled={isOutOfStock}
        loading={isAdding}
        loadingLabel="Adding item to cart"
        className="w-full"
      >
        {isOutOfStock
          ? getInventoryStatusLabel(product.metadata.inventory_status)
          : "Add to Cart"}
      </Button>

      <p
        role="status"
        aria-live="polite"
        className="min-h-6 text-sm leading-6 text-muted-foreground"
      >
        {feedback}
      </p>
    </form>
  );
}
