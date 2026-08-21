import Image from "next/image";

import { Container, Section } from "@/components/layout";
import { Badge, Body, Heading } from "@/components/ui";

const galleryImages = [
  {
    src: "/images/campaign/gallery-01.svg",
    alt: "Abstract outfit composition with a black graphic tee and light trouser forms.",
  },
  {
    src: "/images/campaign/gallery-02.svg",
    alt: "Folded neutral T-shirts stacked in an editorial arrangement.",
  },
  {
    src: "/images/campaign/gallery-03.svg",
    alt: "Close crop abstraction of a graphic tee print on cotton fabric.",
  },
  {
    src: "/images/campaign/gallery-04.svg",
    alt: "Minimal layered outfit layout with white tee and dark outerwear forms.",
  },
  {
    src: "/images/campaign/gallery-05.svg",
    alt: "Dark monochrome apparel composition with a structured tee silhouette.",
  },
  {
    src: "/images/campaign/gallery-06.svg",
    alt: "Abstract folded fabric forms in black, white, and neutral tones.",
  },
] as const;

export function GallerySection() {
  return (
    <Section aria-labelledby="gallery">
      <Container className="grid gap-12">
        <div className="max-w-2xl">
          <Badge variant="outline">Gallery</Badge>
          <Heading id="gallery" className="mt-5">
            Worn Your Way.
          </Heading>
          <Body className="mt-5">Everyday looks, individual stories.</Body>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:gap-4">
          {galleryImages.map((image) => (
            <div
              key={image.src}
              className="relative aspect-[4/5] overflow-hidden rounded-lg border border-border bg-surface-muted"
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 33vw"
                className="object-cover"
                loading="lazy"
                unoptimized
              />
            </div>
          ))}
        </div>
      </Container>
    </Section>
  );
}
