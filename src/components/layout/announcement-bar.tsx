import { siteConfig } from "@/lib/site-config";

export function AnnouncementBar() {
  return (
    <div className="bg-foreground px-page py-2 text-center text-xs font-medium leading-5 tracking-normal text-background">
      <p>{siteConfig.shortName}: Free U.S. shipping on orders over $75.</p>
    </div>
  );
}
