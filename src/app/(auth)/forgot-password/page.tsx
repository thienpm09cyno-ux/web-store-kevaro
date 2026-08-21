import type { Metadata } from "next";

import { AuthPageShell } from "@/features/account/auth-page-shell";
import { ForgotPasswordForm } from "@/features/account/auth-forms";

export const metadata: Metadata = {
  title: "Forgot Password",
  description: "Request a password reset for your KEVARO account.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthPageShell
      eyebrow="Account"
      title="Reset your password."
      description="Enter the email associated with your KEVARO account."
    >
      <ForgotPasswordForm />
    </AuthPageShell>
  );
}
