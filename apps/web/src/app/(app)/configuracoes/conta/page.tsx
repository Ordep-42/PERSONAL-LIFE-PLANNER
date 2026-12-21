import type { Metadata } from "next";
import { AccountScreen } from "@/components/telas/configuracoes/AccountScreen";

export const metadata: Metadata = { title: "Conta e sincronização" };

export default function Page() {
  return <AccountScreen />;
}
