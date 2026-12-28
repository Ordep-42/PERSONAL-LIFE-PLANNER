import { SessionProvider } from "next-auth/react";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { auth } from "@/auth";
import { AppShell } from "@/components/app-shell";
import { PlannerProvider } from "@/modules/core/planner-context";
import type { Person } from "@/modules/core/types";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  // Ponte temporária até a Fase 3 substituir o estado local (owner) pelo userId do banco.
  const legacyUser: Person =
    session.user.name === "Pedro" ? "Pedro" : "Larissa";

  return (
    <SessionProvider session={session}>
      <PlannerProvider initialUser={legacyUser}>
        <AppShell>{children}</AppShell>
      </PlannerProvider>
    </SessionProvider>
  );
}
