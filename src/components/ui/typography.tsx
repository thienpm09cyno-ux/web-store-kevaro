import type { ElementType, HTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

type TypographyProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  children: ReactNode;
};

const typographyVariants = {
  display:
    "font-display text-5xl font-semibold leading-none tracking-normal text-balance text-foreground sm:text-6xl lg:text-7xl",
  heading:
    "font-display text-3xl font-semibold leading-tight tracking-normal text-balance text-foreground sm:text-4xl lg:text-5xl",
  title:
    "font-display text-xl font-medium leading-snug tracking-normal text-pretty text-foreground sm:text-2xl",
  body: "text-base leading-7 tracking-normal text-muted-foreground sm:text-lg sm:leading-8",
  caption: "text-sm leading-6 tracking-normal text-muted-foreground",
} as const;

function Typography({
  as: Component = "p",
  className,
  children,
  variant,
  ...props
}: TypographyProps & { variant: keyof typeof typographyVariants }) {
  return (
    <Component className={cn(typographyVariants[variant], className)} {...props}>
      {children}
    </Component>
  );
}

export function Display({ as = "h1", ...props }: TypographyProps) {
  return <Typography as={as} variant="display" {...props} />;
}

export function Heading({ as = "h2", ...props }: TypographyProps) {
  return <Typography as={as} variant="heading" {...props} />;
}

export function Title({ as = "h3", ...props }: TypographyProps) {
  return <Typography as={as} variant="title" {...props} />;
}

export function Body({ as = "p", ...props }: TypographyProps) {
  return <Typography as={as} variant="body" {...props} />;
}

export function Caption({ as = "p", ...props }: TypographyProps) {
  return <Typography as={as} variant="caption" {...props} />;
}
