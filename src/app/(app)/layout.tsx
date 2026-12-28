import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { auth } from "@/auth";
import { AppShell } from "@/components/app-shell";
import { AppearanceSync } from "@/components/app/appearance-sync";
import { Toaster } from "@/components/ui/sonner";
import { getShellData } from "@/modules/planner/queries";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const shell = await getShellData(session.user.id);
  const accountName = session.user.name ?? session.user.email ?? "Você";
  const accountEmail = session.user.email ?? "";
  const theme = shell.preferences.theme;

  return (
    <>
      <AppearanceSync preferences={shell.preferences} />
      <AppShell
        accountName={accountName}
        accountEmail={accountEmail}
        openTasks={shell.openTasks}
        pendingReminders={shell.pendingReminders}
      >
        {children}
      </AppShell>
      <Toaster
        position="bottom-right"
        richColors
        theme={
          theme === "dark" ? "dark" : theme === "system" ? "system" : "light"
        }
      />
    </>
  );
}
