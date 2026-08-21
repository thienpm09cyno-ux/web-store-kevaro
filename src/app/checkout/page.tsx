import type { Metadata } from "next";

import { CheckoutPageContent } from "@/features/checkout/checkout-page-content";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Add delivery details and select an available shipping method for your KEVARO cart.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CheckoutPage() {
  return <CheckoutPageContent />;
}
