"use client";

import type {
  CommerceProductColor,
  CommerceProductColorValue,
} from "@/lib/commerce/types";
import { PRODUCT_COLOR_SWATCH_CLASSES } from "@/lib/product-filters";
import { cn } from "@/lib/utils";

type ColorSelectorProps = {
  colors: CommerceProductColor[];
  selectedColor: CommerceProductColorValue;
  onChange: (color: CommerceProductColorValue) => void;
};

export function ColorSelector({
  colors,
  selectedColor,
  onChange,
}: ColorSelectorProps) {
  const selectedColorName =
    colors.find((color) => color.value === selectedColor)?.name ?? colors[0]?.name;

  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-medium leading-none text-foreground">
        Color
      </legend>
      {selectedColorName ? (
        <p className="text-sm leading-6 text-muted-foreground">
          Selected: <span className="text-foreground">{selectedColorName}</span>
        </p>
      ) : null}
      <div
        className="flex flex-wrap items-center gap-2"
        role="radiogroup"
        aria-label="Color"
        aria-required="true"
      >
        {colors.map((color) => {
          const isSelected = color.value === selectedColor;

          return (
            <label
              key={color.value}
              className={cn(
                "group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-border bg-background px-3 text-sm text-muted-foreground transition-colors duration-standard hover:border-border-strong hover:text-foreground focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background",
                isSelected && "border-foreground text-foreground",
              )}
            >
              <input
                type="radio"
                name="color"
                value={color.value}
                checked={isSelected}
                aria-label={color.name}
                onChange={() => onChange(color.value)}
                className="sr-only"
              />
              <span
                className={cn(
                  "flex size-5 items-center justify-center border border-transparent transition-colors duration-standard",
                )}
                aria-hidden="true"
              >
                <span
                  className={cn(
                    "size-4 border border-border-strong",
                    PRODUCT_COLOR_SWATCH_CLASSES[color.value] ??
                      "bg-gray-400",
                  )}
                />
              </span>
              <span>{color.name}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
