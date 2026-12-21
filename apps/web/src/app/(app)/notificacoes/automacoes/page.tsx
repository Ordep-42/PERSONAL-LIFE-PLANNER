import type { Metadata } from "next";
import { AutomationsScreen } from "@/components/telas/notificacoes/AutomationsScreen";

export const metadata: Metadata = { title: "Automações" };

export default function Page() {
  return <AutomationsScreen />;
}
