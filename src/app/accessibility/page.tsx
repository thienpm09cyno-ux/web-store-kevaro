import {
  createInformationMetadata,
  InformationPage,
} from "@/components/content/information-page";
import { informationPages } from "@/lib/information-pages";

const content = informationPages.accessibility;

export const metadata = createInformationMetadata(content, "/accessibility");

export default function AccessibilityPage() {
  return <InformationPage {...content} />;
}
