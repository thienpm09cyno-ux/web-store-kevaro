import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthPageShell } from "@/features/account/auth-page-shell";
import { LoginForm } from "@/features/account/auth-forms";
import { getCustomerSession } from "@/lib/account/dal";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your KEVARO account.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    next?: string | string[];
    reset?: string | string[];
  }>;
}) {
  const query = await searchParams;
  const next = typeof query.next === "string" ? query.next : "/account";
  const session = await getCustomerSession();

  if (session) {
    redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/account");
  }

  return (
    <AuthPageShell
      eyebrow="Account"
      title="Welcome back."
      description={
        query.reset === "complete"
          ? "Your password has been updated. Sign in with your new password."
          : "Sign in to manage your profile, addresses, and orders."
      }
    >
      <LoginForm next={next} />
    </AuthPageShell>
  );
}
