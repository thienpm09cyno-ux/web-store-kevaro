"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui";
import { AccountField } from "@/features/account/account-field";
import {
  profileSchema,
  type ProfileInput,
} from "@/lib/account/schemas";
import type { CommerceCustomer } from "@/lib/commerce/types";

export function ProfileForm({
  customer,
}: {
  customer: CommerceCustomer;
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      first_name: customer.first_name,
      last_name: customer.last_name,
      phone: customer.phone,
      company_name: customer.company_name,
    },
  });

  async function onSubmit(input: ProfileInput) {
    setMessage("");
    setServerError("");

    try {
      const response = await fetch("/api/account/profile", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(input),
      });
      const result: unknown = await response.json();

      if (!response.ok) {
        throw new Error(
          result &&
          typeof result === "object" &&
          "message" in result &&
          typeof result.message === "string"
            ? result.message
            : "Profile update failed.",
        );
      }

      setMessage("Profile updated.");
      router.refresh();
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "Profile update failed.",
      );
    }
  }

  return (
    <form
      className="grid max-w-2xl gap-5"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <AccountField
          id="profile-first-name"
          label="First name"
          autoComplete="given-name"
          error={errors.first_name?.message}
          registration={register("first_name")}
        />
        <AccountField
          id="profile-last-name"
          label="Last name"
          autoComplete="family-name"
          error={errors.last_name?.message}
          registration={register("last_name")}
        />
      </div>
      <AccountField
        id="profile-email"
        label="Email"
        type="email"
        value={customer.email}
        disabled
        readOnly
      />
      <AccountField
        id="profile-phone"
        label="Phone"
        type="tel"
        autoComplete="tel"
        error={errors.phone?.message}
        registration={register("phone")}
      />
      <AccountField
        id="profile-company"
        label="Company"
        autoComplete="organization"
        error={errors.company_name?.message}
        registration={register("company_name")}
      />
      {serverError ? (
        <p role="alert" className="text-sm leading-6 text-error">
          {serverError}
        </p>
      ) : null}
      {message ? (
        <p role="status" className="text-sm leading-6 text-success">
          {message}
        </p>
      ) : null}
      <Button
        type="submit"
        size="lg"
        loading={isSubmitting}
        loadingLabel="Saving profile"
        className="w-full sm:w-fit"
      >
        Save Profile
      </Button>
    </form>
  );
}
