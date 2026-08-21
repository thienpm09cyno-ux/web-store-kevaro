import "server-only";

import {
  medusaStoreRequest,
} from "@/lib/commerce/medusa-client";
import {
  medusaAuthTokenResponseSchema,
  medusaEmptyResponseSchema,
  medusaStoreCustomerResponseSchema,
  medusaStoreDeleteAddressResponseSchema,
  medusaSuccessResponseSchema,
  type MedusaStoreCustomer,
} from "@/lib/commerce/medusa-types";
import type {
  CommerceCustomer,
  CommerceCustomerAddress,
  CommerceCustomerAddressInput,
  CommerceCustomerProfileInput,
} from "@/lib/commerce/types";

function mapAddress(
  address: MedusaStoreCustomer["addresses"][number],
): CommerceCustomerAddress {
  return {
    id: address.id,
    address_name: address.address_name ?? "",
    company: address.company ?? "",
    first_name: address.first_name ?? "",
    last_name: address.last_name ?? "",
    phone: address.phone ?? "",
    address_1: address.address_1 ?? "",
    address_2: address.address_2 ?? "",
    city: address.city ?? "",
    province: address.province ?? "",
    postal_code: address.postal_code ?? "",
    country_code: address.country_code ?? "",
    is_default_shipping: address.is_default_shipping ?? false,
    is_default_billing: address.is_default_billing ?? false,
  };
}

function mapCustomer(customer: MedusaStoreCustomer): CommerceCustomer {
  return {
    id: customer.id,
    email: customer.email,
    first_name: customer.first_name ?? "",
    last_name: customer.last_name ?? "",
    phone: customer.phone ?? "",
    company_name: customer.company_name ?? "",
    has_account: customer.has_account,
    created_at: customer.created_at,
    addresses: customer.addresses.map(mapAddress),
  };
}

async function authenticate(email: string, password: string) {
  const response = await medusaStoreRequest(
    "/auth/customer/emailpass",
    {
      method: "POST",
      body: { email, password },
      schema: medusaAuthTokenResponseSchema,
      responseName: "customer login",
    },
  );

  return response.token;
}

export const accountService = {
  async register(input: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
  }) {
    const registration = await medusaStoreRequest(
      "/auth/customer/emailpass/register",
      {
        method: "POST",
        body: {
          email: input.email,
          password: input.password,
        },
        schema: medusaAuthTokenResponseSchema,
        responseName: "customer registration",
      },
    );

    await medusaStoreRequest("/store/customers", {
      method: "POST",
      authToken: registration.token,
      body: {
        email: input.email,
        first_name: input.first_name,
        last_name: input.last_name,
      },
      schema: medusaStoreCustomerResponseSchema,
      responseName: "customer account",
    });

    const token = await authenticate(input.email, input.password);
    const customer = await this.retrieve(token);

    return { token, customer };
  },

  async login(email: string, password: string) {
    const token = await authenticate(email, password);
    const customer = await this.retrieve(token);

    return { token, customer };
  },

  async requestPasswordReset(email: string) {
    await medusaStoreRequest(
      "/auth/customer/emailpass/reset-password",
      {
        method: "POST",
        body: { identifier: email },
        schema: medusaEmptyResponseSchema,
        responseName: "password reset request",
      },
    );
  },

  async resetPassword(token: string, password: string) {
    await medusaStoreRequest("/auth/customer/emailpass/update", {
      method: "POST",
      authToken: token,
      body: { password },
      schema: medusaSuccessResponseSchema,
      responseName: "password reset",
    });
  },

  async retrieve(token: string) {
    const response = await medusaStoreRequest("/store/customers/me", {
      authToken: token,
      schema: medusaStoreCustomerResponseSchema,
      responseName: "customer profile",
    });

    return mapCustomer(response.customer);
  },

  async updateProfile(
    token: string,
    input: CommerceCustomerProfileInput,
  ) {
    const response = await medusaStoreRequest("/store/customers/me", {
      method: "POST",
      authToken: token,
      body: input,
      schema: medusaStoreCustomerResponseSchema,
      responseName: "updated customer profile",
    });

    return mapCustomer(response.customer);
  },

  async createAddress(
    token: string,
    input: CommerceCustomerAddressInput,
  ) {
    const response = await medusaStoreRequest(
      "/store/customers/me/addresses",
      {
        method: "POST",
        authToken: token,
        body: input,
        schema: medusaStoreCustomerResponseSchema,
        responseName: "created customer address",
      },
    );

    return mapCustomer(response.customer);
  },

  async updateAddress(
    token: string,
    addressId: string,
    input: CommerceCustomerAddressInput,
  ) {
    const response = await medusaStoreRequest(
      `/store/customers/me/addresses/${encodeURIComponent(addressId)}`,
      {
        method: "POST",
        authToken: token,
        body: input,
        schema: medusaStoreCustomerResponseSchema,
        responseName: "updated customer address",
      },
    );

    return mapCustomer(response.customer);
  },

  async deleteAddress(token: string, addressId: string) {
    const response = await medusaStoreRequest(
      `/store/customers/me/addresses/${encodeURIComponent(addressId)}`,
      {
        method: "DELETE",
        authToken: token,
        schema: medusaStoreDeleteAddressResponseSchema,
        responseName: "deleted customer address",
      },
    );

    return mapCustomer(response.parent);
  },
};
