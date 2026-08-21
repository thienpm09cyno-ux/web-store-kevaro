import type { ElementType, HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type SectionSpacing = "compact" | "default" | "spacious";

type SectionProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  spacing?: SectionSpacing;
};

const spacingVariants: Record<SectionSpacing, string> = {
  compact: "py-12 sm:py-14 lg:py-16",
  default: "py-16 sm:py-20 lg:py-24",
  spacious: "py-20 sm:py-28 lg:py-32",
};

export function Section({
  as: Component = "section",
  className,
  spacing = "default",
  ...props
}: SectionProps) {
  return (
    <Component
      className={cn("w-full bg-background text-foreground", spacingVariants[spacing], className)}
      {...props}
    />
  );
}
