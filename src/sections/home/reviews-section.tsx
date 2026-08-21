import { Container, Section } from "@/components/layout";
import { CatalogEmptyState } from "@/components/shared/catalog-empty-state";
import { Badge, Body, Heading } from "@/components/ui";
import { commerce } from "@/lib/commerce/client";
import type { CommerceProductReview } from "@/lib/commerce/types";

export async function ReviewsSection() {
  let reviews: CommerceProductReview[] = [];
  let catalogUnavailable = false;

  try {
    const response = await commerce.products.list();
    reviews = response.products
      .flatMap(
        (product) =>
          product.metadata.review_summary?.sample_reviews ?? [],
      )
      .slice(0, 3);
  } catch {
    catalogUnavailable = true;
  }

  return (
    <Section
      aria-labelledby="reviews"
      className="border-y border-border bg-surface-muted"
    >
      <Container className="grid gap-12">
        <div className="max-w-3xl">
          <Badge variant="muted">Customer feedback</Badge>
          <Heading id="reviews" className="mt-5">
            Notes on fit, feel, and daily wear.
          </Heading>
        </div>

        {reviews.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-3">
            {reviews.map((review, index) => (
              <figure
                key={`${review.author}-${index}`}
                className="rounded-lg border border-border bg-surface p-6"
              >
                <blockquote>
                  <Body className="text-base leading-7 text-foreground">
                    &ldquo;{review.quote}&rdquo;
                  </Body>
                </blockquote>
                <figcaption className="mt-6 text-sm text-muted-foreground">
                  <cite className="not-italic text-foreground">
                    {review.author}
                  </cite>
                  {review.context ? ` / ${review.context}` : null}
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <CatalogEmptyState
            isError={catalogUnavailable}
            message={
              catalogUnavailable
                ? "Customer reviews could not be loaded right now."
                : "Customer reviews will appear here when they are available."
            }
          />
        )}
      </Container>
    </Section>
  );
}
