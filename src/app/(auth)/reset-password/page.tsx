import type { Metadata } from "next";

import { AuthPageShell } from "@/features/account/auth-page-shell";
import { ResetPasswordForm } from "@/features/account/auth-forms";

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Choose a new password for your KEVARO account.",
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const query = await searchParams;
  const token = typeof query.token === "string" ? query.token : "";

  return (
    <AuthPageShell
      eyebrow="Account"
      title="Choose a new password."
      description="Set a new password for your KEVARO account."
    >
      {token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <p role="alert" className="text-center text-sm leading-6 text-error">
          This password reset link is incomplete.
        </p>
      )}
    </AuthPageShell>
  );
}
