import type { Metadata } from "next";
import { SettingsScreen } from "@/components/telas/configuracoes/SettingsScreen";

export const metadata: Metadata = { title: "Configurações" };

export default function Page() {
  return <SettingsScreen />;
}
