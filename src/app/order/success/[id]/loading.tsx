import { Container, Section } from "@/components/layout";

export default function OrderSuccessLoading() {
  return (
    <Section spacing="compact" className="pt-12 sm:pt-16">
      <Container>
        <div
          aria-label="Loading order confirmation"
          aria-busy="true"
          className="mx-auto grid max-w-2xl justify-items-center border-y border-border py-12"
        >
          <div className="h-6 w-28 rounded-sm bg-surface-muted" />
          <div className="mt-5 h-8 w-72 max-w-full rounded-sm bg-surface-muted" />
          <div className="mt-4 h-14 w-full rounded-sm bg-surface-muted" />
          <div className="mt-8 h-11 w-40 rounded-md bg-surface-muted" />
        </div>
      </Container>
    </Section>
  );
}
