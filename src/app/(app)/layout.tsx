import { SessionProvider } from "next-auth/react";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { auth } from "@/auth";
import { AppShell } from "@/components/app-shell";
import { PlannerProvider } from "@/modules/core/planner-context";
import { getPlannerSnapshot } from "@/modules/planner/queries";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const snapshot = await getPlannerSnapshot(session.user.id);
  const accountName = session.user.name ?? session.user.email ?? "Você";

  return (
    <SessionProvider session={session}>
      <PlannerProvider
        initialData={snapshot.data}
        initialAcademic={snapshot.academic}
        initialIntegration={snapshot.integration}
        accountName={accountName}
      >
        <AppShell>{children}</AppShell>
      </PlannerProvider>
    </SessionProvider>
  );
}
