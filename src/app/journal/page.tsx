import {
  createInformationMetadata,
  InformationPage,
} from "@/components/content/information-page";
import { informationPages } from "@/lib/information-pages";

const content = informationPages.journal;

export const metadata = createInformationMetadata(content, "/journal");

export default function JournalPage() {
  return <InformationPage {...content} />;
}
