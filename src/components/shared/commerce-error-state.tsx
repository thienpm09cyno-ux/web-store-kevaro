import { TriangleAlert } from "lucide-react";

import { Body, Title } from "@/components/ui";

type CommerceErrorStateProps = {
  title: string;
  description: string;
};

export function CommerceErrorState({
  title,
  description,
}: CommerceErrorStateProps) {
  return (
    <section
      role="alert"
      aria-labelledby="commerce-error-title"
      className="grid min-h-80 place-items-center border border-border bg-surface px-6 py-16 text-center"
    >
      <div className="mx-auto grid max-w-md justify-items-center gap-5">
        <span
          className="inline-flex size-12 items-center justify-center rounded-md border border-border bg-surface-muted text-muted-foreground"
          aria-hidden="true"
        >
          <TriangleAlert className="size-5" />
        </span>
        <div className="grid gap-3">
          <Title id="commerce-error-title" as="h2">
            {title}
          </Title>
          <Body className="text-base leading-7">{description}</Body>
        </div>
      </div>
    </section>
  );
}
