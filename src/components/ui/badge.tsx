import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "outline" | "muted" | "success";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
};

const badgeVariants: Record<BadgeVariant, string> = {
  default: "border-border bg-surface text-foreground",
  outline: "border-border-strong bg-transparent text-foreground",
  muted: "border-border bg-surface-muted text-muted-foreground",
  success: "border-success/25 bg-success-subtle text-success",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center rounded-sm border px-2.5 py-1 text-xs font-medium leading-none tracking-normal",
        badgeVariants[variant],
        className,
      )}
      {...props}
    />
  );
}
