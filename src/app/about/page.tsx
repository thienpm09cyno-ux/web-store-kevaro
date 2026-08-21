import {
  createInformationMetadata,
  InformationPage,
} from "@/components/content/information-page";
import { informationPages } from "@/lib/information-pages";

const content = informationPages.about;

export const metadata = createInformationMetadata(content, "/about");

export default function AboutPage() {
  return <InformationPage {...content} />;
}
