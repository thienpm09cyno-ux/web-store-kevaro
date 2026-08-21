import type { Metadata } from "next";

import { AddressBook } from "@/features/account/address-book";
import { requireCustomerSession } from "@/lib/account/dal";

export const metadata: Metadata = {
  title: "Addresses",
};

export default async function AddressesPage() {
  const { customer } = await requireCustomerSession();

  return <AddressBook addresses={customer.addresses} />;
}
