import { Search } from "lucide-react";

import {
  headerActionClassName,
  headerActionIconClassName,
} from "@/components/layout/header-action-styles";
import { cn } from "@/lib/utils";

type SearchTriggerProps = {
  showLabel?: boolean;
  className?: string;
};

export function SearchTrigger({
  showLabel = false,
  className,
}: SearchTriggerProps) {
  return (
    <button
      type="button"
      aria-label="Search"
      className={cn(
        headerActionClassName,
        showLabel && "h-11 w-full justify-start gap-3 px-3",
        className,
      )}
    >
      <Search className={headerActionIconClassName} aria-hidden="true" />
      {showLabel ? <span>Search</span> : null}
    </button>
  );
}
