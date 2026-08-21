import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { createShopHrefFromFilters } from "@/lib/shop-url";
import { cn } from "@/lib/utils";
import type { ShopFilters } from "@/types/shop";

type PaginationProps = {
  currentPage: number;
  filters: ShopFilters;
  pathname?: string;
  totalPages: number;
};

type PageItem = number | "ellipsis-start" | "ellipsis-end";

const baseControlClassName =
  "inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-md border border-border px-3 text-sm font-medium text-foreground transition-colors duration-standard hover:border-border-strong hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function getPageItems(currentPage: number, totalPages: number) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set<number>([
    1,
    2,
    currentPage - 1,
    currentPage,
    currentPage + 1,
    totalPages - 1,
    totalPages,
  ]);

  const orderedPages = Array.from(pages)
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);

  const pageItems: PageItem[] = [];

  for (let index = 0; index < orderedPages.length; index += 1) {
    const page = orderedPages[index];
    const previousPage = orderedPages[index - 1];

    if (previousPage && page - previousPage > 1) {
      pageItems.push(page < currentPage ? "ellipsis-start" : "ellipsis-end");
    }

    pageItems.push(page);
  }

  return pageItems;
}

function createPageHref(
  pathname: string,
  filters: ShopFilters,
  page: number,
) {
  return createShopHrefFromFilters(
    pathname,
    filters,
    { page },
    { resetPage: false },
  );
}

export function Pagination({
  currentPage,
  filters,
  pathname = "/shop",
  totalPages,
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const hasPreviousPage = currentPage > 1;
  const hasNextPage = currentPage < totalPages;
  const pageItems = getPageItems(currentPage, totalPages);

  return (
    <nav
      className="flex flex-wrap items-center justify-center gap-2 pt-4"
      aria-label="Product pagination"
    >
      {hasPreviousPage ? (
        <Link
          href={createPageHref(pathname, filters, currentPage - 1)}
          className={baseControlClassName}
          aria-label={`Go to page ${currentPage - 1}`}
          scroll={false}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Previous</span>
        </Link>
      ) : (
        <span
          className={cn(baseControlClassName, "opacity-45")}
          aria-disabled="true"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Previous</span>
        </span>
      )}

      {pageItems.map((pageItem) =>
        typeof pageItem === "number" ? (
          <Link
            key={pageItem}
            href={createPageHref(pathname, filters, pageItem)}
            aria-label={`Go to page ${pageItem}`}
            aria-current={pageItem === currentPage ? "page" : undefined}
            scroll={false}
            className={cn(
              baseControlClassName,
              pageItem === currentPage &&
                "border-primary bg-primary text-primary-foreground hover:bg-primary",
            )}
          >
            {pageItem}
          </Link>
        ) : (
          <span
            key={pageItem}
            className="inline-flex h-10 min-w-10 items-center justify-center text-sm text-muted-foreground"
            aria-hidden="true"
          >
            ...
          </span>
        ),
      )}

      {hasNextPage ? (
        <Link
          href={createPageHref(pathname, filters, currentPage + 1)}
          className={baseControlClassName}
          aria-label={`Go to page ${currentPage + 1}`}
          scroll={false}
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      ) : (
        <span
          className={cn(baseControlClassName, "opacity-45")}
          aria-disabled="true"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}
