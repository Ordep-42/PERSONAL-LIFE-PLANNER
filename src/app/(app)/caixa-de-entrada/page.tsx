import { PageHeading } from "@/components/app/page-heading";
import { InboxClient } from "@/components/inbox/inbox-client";
import { requireUserId } from "@/modules/auth/session";
import { findNavItem } from "@/modules/core/navigation";
import { getInboxContextForUser } from "@/modules/inbox/queries";

export default async function InboxPage() {
  const userId = await requireUserId();
  const context = await getInboxContextForUser(userId);
  const item = findNavItem("/caixa-de-entrada");

  return (
    <div>
      <PageHeading
        title={item.label}
        description="Captura universal de notas, textos, links, imagens e arquivos para organizar depois."
      />
      <InboxClient context={context} />
    </div>
  );
}
