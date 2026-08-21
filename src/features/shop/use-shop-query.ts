"use client";

import { useCallback, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { createShopHref } from "@/lib/shop-url";
import type { ShopQueryUpdates } from "@/lib/shop-url";

type UpdateShopQueryOptions = {
  method?: "push" | "replace";
  resetPage?: boolean;
};

export function useShopQuery() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const updateShopQuery = useCallback(
    (updates: ShopQueryUpdates, options: UpdateShopQueryOptions = {}) => {
      const href = createShopHref(
        pathname,
        searchParams.toString(),
        updates,
        { resetPage: options.resetPage },
      );

      startTransition(() => {
        if (options.method === "push") {
          router.push(href, { scroll: false });
          return;
        }

        router.replace(href, { scroll: false });
      });
    },
    [pathname, router, searchParams],
  );

  const clearShopQuery = useCallback(
    (options: Pick<UpdateShopQueryOptions, "method"> = {}) => {
      startTransition(() => {
        if (options.method === "push") {
          router.push(pathname, { scroll: false });
          return;
        }

        router.replace(pathname, { scroll: false });
      });
    },
    [pathname, router],
  );

  return {
    clearShopQuery,
    isPending,
    updateShopQuery,
  };
}
