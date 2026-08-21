import type { Metadata } from "next";

import { CartPageContent } from "@/features/cart/cart-page-content";

export const metadata: Metadata = {
  title: "Cart",
  description: "Review and update the pieces in your KEVARO Apparel cart.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CartPage() {
  return <CartPageContent />;
}
