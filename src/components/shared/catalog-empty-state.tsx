import { Body } from "@/components/ui";
import { cn } from "@/lib/utils";

type CatalogEmptyStateProps = {
  message: string;
  isError?: boolean;
  className?: string;
};

export function CatalogEmptyState({
  message,
  isError = false,
  className,
}: CatalogEmptyStateProps) {
  return (
    <div
      role={isError ? "alert" : "status"}
      className={cn(
        "grid min-h-40 place-items-center border border-border bg-surface p-8 text-center",
        className,
      )}
    >
      <Body className="max-w-md text-base leading-7">{message}</Body>
    </div>
  );
}
