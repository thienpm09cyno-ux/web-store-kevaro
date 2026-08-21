import Image from "next/image";

import { cn } from "@/lib/utils";

const logoWidth = 430;
const logoHeight = 109;
const logoAlt = "KEVARO Streetwear";
const logoSizes =
  "(min-width: 1024px) 180px, (min-width: 768px) 155px, 132px";

type BrandLogoProps = {
  className?: string;
  preload?: boolean;
};

export function BrandLogo({
  className,
  preload = false,
}: BrandLogoProps) {
  const imageClassName = cn("h-auto w-full object-contain", className);

  return (
    <>
      <Image
        src="/images/brand/kevaro-logo-light.png"
        width={logoWidth}
        height={logoHeight}
        alt={logoAlt}
        sizes={logoSizes}
        preload={preload}
        className={cn(imageClassName, "block [html.dark_&]:hidden")}
      />
      <Image
        src="/images/brand/kevaro-logo-dark.png"
        width={logoWidth}
        height={logoHeight}
        alt={logoAlt}
        sizes={logoSizes}
        loading={preload ? "eager" : "lazy"}
        className={cn(imageClassName, "hidden [html.dark_&]:block")}
      />
    </>
  );
}
