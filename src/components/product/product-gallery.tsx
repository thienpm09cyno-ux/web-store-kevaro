"use client";

import type { KeyboardEvent } from "react";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Maximize2 } from "lucide-react";

import type { CommerceImage } from "@/lib/commerce/types";
import { cn } from "@/lib/utils";

type ProductGalleryProps = {
  images: CommerceImage[];
  productName: string;
};

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const thumbnailRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedImage = images[selectedIndex] ?? images[0];

  useEffect(() => {
    if (!isZoomed) {
      return;
    }

    function handleEscape(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        setIsZoomed(false);
      }
    }

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isZoomed]);

  function selectImage(index: number) {
    setSelectedIndex(index);
    setIsZoomed(false);
  }

  function moveThumbnailFocus(index: number) {
    const nextIndex = (index + images.length) % images.length;

    selectImage(nextIndex);
    thumbnailRefs.current[nextIndex]?.focus();
  }

  function handleThumbnailKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      moveThumbnailFocus(index + 1);
    }

    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      moveThumbnailFocus(index - 1);
    }
  }

  return (
    <section
      aria-label={`${productName} image gallery`}
      className="grid gap-4 lg:sticky lg:top-28 lg:self-start"
    >
      <button
        type="button"
        aria-label="Zoom product image"
        aria-pressed={isZoomed}
        onClick={() => setIsZoomed((value) => !value)}
        className="group relative aspect-[3/4] w-full overflow-hidden rounded-lg border border-border bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:aspect-[4/5]"
      >
        <Image
          src={selectedImage.url}
          alt={selectedImage.alt}
          fill
          preload={selectedIndex === 0}
          sizes="(max-width: 767px) 100vw, (max-width: 1023px) 88vw, 48vw"
          className={cn(
            "object-cover transition-transform duration-slow motion-reduce:transition-none",
            isZoomed
              ? "scale-125 cursor-zoom-out"
              : "cursor-zoom-in group-hover:scale-[1.02]",
          )}
        />
        <span className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-md border border-border bg-background/90 px-3 py-2 text-xs font-medium text-foreground shadow-sm">
          <Maximize2 className="size-3.5" aria-hidden="true" />
          {isZoomed ? "Zoomed" : "Zoom"}
        </span>
      </button>

      <div
        className="grid grid-cols-3 gap-3"
        aria-label="Product image thumbnails"
      >
        {images.map((image, index) => {
          const isSelected = index === selectedIndex;

          return (
            <button
              key={image.id}
              ref={(node) => {
                thumbnailRefs.current[index] = node;
              }}
              type="button"
              aria-label={`Show ${image.label.toLowerCase()} image of ${productName}`}
              aria-current={isSelected ? "true" : undefined}
              onClick={() => selectImage(index)}
              onKeyDown={(event) => handleThumbnailKeyDown(event, index)}
              className={cn(
                "relative aspect-[4/5] overflow-hidden rounded-md border bg-surface-muted transition-colors duration-standard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                isSelected ? "border-primary" : "border-border hover:border-border-strong",
              )}
            >
              <Image
                src={image.url}
                alt=""
                fill
                loading="lazy"
                sizes="(max-width: 1023px) 30vw, 14vw"
                className="object-cover"
              />
              <span className="absolute inset-x-2 bottom-2 rounded-sm bg-background/90 px-2 py-1 text-xs font-medium leading-none text-foreground">
                {image.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
