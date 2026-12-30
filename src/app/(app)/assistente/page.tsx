import { PageHeading } from "@/components/app/page-heading";
import { requireUser } from "@/modules/auth/session";
import { findNavItem } from "@/modules/core/navigation";

import { AssistantChat } from "./assistant-chat";

export default async function AssistantPage() {
  const user = await requireUser();
  const item = findNavItem("/assistente");
  return (
    <div>
      <PageHeading title={item.label} description={item.description} />
      <AssistantChat userName={user.name} />
    </div>
  );
}
