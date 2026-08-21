import { Container, Section } from "@/components/layout";

function SkeletonBlock({ className }: { className: string }) {
  return (
    <div
      className={className}
      aria-hidden="true"
    />
  );
}

export default function Loading() {
  return (
    <Section spacing="compact" aria-label="Loading product">
      <Container className="grid gap-8">
        <p className="sr-only">Loading product details.</p>
        <SkeletonBlock className="h-6 w-56 rounded-sm bg-surface-muted" />
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(340px,0.72fr)] lg:gap-12 xl:gap-16">
          <div className="grid gap-4">
            <SkeletonBlock className="aspect-[4/5] w-full rounded-lg bg-surface-muted" />
            <div className="grid grid-cols-3 gap-3">
              <SkeletonBlock className="aspect-[4/5] rounded-md bg-surface-muted" />
              <SkeletonBlock className="aspect-[4/5] rounded-md bg-surface-muted" />
              <SkeletonBlock className="aspect-[4/5] rounded-md bg-surface-muted" />
            </div>
          </div>
          <div className="grid content-start gap-6">
            <SkeletonBlock className="h-6 w-28 rounded-sm bg-surface-muted" />
            <SkeletonBlock className="h-16 w-full max-w-xl rounded-sm bg-surface-muted" />
            <SkeletonBlock className="h-7 w-24 rounded-sm bg-surface-muted" />
            <SkeletonBlock className="h-24 w-full rounded-sm bg-surface-muted" />
            <SkeletonBlock className="h-24 w-full rounded-sm bg-surface-muted" />
            <SkeletonBlock className="h-12 w-full rounded-md bg-surface-muted" />
          </div>
        </div>
      </Container>
    </Section>
  );
}
