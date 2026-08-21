"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";

import { Body, Button, Title } from "@/components/ui";
import {
  AccountField,
  accountFieldClassName,
} from "@/features/account/account-field";
import {
  addressSchema,
  type AddressInput,
} from "@/lib/account/schemas";
import type { CommerceCustomerAddress } from "@/lib/commerce/types";

const emptyAddress: AddressInput = {
  address_name: "",
  first_name: "",
  last_name: "",
  company: "",
  phone: "",
  address_1: "",
  address_2: "",
  city: "",
  province: "",
  postal_code: "",
  country_code: "us",
  is_default_shipping: false,
  is_default_billing: false,
};

function AddressForm({
  address,
  onDone,
}: {
  address?: CommerceCustomerAddress;
  onDone: () => void;
}) {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const defaultValues: AddressInput = address
    ? {
        address_name: address.address_name,
        first_name: address.first_name,
        last_name: address.last_name,
        company: address.company,
        phone: address.phone,
        address_1: address.address_1,
        address_2: address.address_2,
        city: address.city,
        province: address.province,
        postal_code: address.postal_code,
        country_code: "us",
        is_default_shipping: address.is_default_shipping,
        is_default_billing: address.is_default_billing,
      }
    : emptyAddress;
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AddressInput>({
    resolver: zodResolver(addressSchema),
    defaultValues,
  });

  async function onSubmit(input: AddressInput) {
    setServerError("");

    try {
      const response = await fetch(
        address
          ? `/api/account/addresses/${encodeURIComponent(address.id)}`
          : "/api/account/addresses",
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(input),
        },
      );
      const result: unknown = await response.json();

      if (!response.ok) {
        throw new Error(
          result &&
          typeof result === "object" &&
          "message" in result &&
          typeof result.message === "string"
            ? result.message
            : "Address could not be saved.",
        );
      }

      onDone();
      router.refresh();
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "Address could not be saved.",
      );
    }
  }

  return (
    <form
      className="grid gap-5 border-y border-border py-6"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <AccountField
        id={`address-name-${address?.id ?? "new"}`}
        label="Address name"
        placeholder="Home"
        error={errors.address_name?.message}
        registration={register("address_name")}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <AccountField
          id={`address-first-name-${address?.id ?? "new"}`}
          label="First name"
          autoComplete="given-name"
          error={errors.first_name?.message}
          registration={register("first_name")}
        />
        <AccountField
          id={`address-last-name-${address?.id ?? "new"}`}
          label="Last name"
          autoComplete="family-name"
          error={errors.last_name?.message}
          registration={register("last_name")}
        />
      </div>
      <AccountField
        id={`address-company-${address?.id ?? "new"}`}
        label="Company"
        autoComplete="organization"
        registration={register("company")}
      />
      <AccountField
        id={`address-phone-${address?.id ?? "new"}`}
        label="Phone"
        type="tel"
        autoComplete="tel"
        registration={register("phone")}
      />
      <AccountField
        id={`address-line-1-${address?.id ?? "new"}`}
        label="Street address"
        autoComplete="address-line1"
        error={errors.address_1?.message}
        registration={register("address_1")}
      />
      <AccountField
        id={`address-line-2-${address?.id ?? "new"}`}
        label="Apartment, suite, or unit"
        autoComplete="address-line2"
        registration={register("address_2")}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <AccountField
          id={`address-city-${address?.id ?? "new"}`}
          label="City"
          autoComplete="address-level2"
          error={errors.city?.message}
          registration={register("city")}
        />
        <AccountField
          id={`address-province-${address?.id ?? "new"}`}
          label="State"
          autoComplete="address-level1"
          registration={register("province")}
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <label
            htmlFor={`address-country-${address?.id ?? "new"}`}
            className="text-sm font-medium text-foreground"
          >
            Country
          </label>
          <select
            id={`address-country-${address?.id ?? "new"}`}
            className={accountFieldClassName}
            autoComplete="country"
            {...register("country_code")}
          >
            <option value="us">United States</option>
          </select>
        </div>
        <AccountField
          id={`address-postal-code-${address?.id ?? "new"}`}
          label="Postal code"
          autoComplete="postal-code"
          error={errors.postal_code?.message}
          registration={register("postal_code")}
        />
      </div>
      <div className="grid gap-3 text-sm">
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            className="size-4 accent-foreground"
            {...register("is_default_shipping")}
          />
          Default shipping address
        </label>
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            className="size-4 accent-foreground"
            {...register("is_default_billing")}
          />
          Default billing address
        </label>
      </div>
      {serverError ? (
        <p role="alert" className="text-sm leading-6 text-error">
          {serverError}
        </p>
      ) : null}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          type="submit"
          loading={isSubmitting}
          loadingLabel="Saving address"
        >
          Save Address
        </Button>
        <Button type="button" variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

export function AddressBook({
  addresses,
}: {
  addresses: CommerceCustomerAddress[];
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function deleteAddress(address: CommerceCustomerAddress) {
    if (!window.confirm(`Remove ${address.address_name || "this address"}?`)) {
      return;
    }

    setDeletingId(address.id);
    setError("");

    try {
      const response = await fetch(
        `/api/account/addresses/${encodeURIComponent(address.id)}`,
        { method: "DELETE" },
      );
      const result: unknown = await response.json();

      if (!response.ok) {
        throw new Error(
          result &&
          typeof result === "object" &&
          "message" in result &&
          typeof result.message === "string"
            ? result.message
            : "Address could not be removed.",
        );
      }

      router.refresh();
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Address could not be removed.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Title as="h2">Saved Addresses</Title>
        <Button
          type="button"
          size="sm"
          leftIcon={<Plus className="size-4" aria-hidden="true" />}
          onClick={() => {
            setEditingId(null);
            setIsAdding(true);
          }}
        >
          Add Address
        </Button>
      </div>
      {isAdding ? (
        <AddressForm onDone={() => setIsAdding(false)} />
      ) : null}
      {error ? (
        <p role="alert" className="text-sm leading-6 text-error">
          {error}
        </p>
      ) : null}
      {addresses.length === 0 && !isAdding ? (
        <Body className="border-y border-border py-8 text-base">
          You do not have a saved address yet.
        </Body>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {addresses.map((address) => (
            <div key={address.id}>
              {editingId === address.id ? (
                <AddressForm
                  address={address}
                  onDone={() => setEditingId(null)}
                />
              ) : (
                <article className="h-full rounded-md border border-border p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-medium text-foreground">
                        {address.address_name || "Address"}
                      </h3>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {address.is_default_shipping ? (
                          <span className="text-xs text-muted-foreground">
                            Default shipping
                          </span>
                        ) : null}
                        {address.is_default_billing ? (
                          <span className="text-xs text-muted-foreground">
                            Default billing
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        title="Edit address"
                        aria-label={`Edit ${address.address_name || "address"}`}
                        className="inline-flex size-9 items-center justify-center rounded-md hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => {
                          setIsAdding(false);
                          setEditingId(address.id);
                        }}
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        title="Remove address"
                        aria-label={`Remove ${address.address_name || "address"}`}
                        disabled={deletingId === address.id}
                        className="inline-flex size-9 items-center justify-center rounded-md text-error hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-45"
                        onClick={() => void deleteAddress(address)}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <address className="mt-4 not-italic text-sm leading-6 text-muted-foreground">
                    {address.first_name} {address.last_name}
                    <br />
                    {address.address_1}
                    {address.address_2 ? `, ${address.address_2}` : ""}
                    <br />
                    {address.city}, {address.province} {address.postal_code}
                    <br />
                    {address.country_code.toUpperCase()}
                  </address>
                </article>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
