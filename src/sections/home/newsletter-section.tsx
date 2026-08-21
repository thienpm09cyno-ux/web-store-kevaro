"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Container, Section } from "@/components/layout";
import { Body, Button, Heading } from "@/components/ui";
import { cn } from "@/lib/utils";

const newsletterSchema = z.object({
  email: z.email("Enter a valid email address."),
});

type NewsletterValues = z.infer<typeof newsletterSchema>;

export function NewsletterSection() {
  const [isReadyForIntegration, setIsReadyForIntegration] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterValues>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: {
      email: "",
    },
  });

  async function onSubmit() {
    await new Promise((resolve) => window.setTimeout(resolve, 250));
    setIsReadyForIntegration(true);
  }

  const emailError = errors.email?.message;

  return (
    <Section
      aria-labelledby="newsletter"
      spacing="spacious"
      className="border-t border-border bg-surface-muted"
    >
      <Container>
        <div className="grid gap-8 rounded-lg border border-border bg-surface p-6 shadow-sm sm:p-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:p-12">
          <div>
            <Heading id="newsletter">Stories worth wearing.</Heading>
            <Body className="mt-5">
              New releases, campaign notes, and early access-delivered
              occasionally.
            </Body>
          </div>

          <form
            className="grid gap-4"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            <div className="grid gap-2">
              <label
                htmlFor="newsletter-email"
                className="text-sm font-medium text-foreground"
              >
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={emailError ? "true" : "false"}
                aria-describedby={
                  emailError
                    ? "newsletter-email-error"
                    : isReadyForIntegration
                      ? "newsletter-success"
                      : undefined
                }
                className={cn(
                  "h-12 w-full rounded-md border border-input bg-background px-4 text-base text-foreground transition-colors duration-standard placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  emailError && "border-error",
                )}
                disabled={isSubmitting || isReadyForIntegration}
                {...register("email")}
              />
              {emailError ? (
                <p id="newsletter-email-error" className="text-sm text-error">
                  {emailError}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                type="submit"
                loading={isSubmitting}
                disabled={isReadyForIntegration}
              >
                Join the List
              </Button>
              {isReadyForIntegration ? (
                <p id="newsletter-success" className="text-sm text-success">
                  Thanks - the form is ready for email integration.
                </p>
              ) : null}
            </div>
          </form>
        </div>
      </Container>
    </Section>
  );
}
