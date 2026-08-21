import {
  createInformationMetadata,
  InformationPage,
} from "@/components/content/information-page";
import { informationPages } from "@/lib/information-pages";

const content = informationPages.privacy;

export const metadata = createInformationMetadata(content, "/privacy");

export default function PrivacyPage() {
  return <InformationPage {...content} />;
}
