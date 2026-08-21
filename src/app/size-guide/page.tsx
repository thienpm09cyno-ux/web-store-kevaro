import {
  createInformationMetadata,
  InformationPage,
} from "@/components/content/information-page";
import { informationPages } from "@/lib/information-pages";

const content = informationPages.sizeGuide;

export const metadata = createInformationMetadata(content, "/size-guide");

export default function SizeGuidePage() {
  return <InformationPage {...content} />;
}
