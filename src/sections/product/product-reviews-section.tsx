import { Container, Section } from "@/components/layout";
import { Badge, Button, Heading } from "@/components/ui";
import type { CommerceProduct } from "@/lib/commerce/types";

type ProductReviewsSectionProps = {
  product: CommerceProduct;
};

export function ProductReviewsSection({
  product,
}: ProductReviewsSectionProps) {
  const reviewSummary = product.metadata.review_summary;

  if (!reviewSummary) {
    return null;
  }

  return (
    <Section spacing="compact" className="border-t border-border">
      <Container className="grid gap-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="grid gap-3">
            <Badge variant="muted">Sample customer feedback</Badge>
            <Heading>Customer Notes</Heading>
          </div>
          <p className="text-sm leading-6 text-muted-foreground">
            Sample rating{" "}
            <span className="font-medium text-foreground">
              {reviewSummary.average_rating.toFixed(1)} / 5
            </span>{" "}
            from {reviewSummary.review_count} notes.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {reviewSummary.sample_reviews.slice(0, 3).map((review, index) => (
            <figure
              key={`${review.author}-${index}`}
              className="grid gap-4 border-t border-border pt-5"
            >
              <blockquote className="text-base leading-7 text-foreground">
                &quot;{review.quote}&quot;
              </blockquote>
              <figcaption className="text-sm leading-6 text-muted-foreground">
                <cite className="not-italic">{review.author}</cite>
                {review.context ? `, ${review.context}` : null}
              </figcaption>
            </figure>
          ))}
        </div>

        <Button variant="outline" className="w-fit" disabled>
          View All Reviews
        </Button>
      </Container>
    </Section>
  );
}
