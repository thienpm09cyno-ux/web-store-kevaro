import Image from "next/image";
import Link from "next/link";

import { Container, Section } from "@/components/layout";
import { CatalogEmptyState } from "@/components/shared/catalog-empty-state";
import { Badge, Body, Heading, Title } from "@/components/ui";
import { commerce } from "@/lib/commerce/client";
import type { CommerceCollection } from "@/lib/commerce/types";
import { cn } from "@/lib/utils";

export async function FeaturedCollectionsSection() {
  let collections: CommerceCollection[] = [];
  let catalogUnavailable = false;

  try {
    const response = await commerce.collections.list();
    collections = [...response.collections].sort(
      (first, second) =>
        Number(Boolean(second.metadata.product_count)) -
        Number(Boolean(first.metadata.product_count)),
    );
  } catch {
    catalogUnavailable = true;
  }

  return (
    <Section
      aria-labelledby="featured-collections"
      className="border-y border-border bg-surface-muted"
    >
      <Container className="grid gap-12">
        <div className="max-w-3xl">
          <Badge variant="muted">Collections</Badge>
          <Heading id="featured-collections" className="mt-5">
            Built around the pieces people reach for first.
          </Heading>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          {catalogUnavailable ? (
            <CatalogEmptyState
              isError
              message="Collections could not be loaded right now."
              className="lg:col-span-2"
            />
          ) : collections.length === 0 ? (
            <CatalogEmptyState
              message="No published collections are available yet."
              className="lg:col-span-2"
            />
          ) : (
            collections.map((collection, index) => {
              const thumbnail = collection.thumbnail;
              const hasProducts =
                Boolean(collection.metadata.product_count) &&
                Boolean(thumbnail);

              if (!hasProducts || !thumbnail) {
                return (
                  <CatalogEmptyState
                    key={collection.id}
                    message={`${collection.title} does not have any published products yet.`}
                    className={cn(index === 0 && "lg:row-span-2")}
                  />
                );
              }

              return (
                <Link
                  key={collection.id}
                  href={collection.metadata.href}
                  className={cn(
                    "group grid overflow-hidden rounded-lg border border-border bg-surface shadow-sm transition-colors duration-standard hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    index === 0 && "lg:row-span-2",
                  )}
                >
                  <div
                    className={cn(
                      "relative aspect-[5/4] overflow-hidden bg-surface-muted",
                      index === 0 && "lg:aspect-[5/5]",
                    )}
                  >
                    <Image
                      src={thumbnail}
                      alt={collection.metadata.alt}
                      fill
                      sizes={
                        index === 0
                          ? "(max-width: 1023px) 100vw, 58vw"
                          : "(max-width: 1023px) 100vw, 38vw"
                      }
                      loading="lazy"
                      className="object-cover transition-transform duration-slow group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  </div>
                  <div className="grid gap-3 p-5 sm:p-6">
                    <Title>{collection.title}</Title>
                    <Body className="text-base leading-7">
                      {collection.description}
                    </Body>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </Container>
    </Section>
  );
}
