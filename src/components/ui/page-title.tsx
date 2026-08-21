import type { HTMLAttributes, ReactNode } from "react";

import { Body, Display } from "@/components/ui/typography";
import { cn } from "@/lib/utils";

type PageTitleProps = HTMLAttributes<HTMLElement> & {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
};

const alignments = {
  left: "items-start text-left",
  center: "mx-auto items-center text-center",
} as const;

export function PageTitle({
  eyebrow,
  title,
  description,
  align = "left",
  className,
  ...props
}: PageTitleProps) {
  return (
    <header
      className={cn("flex max-w-4xl flex-col gap-6", alignments[align], className)}
      {...props}
    >
      {eyebrow ? <div className="flex items-center gap-3">{eyebrow}</div> : null}
      <Display>{title}</Display>
      {description ? <Body className="max-w-2xl text-balance">{description}</Body> : null}
    </header>
  );
}
