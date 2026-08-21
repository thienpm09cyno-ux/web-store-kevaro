import {
  createInformationMetadata,
  InformationPage,
} from "@/components/content/information-page";
import { informationPages } from "@/lib/information-pages";

const content = informationPages.shippingReturns;

export const metadata = createInformationMetadata(
  content,
  "/shipping-returns",
);

export default function ShippingReturnsPage() {
  return <InformationPage {...content} />;
}
