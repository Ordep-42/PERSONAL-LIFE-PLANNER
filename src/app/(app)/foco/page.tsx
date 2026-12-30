import { PageHeading } from "@/components/app/page-heading";
import { findNavItem } from "@/modules/core/navigation";

import { FocusWidget } from "./focus-widget";

export default function FocusPage() {
  const item = findNavItem("/foco");
  return (
    <div>
      <PageHeading title={item.label} description={item.description} />
      <FocusWidget />
    </div>
  );
}
