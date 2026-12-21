import type { Metadata } from "next";
import { InboxScreen } from "@/components/telas/tarefas/InboxScreen";

export const metadata: Metadata = { title: "Caixa de entrada" };

export default function Page() {
  return <InboxScreen />;
}
