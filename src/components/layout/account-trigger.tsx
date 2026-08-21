import Link from "next/link";
import { UserRound } from "lucide-react";

import {
  headerActionClassName,
  headerActionIconClassName,
} from "@/components/layout/header-action-styles";

export function AccountTrigger() {
  return (
    <Link
      href="/account"
      title="My account"
      aria-label="My account"
      className={headerActionClassName}
    >
      <UserRound className={headerActionIconClassName} aria-hidden="true" />
    </Link>
  );
}
