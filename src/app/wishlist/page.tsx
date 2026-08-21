import type { Metadata } from "next";

import { WishlistPageContent } from "@/features/wishlist/wishlist-page-content";

export const metadata: Metadata = {
  title: "Wishlist",
  description:
    "Review products saved to your KEVARO Apparel wishlist.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function WishlistPage() {
  return <WishlistPageContent />;
}
