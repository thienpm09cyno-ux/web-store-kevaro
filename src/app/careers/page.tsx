import {
  createInformationMetadata,
  InformationPage,
} from "@/components/content/information-page";
import { informationPages } from "@/lib/information-pages";

const content = informationPages.careers;

export const metadata = createInformationMetadata(content, "/careers");

export default function CareersPage() {
  return <InformationPage {...content} />;
}
