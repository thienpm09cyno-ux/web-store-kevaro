"use client";

import type {
  InputHTMLAttributes,
  ReactNode,
} from "react";
import type { UseFormRegisterReturn } from "react-hook-form";

import { cn } from "@/lib/utils";

export const accountFieldClassName =
  "h-12 w-full rounded-md border border-input bg-background px-4 text-base text-foreground transition-colors duration-standard placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60";

export function AccountField({
  id,
  label,
  error,
  registration,
  className,
  ...props
}: {
  id: string;
  label: ReactNode;
  error?: string;
  registration?: UseFormRegisterReturn;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "id">) {
  const errorId = `${id}-error`;

  return (
    <div className={cn("grid gap-2", className)}>
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={error ? errorId : undefined}
        className={cn(accountFieldClassName, error && "border-error")}
        {...props}
        {...(registration ?? {})}
      />
      {error ? (
        <p id={errorId} className="text-sm leading-6 text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
