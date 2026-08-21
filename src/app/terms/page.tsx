import {
  createInformationMetadata,
  InformationPage,
} from "@/components/content/information-page";
import { informationPages } from "@/lib/information-pages";

const content = informationPages.terms;

export const metadata = createInformationMetadata(content, "/terms");

export default function TermsPage() {
  return <InformationPage {...content} />;
}
