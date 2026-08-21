import {
  createInformationMetadata,
  InformationPage,
} from "@/components/content/information-page";
import { informationPages } from "@/lib/information-pages";

const content = informationPages.contact;

export const metadata = createInformationMetadata(content, "/contact");

export default function ContactPage() {
  return <InformationPage {...content} />;
}
