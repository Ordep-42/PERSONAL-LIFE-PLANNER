import type { ReactNode } from "react";

import { AppShell } from "@/components/app-shell";
import { PlannerProvider } from "@/modules/core/planner-context";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <PlannerProvider>
      <AppShell>{children}</AppShell>
    </PlannerProvider>
  );
}
