"use client";

import { useEffect, useState } from "react";
import { ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui";
type MobilePurchaseBarProps = {
  productName: string;
  formattedPrice: string;
};

export function MobilePurchaseBar({
  productName,
  formattedPrice,
}: MobilePurchaseBarProps) {
  const [isFormVisible, setIsFormVisible] = useState(false);

  useEffect(() => {
    const form = document.querySelector<HTMLElement>(
      "[data-product-purchase-form]",
    );

    if (!form || !("IntersectionObserver" in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsFormVisible(entry.isIntersecting);
      },
      { threshold: 0.35 },
    );

    observer.observe(form);

    return () => {
      observer.disconnect();
    };
  }, []);

  function scrollToPurchaseForm() {
    const form = document.querySelector<HTMLElement>(
      "[data-product-purchase-form]",
    );
    const firstOption = form?.querySelector<HTMLElement>(
      'input[name="size"], input[name="color"], button:not([disabled])',
    );
    const shouldReduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    form?.scrollIntoView({
      behavior: shouldReduceMotion ? "auto" : "smooth",
      block: "center",
    });

    window.setTimeout(() => {
      firstOption?.focus();
    }, shouldReduceMotion ? 0 : 500);
  }

  if (isFormVisible) {
    return null;
  }

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background px-page py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-lg lg:hidden"
      aria-label={`Mobile purchase action for ${productName}`}
    >
      <div className="mx-auto flex max-w-kevaro items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium leading-5 text-foreground">
            {productName}
          </p>
          <p className="text-sm leading-5 text-muted-foreground">
            {formattedPrice}
          </p>
        </div>
        <Button
          size="sm"
          onClick={scrollToPurchaseForm}
          leftIcon={<ShoppingBag className="size-4" aria-hidden="true" />}
          aria-label={`Choose options for ${productName}`}
        >
          Options
        </Button>
      </div>
    </div>
  );
}
