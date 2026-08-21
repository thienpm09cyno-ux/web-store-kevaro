import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type ContainerProps = HTMLAttributes<HTMLDivElement> & {
  padded?: boolean;
};

export function Container({
  className,
  padded = true,
  ...props
}: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-kevaro",
        padded && "px-page",
        className,
      )}
      {...props}
    />
  );
}
