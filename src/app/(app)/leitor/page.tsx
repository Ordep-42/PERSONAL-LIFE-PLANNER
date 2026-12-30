import { PageHeading } from "@/components/app/page-heading";
import { Card, CardContent } from "@/components/ui/card";
import { requireUserId } from "@/modules/auth/session";
import { findNavItem } from "@/modules/core/navigation";
import { getReaderForUser } from "@/modules/planner/queries";

import { ReaderPanel } from "./reader-panel";

export default async function ReaderPage({
  searchParams,
}: {
  searchParams: Promise<{ doc?: string }>;
}) {
  const { doc } = await searchParams;
  const userId = await requireUserId();
  const reader = await getReaderForUser(userId);
  const item = findNavItem("/leitor");
  return (
    <div>
      <PageHeading title={item.label} description={item.description} />
      <Card>
        <CardContent className="p-5 sm:p-6">
          <ReaderPanel
            docs={reader.docs}
            annotations={reader.annotations}
            readingPositions={reader.readingPositions}
            initialDocId={doc ?? ""}
          />
        </CardContent>
      </Card>
    </div>
  );
}
