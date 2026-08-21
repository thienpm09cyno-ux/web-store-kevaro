import type { Metadata } from "next";

import { Title } from "@/components/ui";
import { ProfileForm } from "@/features/account/profile-form";
import { requireCustomerSession } from "@/lib/account/dal";

export const metadata: Metadata = {
  title: "Profile",
};

export default async function ProfilePage() {
  const { customer } = await requireCustomerSession();

  return (
    <section>
      <Title as="h2">Profile Details</Title>
      <div className="mt-6">
        <ProfileForm customer={customer} />
      </div>
    </section>
  );
}
