import {
  createInformationMetadata,
  InformationPage,
} from "@/components/content/information-page";
import { informationPages } from "@/lib/information-pages";

const content = informationPages.faq;

export const metadata = createInformationMetadata(content, "/faq");

export default function FaqPage() {
  return <InformationPage {...content} />;
}
