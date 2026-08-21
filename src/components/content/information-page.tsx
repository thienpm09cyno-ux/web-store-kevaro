import type { Metadata } from "next";

import { Container, Section } from "@/components/layout";
import { Badge, Body, PageTitle, Title } from "@/components/ui";
import type { InformationPageContent } from "@/lib/information-pages";
import { createPageMetadata } from "@/lib/seo";

export function createInformationMetadata({
  title,
  description,
}: InformationPageContent, path: string): Metadata {
  return createPageMetadata({
    title,
    description,
    path,
  });
}

export function InformationPage({
  eyebrow,
  title,
  description,
  sections,
}: InformationPageContent) {
  return (
    <>
      <Section spacing="compact" className="border-b border-border pt-12 sm:pt-16">
        <Container>
          <PageTitle
            eyebrow={<Badge variant="muted">{eyebrow}</Badge>}
            title={title}
            description={description}
          />
        </Container>
      </Section>

      <Section spacing="compact">
        <Container className="max-w-4xl">
          <div className="divide-y divide-border border-y border-border">
            {sections.map((section) => (
              <section
                key={section.title}
                aria-labelledby={`section-${section.id}`}
                className="grid gap-5 py-8 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] sm:gap-10 sm:py-10"
              >
                <Title
                  id={`section-${section.id}`}
                  as="h2"
                  className="text-lg sm:text-xl"
                >
                  {section.title}
                </Title>
                <div className="grid gap-4">
                  {section.paragraphs?.map((paragraph) => (
                    <Body key={paragraph} className="text-base leading-7">
                      {paragraph}
                    </Body>
                  ))}
                  {section.items ? (
                    <ul className="grid gap-3 text-base leading-7 text-muted-foreground">
                      {section.items.map((item) => (
                        <li key={item} className="border-l border-border pl-4">
                          {item}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </section>
            ))}
          </div>
        </Container>
      </Section>
    </>
  );
}
