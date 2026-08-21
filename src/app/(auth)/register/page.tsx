import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthPageShell } from "@/features/account/auth-page-shell";
import { RegisterForm } from "@/features/account/auth-forms";
import { getCustomerSession } from "@/lib/account/dal";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create your KEVARO customer account.",
};

export default async function RegisterPage() {
  if (await getCustomerSession()) {
    redirect("/account");
  }

  return (
    <AuthPageShell
      eyebrow="Account"
      title="Create your account."
      description="Keep your details, addresses, and KEVARO orders together."
    >
      <RegisterForm />
    </AuthPageShell>
  );
}
