import {
  createInformationMetadata,
  InformationPage,
} from "@/components/content/information-page";
import { informationPages } from "@/lib/information-pages";

const content = informationPages.sustainability;

export const metadata = createInformationMetadata(
  content,
  "/sustainability",
);

export default function SustainabilityPage() {
  return <InformationPage {...content} />;
}
