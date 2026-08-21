"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Body, Button } from "@/components/ui";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  type ForgotPasswordInput,
  type LoginInput,
  type RegisterInput,
  type ResetPasswordInput,
} from "@/lib/account/schemas";
import { AccountField } from "@/features/account/account-field";

async function postForm(path: string, body: unknown) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const result: unknown = await response.json();

  if (!response.ok) {
    const message =
      result &&
      typeof result === "object" &&
      "message" in result &&
      typeof result.message === "string"
        ? result.message
        : "The request could not be completed.";

    throw new Error(message);
  }
}

function getSafeDestination(next: string) {
  return next.startsWith("/") && !next.startsWith("//")
    ? next
    : "/account";
}

export function LoginForm({ next = "/account" }: { next?: string }) {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(input: LoginInput) {
    setServerError("");

    try {
      await postForm("/api/auth/login", input);
      router.replace(getSafeDestination(next));
      router.refresh();
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "Login failed.",
      );
    }
  }

  return (
    <form className="grid gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
      <AccountField
        id="login-email"
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        registration={register("email")}
      />
      <AccountField
        id="login-password"
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        registration={register("password")}
      />
      {serverError ? (
        <p role="alert" className="text-sm leading-6 text-error">
          {serverError}
        </p>
      ) : null}
      <Button
        type="submit"
        size="lg"
        loading={isSubmitting}
        loadingLabel="Signing in"
        className="w-full"
      >
        Sign In
      </Button>
      <div className="flex flex-wrap justify-between gap-3 text-sm">
        <Link
          href="/forgot-password"
          className="underline decoration-border underline-offset-4"
        >
          Forgot password?
        </Link>
        <Link
          href="/register"
          className="underline decoration-border underline-offset-4"
        >
          Create account
        </Link>
      </div>
    </form>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      first_name: "",
      last_name: "",
    },
  });

  async function onSubmit(input: RegisterInput) {
    setServerError("");

    try {
      await postForm("/api/auth/register", input);
      router.replace("/account");
      router.refresh();
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "Registration failed.",
      );
    }
  }

  return (
    <form className="grid gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <AccountField
          id="register-first-name"
          label="First name"
          autoComplete="given-name"
          error={errors.first_name?.message}
          registration={register("first_name")}
        />
        <AccountField
          id="register-last-name"
          label="Last name"
          autoComplete="family-name"
          error={errors.last_name?.message}
          registration={register("last_name")}
        />
      </div>
      <AccountField
        id="register-email"
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        registration={register("email")}
      />
      <AccountField
        id="register-password"
        label="Password"
        type="password"
        autoComplete="new-password"
        error={errors.password?.message}
        registration={register("password")}
      />
      {serverError ? (
        <p role="alert" className="text-sm leading-6 text-error">
          {serverError}
        </p>
      ) : null}
      <Button
        type="submit"
        size="lg"
        loading={isSubmitting}
        loadingLabel="Creating account"
        className="w-full"
      >
        Create Account
      </Button>
      <Body className="text-center text-sm">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-foreground underline decoration-border underline-offset-4"
        >
          Sign in
        </Link>
      </Body>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [serverError, setServerError] = useState("");
  const [isComplete, setIsComplete] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  async function onSubmit(input: ForgotPasswordInput) {
    setServerError("");

    try {
      await postForm("/api/auth/forgot-password", input);
      setIsComplete(true);
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "Request failed.",
      );
    }
  }

  if (isComplete) {
    return (
      <div role="status" className="grid gap-5 text-center">
        <Body className="text-base leading-7">
          If an account exists for that email, password reset instructions
          have been requested.
        </Body>
        <Link
          href="/login"
          className="font-medium text-foreground underline decoration-border underline-offset-4"
        >
          Return to sign in
        </Link>
      </div>
    );
  }

  return (
    <form className="grid gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
      <AccountField
        id="forgot-email"
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        registration={register("email")}
      />
      {serverError ? (
        <p role="alert" className="text-sm leading-6 text-error">
          {serverError}
        </p>
      ) : null}
      <Button
        type="submit"
        size="lg"
        loading={isSubmitting}
        loadingLabel="Requesting reset"
        className="w-full"
      >
        Reset Password
      </Button>
      <Link
        href="/login"
        className="text-center text-sm font-medium underline decoration-border underline-offset-4"
      >
        Return to sign in
      </Link>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token,
      password: "",
      confirm_password: "",
    },
  });

  async function onSubmit(input: ResetPasswordInput) {
    setServerError("");

    try {
      await postForm("/api/auth/reset-password", input);
      router.replace("/login?reset=complete");
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "Password reset failed.",
      );
    }
  }

  return (
    <form className="grid gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
      <input type="hidden" {...register("token")} />
      <AccountField
        id="reset-password"
        label="New password"
        type="password"
        autoComplete="new-password"
        error={errors.password?.message}
        registration={register("password")}
      />
      <AccountField
        id="reset-confirm-password"
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        error={errors.confirm_password?.message}
        registration={register("confirm_password")}
      />
      {serverError ? (
        <p role="alert" className="text-sm leading-6 text-error">
          {serverError}
        </p>
      ) : null}
      <Button
        type="submit"
        size="lg"
        loading={isSubmitting}
        loadingLabel="Updating password"
        className="w-full"
      >
        Update Password
      </Button>
    </form>
  );
}
